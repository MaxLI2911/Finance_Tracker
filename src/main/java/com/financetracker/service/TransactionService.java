package com.financetracker.service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.financetracker.model.Transaction;
import com.financetracker.model.Tag;
import com.financetracker.model.User;
import com.financetracker.dto.MonthGroupDTO;
import com.financetracker.dto.TagGroupDTO;
import com.financetracker.dto.TransactionDTO;
import com.financetracker.dto.TransactionImportDTO;
import com.financetracker.repo.TransactionRepository;
import com.financetracker.repo.TagRepository;

@Service
public class TransactionService {
    private final TransactionRepository transactionRepo;
    private final TagRepository tagRepo;

    public TransactionService(TransactionRepository transactionRepo, TagRepository tagRepo) {
        this.transactionRepo = transactionRepo;
        this.tagRepo = tagRepo;
    }

    @Transactional
    public Tag getOrCreateTag(User user, String name) {
        return tagRepo.findByUserAndName(user, name)
            .orElseGet(() -> {
                Tag tag = new Tag();
                tag.setName(name);
                tag.setUser(user);
                return tagRepo.save(tag);
            });
    }

    @Transactional
    public TransactionDTO create(User user, TransactionDTO dto) {
        if (dto.getId() != null) {
            throw new BadRequestException("Transaction ID must be null when creating");
        }
        if (transactionRepo.findByUserAndDate(user, dto.getDate()).isPresent()) {
            throw new ConflictException("Transaction date already exists");
        }
        Tag tag = getOrCreateTag(user, dto.getTagName());
        Transaction saved = transactionRepo.save(TransactionDTO.toTransaction(dto, user, tag));
        return TransactionDTO.from(saved);
    }

    @Transactional
    public TransactionDTO update(User user, TransactionDTO dto) {
        // 1) Date conflict check: allow same Transaction to keep its date
        Optional<Transaction> byDate = transactionRepo.findByUserAndDate(user, dto.getDate());
        if (byDate.isPresent() && !byDate.get().getId().equals(dto.getId())) {
            throw new ConflictException("Transaction date already exists");
        }

        // 2) Load Transaction and user
        Transaction p = transactionRepo.findByUserAndId(user, dto.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        // 3) Update fields
        p.setUser(user);
        p.setAmount(dto.getAmount());
        p.setDate(dto.getDate());
        p.setIsIncome(dto.getIsIncome());
        p.setDescription(dto.getDescription());
        p.setTag(getOrCreateTag(user, dto.getTagName()));

        // 5) Save and return DTO
        Transaction saved = transactionRepo.save(p);
        return TransactionDTO.from(saved);
    }

    public TransactionDTO get(User user, Long id) {
        return TransactionDTO.from(transactionRepo.findByUserAndId(user, id)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found")));
    }

    public List<TransactionDTO> getAll(User user) {
        return transactionRepo.findAllByUser(user).stream().map(p -> TransactionDTO.from(p)).collect(Collectors.toList());
    }

    @Transactional
    public void delete(User user, Long id) {
        transactionRepo.deleteByUserAndId(user, id);
    }

    @Transactional
    public TransactionDTO setTag(User user, Long TransactionId, Long tagId) {
        Transaction p = transactionRepo.findByUserAndId(user, TransactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        Tag tag = tagRepo.findByUserAndId(user, tagId)
                .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));

        p.setTag(tag);

        Transaction saved = transactionRepo.save(p);
        return TransactionDTO.from(saved);
    }

    public List<TagGroupDTO> getSpendingsPerTag(User user, Integer year, Integer month) {
        return transactionRepo.findSpendingsByUserGroupedByTag(user, year, month);
    }

    public List<TagGroupDTO> getEarningsPerTag(User user, Integer year, Integer month) {
        return transactionRepo.findEarningsByUserGroupedByTag(user, year, month);
    }

    public List<MonthGroupDTO> getSpendingsInYear(User user, Integer year) {
        return transactionRepo.findSpendingsByUserInYear(user, year);
    }

    public List<MonthGroupDTO> getEarningsInYear(User user, Integer year) {
        return transactionRepo.findEarningsByUserInYear(user, year);
    }

    public int importTransactions(User user, MultipartFile file) throws IOException {
        List<Transaction> transactions = new ArrayList<>();

        Tag uncategorizedTag = tagRepo.findByUserAndName(user, "Uncategorized")
            .orElseGet(() -> {
                Tag tag = new Tag();
                tag.setUser(user);
                tag.setName("Uncategorized");
                return tagRepo.save(tag);
            });

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            CSVFormat format = CSVFormat.DEFAULT
                .builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setDelimiter(';')
                .setIgnoreHeaderCase(true)
                .setTrim(true)
                .build();

            CSVParser parser = format.parse(reader);

            for (CSVRecord record : parser) {
                Transaction txn = new Transaction();
                txn.setUser(user);
                txn.setTag(uncategorizedTag);

                LocalDate date = LocalDate.parse(record.get("Data operacji"),
                                 DateTimeFormatter.ofPattern("yyyy-MM-dd"));
                txn.setDate(date.atStartOfDay().atOffset(ZoneOffset.UTC));

                String amountStr = record.get("Kwota").replace(",", ".").replace(" ", "");
                BigDecimal amount = new BigDecimal(amountStr);
                txn.setAmount(amount.abs());

                txn.setDescription(record.get("Opis transakcji"));
                txn.setIsIncome(amount.compareTo(BigDecimal.ZERO) > 0);

                transactions.add(txn);
            }
        }

        transactionRepo.saveAll(transactions);

        return transactions.size();
    }
}
