package com.financetracker.web;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.financetracker.dto.PaymentDTO;
import com.financetracker.dto.TagDTO;
import com.financetracker.service.PaymentService;

@RestController
@RequestMapping("api/payments")
public class PaymentController {
    private final PaymentService service;

    public PaymentController(PaymentService service) {
        this.service = service;
    }

    @PostMapping
    public PaymentDTO create(@RequestBody PaymentDTO p) {
        return service.create(p);
    }

    @PostMapping("/{id}/tags")
    public PaymentDTO addTag(@PathVariable Long id, @RequestBody TagDTO tag) {
        return service.addTagToPayment(id, tag);
    }

    @GetMapping("/{id}")
    public PaymentDTO get(@PathVariable Long id) {
        return service.get(id);
    }

    @GetMapping("/")
    public List<PaymentDTO> getAll() {
        return service.getAll();
    }

    @PutMapping("/{id}")
    public PaymentDTO update(@PathVariable Long id, @RequestBody PaymentDTO p) {
        return service.update(id, p);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
