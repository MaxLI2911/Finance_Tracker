package com.financetracker.dto;

import lombok.Data;
import lombok.AllArgsConstructor;

@Data
@AllArgsConstructor
public class TagGroupRequest {
    private Integer year;
    private Integer month;
}
