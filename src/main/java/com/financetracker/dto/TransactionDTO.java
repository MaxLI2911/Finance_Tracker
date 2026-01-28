package com.financetracker.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.financetracker.model.Transaction;
import com.financetracker.model.Tag;
import com.financetracker.model.User;

import lombok.Data;

@Data
public class TransactionDTO {
    private Long id;
    private BigDecimal amount;
    private OffsetDateTime date;
    private String tagName;
    private Boolean isIncome = false;
    private String description;

    public static TransactionDTO from(Transaction Transaction) {
        TransactionDTO TransactionDTO = new TransactionDTO();
        TransactionDTO.setId(Transaction.getId());
        TransactionDTO.setAmount(Transaction.getAmount());
        TransactionDTO.setDate(Transaction.getDate());
        TransactionDTO.setTagName(Transaction.getTag().getName());
        TransactionDTO.setIsIncome(Transaction.getIsIncome());
        TransactionDTO.setDescription(Transaction.getDescription());
        return TransactionDTO;
    }

    public static Transaction toTransaction(TransactionDTO dto, User user, Tag tag) {
        Transaction Transaction = new Transaction();
        Transaction.setId(dto.getId());
        Transaction.setAmount(dto.getAmount());
        Transaction.setDate(dto.getDate());
        Transaction.setIsIncome(dto.getIsIncome());
        Transaction.setDescription(dto.getDescription());
        Transaction.setUser(user);
        Transaction.setTag(tag);
        return Transaction;
    }
}
