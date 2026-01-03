package com.financetracker.dto;

import java.math.BigDecimal;

import lombok.Data;
import lombok.AllArgsConstructor;

@Data
@AllArgsConstructor
public class TagGroupDTO {
    private Long tagId;
    private String tagName;
    private BigDecimal amount;
}
