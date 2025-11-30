package com.financetracker.dto;

import java.math.BigDecimal;

import lombok.Data;
import lombok.AllArgsConstructor;

@Data
@AllArgsConstructor
public class TagSpendingDTO {
    private Long tagId;
    private String tagName;
    private Long count;
    private BigDecimal total;
}
