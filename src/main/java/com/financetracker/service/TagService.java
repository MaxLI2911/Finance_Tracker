package com.financetracker.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.financetracker.model.Tag;
import com.financetracker.model.User;
import com.financetracker.dto.TagDTO;
import com.financetracker.repo.TagRepository;

@Service
public class TagService {
    private final TagRepository repo;

    public TagService(TagRepository repo) {
        this.repo = repo;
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
        if (repo.findByUserAndName(user, dto.getName()).isPresent()) {
            throw new ConflictException("Tag name already exists");
        }
        Tag t = repo.findByUserAndId(user, dto.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));
        t.setName(dto.getName());
        repo.save(t);
        return TagDTO.from(t);
    }

    public TagDTO get(User user, Long id) {
        return TagDTO.from(repo.findByUserAndId(user, id)
            .orElseThrow(() -> new ResourceNotFoundException("Tag not found")));
    }

    public List<TagDTO> getAll(User user) {
        return repo.findAllByUser(user).stream().map(t -> TagDTO.from(t)).collect(Collectors.toList());
    }

    public void delete(User user, Long id) {
        repo.deleteByUserAndId(user, id);
    }
}