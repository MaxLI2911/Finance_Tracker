package com.financetracker.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.financetracker.model.User;
import com.financetracker.dto.TagSpendingDTO;
import com.financetracker.dto.UserDTO;
import com.financetracker.repo.UserRepository;

@Service
public class UserService {
    private final UserRepository repo;

    public UserService(UserRepository repo) {
        this.repo = repo;
    }

    public UserDTO create(UserDTO u) {
        if (repo.findByUsername(u.getUsername()).isPresent()) {
            throw new ConflictException("Username already exists");
        }
        User nu = repo.save(UserDTO.toUser(u));
        return UserDTO.from(nu);
    }

    public UserDTO update(Long id, UserDTO data) {
        if (repo.findByUsername(data.getUsername()).isPresent()) {
            throw new ConflictException("Username already exists");
        }
        User u = repo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        u.setUsername(data.getUsername());
        repo.save(u);
        return UserDTO.from(u);
    }

    public UserDTO get(Long id) {
        return UserDTO.from(repo.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User not found")));
    }

    public List<UserDTO> getAll() {
        return repo.findAll().stream().map(u -> UserDTO.from(u)).collect(Collectors.toList());
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    public List<TagSpendingDTO> getSpendingPerTagForUserDTO(Long userId) {
        if (repo.findById(userId).isEmpty()) {
            throw new ResourceNotFoundException("User not found");
        }
        return repo.findSpendingByUserGroupedByTag(userId);
    }
}