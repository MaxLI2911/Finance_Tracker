package com.financetracker.service;

import org.springframework.stereotype.Service;

import com.financetracker.model.User;
import com.financetracker.repo.UserRepository;

// FOR NOW UNUSED!
// I am not sure if still necessary since AuthController handles user creation.
// Possibly may be used to change username, password or remove an account
@Service
public class UserService {
    private final UserRepository repo;

    public UserService(UserRepository repo) {
        this.repo = repo;
    }

    // public UserDTO update(Long id, UserDTO data) {
    //     if (repo.findByUsername(data.getUsername()).isPresent()) {
    //         throw new ConflictException("Username already exists");
    //     }
    //     User u = repo.findById(id)
    //         .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    //     u.setUsername(data.getUsername());
    //     repo.save(u);
    //     return UserDTO.from(u);
    // }

    // public UserDTO get(Long id) {
    //     return UserDTO.from(repo.findById(id)
    //         .orElseThrow(() -> new ResourceNotFoundException("User not found")));
    // }

    public void delete(User user) {
        repo.delete(user);
    }
}