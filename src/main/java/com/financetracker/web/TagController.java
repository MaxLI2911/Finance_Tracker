package com.financetracker.web;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.financetracker.dto.TagDTO;
import com.financetracker.model.User;
import com.financetracker.service.TagService;

@RestController
@RequestMapping("api/tags")
public class TagController {
    private final TagService service;

    public TagController(TagService service) {
        this.service = service;
    }

    @PostMapping
    public TagDTO create(@AuthenticationPrincipal User user, @RequestBody TagDTO dto) {
        return service.create(user, dto);
    }

    @GetMapping("/{id}")
    public TagDTO get(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return service.get(user, id);
    }

    @GetMapping
    public List<TagDTO> getAll(@AuthenticationPrincipal User user) {
        return service.getAll(user);
    }

    @PutMapping
    public TagDTO update(
        @AuthenticationPrincipal User user,
        @RequestBody TagDTO dto
    ) {
        return service.update(user, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        service.delete(user, id);
    }

    @DeleteMapping
    public void deleteAll(@AuthenticationPrincipal User user) {
        service.deleteAll(user);
    }
}

