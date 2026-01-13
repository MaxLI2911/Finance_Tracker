package com.financetracker.web;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;

import com.financetracker.dto.MonthGroupDTO;
import com.financetracker.dto.TagGroupDTO;
import com.financetracker.dto.TagGroupRequest;
import com.financetracker.dto.TransactionDTO;
import com.financetracker.model.User;
import com.financetracker.service.TransactionService;

@RestController
@RequestMapping("api/transactions")
public class TransactionController {
    private final TransactionService service;

    public TransactionController(TransactionService service) {
        this.service = service;
    }

    @PostMapping("/import")
    public ResponseEntity<?> importCsv(
            @AuthenticationPrincipal User user,
            @RequestParam("file") MultipartFile file
    ) {
        try {
            int count = service.importTransactions(user, file);
            return ResponseEntity.ok(Map.of("message", "Imported transactions: " + count));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping
    public TransactionDTO create(
        @AuthenticationPrincipal User user,
        @RequestBody TransactionDTO dto
    ) {
        return service.create(user, dto);
    }

    @PostMapping("/{paymentId}/tags/{tagId}")
    public TransactionDTO setTag(
        @AuthenticationPrincipal User user,
        @PathVariable Long paymentId,
        @PathVariable Long tagId
    ) {
        return service.setTag(user, paymentId, tagId);
    }

    @GetMapping("/{id}")
    public TransactionDTO get(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return service.get(user, id);
    }

    @GetMapping
    public List<TransactionDTO> getAll(@AuthenticationPrincipal User user) {
        return service.getAll(user);
    }

    @GetMapping("/spendings")
    public List<TagGroupDTO> getSpendingsPerTag(
        @AuthenticationPrincipal User user,
        @RequestBody TagGroupRequest request
    ) {
        return service.getSpendingsPerTag(user, request);
    }

    @GetMapping("/earnings")
    public List<TagGroupDTO> getEarningsPerTag(
        @AuthenticationPrincipal User user,
        @RequestBody TagGroupRequest request
    ) {
        return service.getEarningsPerTag(user, request);
    }

    @GetMapping("/{year}/spendings")
    public List<MonthGroupDTO> getSpendingsPerTag(
        @AuthenticationPrincipal User user,
        @PathVariable Integer year
    ) {
        return service.getSpendingsInYear(user, year);
    }

    @GetMapping("/{year}/earnings")
    public List<MonthGroupDTO> getEarningsPerTag(
        @AuthenticationPrincipal User user,
        @PathVariable Integer year
    ) {
        return service.getEarningsInYear(user, year);
    }

    @PutMapping
    public TransactionDTO update(@AuthenticationPrincipal User user, @RequestBody TransactionDTO dto) {
        return service.update(user, dto);
    }

    @DeleteMapping("/{id}")
    public void delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        service.delete(user, id);
    }
}
