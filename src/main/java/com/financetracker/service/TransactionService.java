package com.financetracker.service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.financetracker.model.Transaction;
import com.financetracker.model.Tag;
import com.financetracker.model.User;
import com.financetracker.dto.MonthGroupDTO;
import com.financetracker.dto.TagGroupDTO;
import com.financetracker.dto.TagGroupRequest;
import com.financetracker.dto.TransactionDTO;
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
    public int importTransactions(User user, MultipartFile file) {
        try {
            BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));

            CSVFormat format = CSVFormat.DEFAULT.builder()
                    .setDelimiter(';')
                    .setHeader()
                    .setSkipHeaderRecord(true)
                    .setIgnoreEmptyLines(true)
                    .setTrim(true)
                    .build();

            CSVParser parser = new CSVParser(reader, format);
            List<Transaction> transactionsToSave = new ArrayList<>();
            DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");

            for (CSVRecord record : parser) {
                try {
                    String dateStr = record.get("date");
                    String amountStr = record.get("amount");
                    String desc = record.get("description");
                    String tagName = record.get("tag");

                    LocalDate date = LocalDate.parse(dateStr, dateFormatter);
                    OffsetDateTime dateTime = date.atTime(LocalTime.of(12, 0)).atOffset(ZoneOffset.UTC);

                    BigDecimal amount = new BigDecimal(amountStr.replace(",", "."));
                    boolean isIncome = amount.compareTo(BigDecimal.ZERO) > 0;

                    Tag tag = getOrCreateTag(user, tagName);

                    Transaction t = new Transaction();
                    t.setUser(user);
                    t.setDate(dateTime);
                    t.setAmount(amount.abs());
                    t.setIsIncome(isIncome);
                    t.setDescription(desc);
                    t.setTag(tag);

                    transactionsToSave.add(t);
                } catch (Exception e) {
                    System.err.println("Row error: " + e.getMessage());
                }
            }

            transactionRepo.saveAll(transactionsToSave);
            return transactionsToSave.size();

        } catch (Exception e) {
            throw new RuntimeException("CSV import error: " + e.getMessage());
        }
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

    public List<TagGroupDTO> getSpendingsPerTag(User user, TagGroupRequest request) {
        return transactionRepo.findSpendingsByUserGroupedByTag(user, request.getYear(), request.getMonth());
    }

    public List<TagGroupDTO> getEarningsPerTag(User user, TagGroupRequest request) {
        return transactionRepo.findEarningsByUserGroupedByTag(user, request.getYear(), request.getMonth());
    }

    public List<MonthGroupDTO> getSpendingsInYear(User user, Integer year) {
        return transactionRepo.findSpendingsByUserInYear(user, year);
    }

    public List<MonthGroupDTO> getEarningsInYear(User user, Integer year) {
        return transactionRepo.findEarningsByUserInYear(user, year);
    }
}
