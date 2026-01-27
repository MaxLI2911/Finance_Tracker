package com.financetracker.web;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.financetracker.model.User;
import com.financetracker.service.UserService;

// FOR NOW UNUSED!
// I am not sure if still necessary since AuthController handles user creation.
// Possibly may be used to change username, password or remove an account
@RestController
@RequestMapping("api/me")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    // @PutMapping("/{id}")
    // public UserDTO updateUsername(@AuthenticationPrincipal User user, @RequestBody String username) {
    //     return service.update(user, username);
    // }

    @DeleteMapping
    public void delete(@AuthenticationPrincipal User user) {
        service.delete(user);
    }
}
