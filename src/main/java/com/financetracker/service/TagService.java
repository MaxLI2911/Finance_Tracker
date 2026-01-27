package com.financetracker.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import com.financetracker.model.Tag;
import com.financetracker.model.User;
import com.financetracker.dto.TagDTO;
import com.financetracker.repo.TagRepository;
import com.financetracker.repo.TransactionRepository;

@Service
public class TagService {
    private final TagRepository repo;
    private final TransactionRepository transactionRepo;

    public TagService(TagRepository repo, TransactionRepository transactionRepo) {
        this.repo = repo;
        this.transactionRepo = transactionRepo;
    }

    @Transactional
    public Tag getOrCreateTag(User user, String name) {
        return repo.findByUserAndName(user, name)
            .orElseGet(() -> {
                Tag tag = new Tag();
                tag.setName(name);
                tag.setUser(user);
                return repo.save(tag);
            });
    }

    @Transactional
    public TagDTO create(User user, TagDTO dto) {
        if (dto.getId() != null) {
            throw new BadRequestException("Tag ID must be null when creating");
        }
        if (repo.findByUserAndName(user, dto.getName()).isPresent()) {
            throw new ConflictException("Tag name already exists");
        }
        Tag t = repo.save(TagDTO.toTag(dto, user));
        return TagDTO.from(t);
    }

    @Transactional
    public TagDTO update(User user, TagDTO dto) {
        Tag tag = repo.findByUserAndId(user, dto.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));

        if (tag.getName().equals("Uncategorized"))
            throw new BadRequestException("Tag 'Uncategorized' cannot be modified");

        repo.findByUserAndName(user, dto.getName()).ifPresent(found -> {
            if (!found.getId().equals(tag.getId())) {
                throw new ConflictException("Tag name already exists");
            }
        });

        tag.setName(dto.getName());
        repo.save(tag);
        return TagDTO.from(tag);
    }

    public TagDTO get(User user, Long id) {
        return TagDTO.from(repo.findByUserAndId(user, id)
            .orElseThrow(() -> new ResourceNotFoundException("Tag not found")));
    }

    public List<TagDTO> getAll(User user) {
        return repo.findAllByUser(user).stream().map(t -> TagDTO.from(t)).collect(Collectors.toList());
    }

    @Transactional
    public void delete(User user, Long id) {
        Tag tag = repo.findByUserAndId(user, id)
                .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));
        if (tag.getName().equals("Uncategorized"))
            throw new BadRequestException("Tag 'Uncategorized' cannot be deleted");
        transactionRepo.reassignTags(tag, getOrCreateTag(user, "Uncategorized"));

        repo.deleteByUserAndId(user, id);
    }

    @Transactional
    public void deleteAll(User user) {
        Tag uncategorizedTag = getOrCreateTag(user, "Uncategorized");
        transactionRepo.resetTransactionTags(uncategorizedTag);
        repo.deleteAllByUser(user, uncategorizedTag);
    }
}