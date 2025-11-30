package com.financetracker.dto;

import com.financetracker.model.User;

import lombok.Data;

@Data
public class UserDTO {
    private Long id;
    private String username;

    public static UserDTO from(User user) {
        UserDTO userDTO = new UserDTO();
        userDTO.setId(user.getId());
        userDTO.setUsername(user.getUsername());
        return userDTO;
    }

    public static User toUser(UserDTO userDTO) {
        User user = new User();
        user.setId(user.getId());
        user.setUsername(userDTO.getUsername());
        return user;
    }
}
