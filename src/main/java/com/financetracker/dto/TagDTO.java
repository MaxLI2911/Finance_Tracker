package com.financetracker.dto;

import com.financetracker.model.Tag;
import com.financetracker.model.User;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
public class TagDTO {
    private Long id;
    private String name;

    public static TagDTO from(Tag tag) {
        TagDTO tagDTO = new TagDTO();
        tagDTO.setId(tag.getId());
        tagDTO.setName(tag.getName());
        return tagDTO;
    }

    public static Tag toTag(TagDTO tagDTO, User user) {
        Tag tag = new Tag();
        tag.setId(tagDTO.getId());
        tag.setName(tagDTO.getName());
        tag.setUser(user);
        return tag;
    }
}
