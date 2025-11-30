package com.financetracker.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.Set;
import java.util.stream.Collectors;

import com.financetracker.model.Payment;

import lombok.Data;

@Data
public class PaymentDTO {
    private Long id;
    private BigDecimal amount;
    private OffsetDateTime date;
    private Long userId;
    private Set<String> tagNames;

    public static PaymentDTO from(Payment payment) {
        PaymentDTO paymentDTO = new PaymentDTO();
        paymentDTO.setId(payment.getId());
        paymentDTO.setAmount(payment.getAmount());
        paymentDTO.setDate(payment.getDate());
        paymentDTO.setUserId(payment.getUser().getId());
        paymentDTO.setTagNames(payment.getTags().stream().map(tag -> tag.getName()).collect(Collectors.toSet()));
        return paymentDTO;
    }

    // public static Payment from(PaymentDTO paymentDTO) {
    //     Payment payment = new Payment();
    //     payment.setId(paymentDTO.getId());
    //     payment.setAmount(paymentDTO.getAmount());
    //     payment.setDate(paymentDTO.getDate());

    //     return payment;
    // }
}
