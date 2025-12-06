package com.financetracker.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.financetracker.model.Tag;
import com.financetracker.dto.TagDTO;
import com.financetracker.repo.TagRepository;

@Service
public class TagService {
    private final TagRepository repo;

    public TagService(TagRepository repo) {
        this.repo = repo;
    }

    public TagDTO create(TagDTO t) {
        if (repo.findByName(t.getName()).isPresent()) {
            throw new ConflictException("Tag name already exists");
        }
        Tag nt = repo.save(TagDTO.toTag(t));
        return TagDTO.from(nt);
    }

    public TagDTO update(Long id, TagDTO data) {
        if (repo.findByName(data.getName()).isPresent()) {
            throw new ConflictException("Tag name already exists");
        }
        Tag t = repo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));
        t.setName(data.getName());
        repo.save(t);
        return TagDTO.from(t);
    }

    public TagDTO get(Long id) {
        return TagDTO.from(repo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tag not found")));
    }

    public List<TagDTO> getAll() {
        return repo.findAll().stream().map(t -> TagDTO.from(t)).collect(Collectors.toList());
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}