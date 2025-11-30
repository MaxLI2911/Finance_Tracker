package com.financetracker.service;

import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.financetracker.model.Payment;
import com.financetracker.model.Tag;
import com.financetracker.model.User;
import com.financetracker.dto.PaymentDTO;
import com.financetracker.dto.TagDTO;
import com.financetracker.repo.PaymentRepository;
import com.financetracker.repo.TagRepository;
import com.financetracker.repo.UserRepository;

@Service
public class PaymentService {
    private final PaymentRepository paymentRepo;
    private final TagRepository tagRepo;
    private final UserRepository userRepo;

    public PaymentService(PaymentRepository paymentRepo, TagRepository tagRepo, UserRepository userRepo) {
        this.paymentRepo = paymentRepo;
        this.tagRepo = tagRepo;
        this.userRepo = userRepo;
    }

    @Transactional
    public PaymentDTO create(PaymentDTO p) {
        if (paymentRepo.findByDate(p.getDate()).isPresent()) {
            throw new ConflictException("Payment date already exists");
        }
        Payment payment = new Payment();
        User u = userRepo.findById(p.getUserId())
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        payment.setId(p.getId());
        payment.setUser(u);
        payment.setAmount(p.getAmount());
        payment.setDate(p.getDate());

        // handle tags from DTO (if any)
        Set<String> rawNames = p.getTagNames() == null ? Collections.emptySet() : p.getTagNames();
        // normalize & dedupe names
        Set<String> tagNames = rawNames.stream()
                .filter(Objects::nonNull)
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toSet());

        for (String name : tagNames) {
            // find existing tag or create new one
            Tag tag = tagRepo.findByName(name).orElseGet(() -> {
                Tag t = new Tag();
                t.setName(name);
                return tagRepo.save(t);
            });

            // associate both sides
            payment.getTags().add(tag);
            tag.getPayments().add(payment);
        }

        // persist payment (and join table entries) and return DTO
        Payment saved = paymentRepo.save(payment);
        return PaymentDTO.from(saved);
    }

    @Transactional
    public PaymentDTO update(Long id, PaymentDTO data) {
        // 1) Date conflict check: allow same payment to keep its date
        Optional<Payment> byDate = paymentRepo.findByDate(data.getDate());
        if (byDate.isPresent() && !byDate.get().getId().equals(id)) {
            throw new ConflictException("Payment date already exists");
        }

        // 2) Load payment and user
        Payment p = paymentRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));
        User u = userRepo.findById(data.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        // 3) Update basic fields
        p.setUser(u);
        p.setAmount(data.getAmount());
        p.setDate(data.getDate());

        // 4) Update tags set based on names from DTO
        Set<String> newTagNames = data.getTagNames() == null
                ? Collections.emptySet()
                : data.getTagNames().stream()
                        .filter(Objects::nonNull)
                        .map(String::trim)
                        .filter(s -> !s.isEmpty())
                        .collect(Collectors.toSet());

        // Current tags on the payment
        Set<String> currentTagNames = p.getTags().stream()
                .map(Tag::getName)
                .collect(Collectors.toSet());

        // Tags to add = newTagNames \ currentTagNames
        Set<String> toAdd = new HashSet<>(newTagNames);
        toAdd.removeAll(currentTagNames);

        // Tags to remove = currentTagNames \ newTagNames
        Set<String> toRemove = new HashSet<>(currentTagNames);
        toRemove.removeAll(newTagNames);

        // Add new tags (find existing or create)
        for (String tagName : toAdd) {
            Tag tag = tagRepo.findByName(tagName).orElseGet(() -> {
                Tag created = new Tag();
                created.setName(tagName);
                return tagRepo.save(created);
            });
            // add to payment side
            p.getTags().add(tag);
            // keep bidirectional link
            tag.getPayments().add(p);
        }

        // Remove tags that are no longer present
        // iterate over a copy to avoid ConcurrentModificationException
        for (Iterator<Tag> it = p.getTags().iterator(); it.hasNext(); ) {
            Tag tag = it.next();
            if (toRemove.contains(tag.getName())) {
                // remove from payment side
                it.remove();
                // remove payment from tag side if present
                tag.getPayments().remove(p);
                // delete tags that have no payments:
                if (tag.getPayments().isEmpty()) {
                    tagRepo.delete(tag);
                }
            }
        }

        // 5) Save and return DTO
        Payment saved = paymentRepo.save(p);
        return PaymentDTO.from(saved);
    }

    public PaymentDTO get(Long id) {
        return PaymentDTO.from(paymentRepo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Payment not found")));
    }

    public List<PaymentDTO> getAll() {
        return paymentRepo.findAll().stream().map(p -> PaymentDTO.from(p)).collect(Collectors.toList());
    }

    @Transactional
    public void delete(Long id) {
        paymentRepo.deleteById(id);
    }

    @Transactional
    public PaymentDTO addTagToPayment(Long paymentId, TagDTO tagDTO) {
        Payment p = paymentRepo.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

        Tag tag;

        // if client supplied an id, prefer lookup by id
        if (tagDTO.getId() != null) {
            tag = tagRepo.findById(tagDTO.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Tag not found: id=" + tagDTO.getId()));
        } else {
            String raw = tagDTO.getName();
            String name = (raw == null) ? null : raw.trim();
            if (name == null || name.isEmpty()) {
                throw new BadRequestException("Tag name must be provided when creating a new tag");
            }

            tag = tagRepo.findByName(name).orElseGet(() -> {
                Tag created = new Tag();
                created.setName(name);
                return tagRepo.save(created);
            });
        }

        boolean exists = p.getTags().stream()
            .anyMatch(t -> Objects.equals(t.getId(), tag.getId()));

        if (exists) {
            throw new ConflictException("Payment Tag already exists");
        }

        p.getTags().add(tag);
        tag.getPayments().add(p);

        Payment saved = paymentRepo.save(p);
        return PaymentDTO.from(saved);
    }
}
