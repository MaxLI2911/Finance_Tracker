package com.financetracker.repo;

import com.financetracker.model.Payment;

import java.util.Optional;
import java.time.OffsetDateTime;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByDate(OffsetDateTime date);
}
