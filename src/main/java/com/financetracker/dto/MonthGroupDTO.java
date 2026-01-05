package com.financetracker.dto;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class MonthGroupDTO {
    Integer month;
    BigDecimal amount;
}
