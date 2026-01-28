package com.financetracker;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.financetracker.auth.AuthRequest;
import com.financetracker.auth.AuthResponse;
import com.financetracker.dto.TagDTO;

import jakarta.transaction.Transactional;


@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class TagControllerTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;

    private String token;

    @BeforeEach
    void setup() throws Exception {
        AuthRequest request = new AuthRequest();
        request.setUsername("testuser");
        request.setPassword("password");

        String response = mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

        AuthResponse auth = objectMapper.readValue(response, AuthResponse.class);
        token = auth.getToken();
    }

    @Test
    void shouldCreateTag() throws Exception {
        TagDTO dto = new TagDTO();
        dto.setName("groceries");

        mockMvc.perform(
                post("/api/tags")
                    .header("Authorization", "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(dto))
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.name").value("groceries"));
    }

    private TagDTO createTestTag() throws Exception {
        TagDTO dto = new TagDTO();
        dto.setName("Food");

        String response = mockMvc.perform(post("/api/tags")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
            .andReturn()
            .getResponse()
            .getContentAsString();

        return objectMapper.readValue(response, TagDTO.class);
    }

    @Test
    void shouldUpdateTag() throws Exception {
        TagDTO tag = createTestTag();
        tag.setName("Updated Food");

        mockMvc.perform(put("/api/tags")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(tag)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Updated Food"));
    }

    @Test
    void shouldDeleteTag() throws Exception {
        TagDTO tag = createTestTag();

        mockMvc.perform(delete("/api/tags/" + tag.getId())
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk());
    }

    @Test
    void shouldReturnAllTransactions() throws Exception {
        mockMvc.perform(get("/api/tags").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }
}