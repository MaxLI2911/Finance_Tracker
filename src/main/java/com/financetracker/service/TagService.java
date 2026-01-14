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

    public TagDTO update(User user, TagDTO dto) {
        Tag existingTag = repo.findByUserAndId(user, dto.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));

        repo.findByUserAndName(user, dto.getName()).ifPresent(found -> {
            if (!found.getId().equals(existingTag.getId())) {
                throw new ConflictException("Tag name already exists");
            }
        });

        existingTag.setName(dto.getName());
        repo.save(existingTag);
        return TagDTO.from(existingTag);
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
        if (transactionRepo.existsByTagId(id)) {
            throw new ConflictException("Cannot delete this tag because it is assigned to existing transactions. Please reassign or delete the transactions first.");
        }

        repo.deleteByUserAndId(user, id);
    }
}