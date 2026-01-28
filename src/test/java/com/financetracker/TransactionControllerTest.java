package com.financetracker;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.financetracker.auth.AuthRequest;
import com.financetracker.auth.AuthResponse;
import com.financetracker.dto.TransactionDTO;

import jakarta.transaction.Transactional;

import java.math.BigDecimal;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class TransactionControllerTest {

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
    void shouldCreateTransaction() throws Exception {
        TransactionDTO dto = new TransactionDTO();
        dto.setAmount(new BigDecimal(50.0));
        dto.setTagName("groceries");

        mockMvc.perform(
                post("/api/transactions")
                    .header("Authorization", "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(objectMapper.writeValueAsString(dto))
        )
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.tagName").value("groceries"));
    }

    private TransactionDTO createTestTransaction() throws Exception {
        TransactionDTO dto = new TransactionDTO();
        dto.setAmount(BigDecimal.valueOf(42));
        dto.setTagName("test");

        String response = mockMvc.perform(post("/api/transactions")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
            .andExpect(status().isOk())
            .andReturn()
            .getResponse()
            .getContentAsString();

        return objectMapper.readValue(response, TransactionDTO.class);
    }


    @Test
    void shouldDeleteTransaction() throws Exception {
        TransactionDTO created = createTestTransaction();

        Long id = created.getId();

        // 2. Delete it
        mockMvc.perform(delete("/api/transactions/" + id)
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isOk());

        // 3. Verify it's gone
        mockMvc.perform(get("/api/transactions/" + id)
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isNotFound());
    }

    @Test
    void shouldUpdateTransaction() throws Exception {
        TransactionDTO created = createTestTransaction();

        created.setTagName("test2");
        created.setDescription("Updated description");
        created.setIsIncome(true);

        mockMvc.perform(put("/api/transactions")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(created)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.description").value("Updated description"));
    }

    @Test
    void shouldReturnAllTransactions() throws Exception {
        mockMvc.perform(get("/api/transactions").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }
}