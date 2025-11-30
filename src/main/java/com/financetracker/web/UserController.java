package com.financetracker.web;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.financetracker.dto.UserDTO;
import com.financetracker.dto.TagSpendingDTO;
import com.financetracker.service.UserService;

@RestController
@RequestMapping("api/users")
public class UserController {
    private final UserService service;

    public UserController(UserService service) {
        this.service = service;
    }

    @PostMapping
    public UserDTO create(@RequestBody UserDTO u) {
        return service.create(u);
    }

    @GetMapping("/{id}")
    public UserDTO get(@PathVariable Long id) {
        return service.get(id);
    }

    @GetMapping("/")
    public List<UserDTO> getAll() {
        return service.getAll();
    }

    @PutMapping("/{id}")
    public UserDTO update(@PathVariable Long id, @RequestBody UserDTO u) {
        return service.update(id, u);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }

    @GetMapping("/{id}/spending-by-tag")
    public List<TagSpendingDTO> spendingByTag(@PathVariable("id") Long UserId) {
        return service.getSpendingPerTagForUserDTO(UserId);
    }
}
