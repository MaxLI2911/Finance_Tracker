package com.financetracker.dto;

import lombok.Data;
import lombok.AllArgsConstructor;

@Data
@AllArgsConstructor
public class TagGroupRequest {
    private Long year;
    private Long month;
}
