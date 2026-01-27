package com.financetracker.service;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.financetracker.model.Transaction;
import com.financetracker.model.MerchantTagMapping;
import com.financetracker.model.Tag;
import com.financetracker.model.User;
import com.financetracker.dto.MonthGroupDTO;
import com.financetracker.dto.TagGroupDTO;
import com.financetracker.dto.TransactionDTO;
import com.financetracker.repo.TransactionRepository;
import com.financetracker.repo.MerchantTagMappingRepository;
import com.financetracker.repo.TagRepository;

@Service
public class TransactionService {
    private final TransactionRepository transactionRepo;
    private final TagRepository tagRepo;
    private final MerchantTagMappingRepository merchantRepo;
    private final SmartTagger autoTagger;

    public TransactionService(TransactionRepository transactionRepo, TagRepository tagRepo, MerchantTagMappingRepository merchantRepo, SmartTagger autoTagger) {
        this.transactionRepo = transactionRepo;
        this.tagRepo = tagRepo;
        this.merchantRepo = merchantRepo;
        this.autoTagger = autoTagger;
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
        if (transactionRepo.findDuplicateTransaction(user, dto.getAmount(), dto.getDescription(), dto.getIsIncome(), dto.getTagName(), dto.getDate()).isPresent()) {
            throw new ConflictException("Transaction already exists");
        }
        if (dto.getTagName() == null || dto.getTagName().equals("")) {
            dto.setTagName("Uncategorized");
        }
        Tag tag = getOrCreateTag(user, dto.getTagName());
        if (!tag.getName().equals("Uncategorized")) {
            autoTagger.learnFromUser(user, dto.getDescription(), tag);
        }
        Transaction saved = transactionRepo.save(TransactionDTO.toTransaction(dto, user, tag));
        return TransactionDTO.from(saved);
    }

    @Transactional
    public TransactionDTO update(User user, TransactionDTO dto) {
        // 1) Date conflict check: allow same Transaction to keep its date
        if (transactionRepo.findDuplicateTransaction(user, dto.getAmount(), dto.getDescription(), dto.getIsIncome(), dto.getTagName(), dto.getDate()).isPresent()) {
            throw new ConflictException("Transaction already exists");
        }

        // 2) Load Transaction and user
        Transaction t = transactionRepo.findByUserAndId(user, dto.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        // 3) Update fields
        t.setUser(user);
        t.setAmount(dto.getAmount());
        t.setDate(dto.getDate());
        t.setIsIncome(dto.getIsIncome());
        t.setDescription(dto.getDescription());
        Tag tag = getOrCreateTag(user, dto.getTagName());
        if (!tag.getName().equals("Uncategorized") && !t.getTag().getName().equals(tag.getName())) {
            autoTagger.learnFromUser(user, t.getDescription(), tag);
        }
        t.setTag(tag);

        // 5) Save and return DTO
        Transaction saved = transactionRepo.save(t);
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
        Transaction t = transactionRepo.findByUserAndId(user, id)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        transactionRepo.deleteByUserAndId(user, id);
        merchantRepo.deleteByUserAndDescription(user, t.getDescription());
    }

    @Transactional
    public void deleteAll(User user) {
        transactionRepo.deleteAllByUser(user);
        merchantRepo.deleteAllByUser(user);
    }

    @Transactional
    public TransactionDTO setTag(User user, Long transactionId, Long tagId) {
        Transaction t = transactionRepo.findByUserAndId(user, transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        Tag tag = tagRepo.findByUserAndId(user, tagId)
                .orElseThrow(() -> new ResourceNotFoundException("Tag not found"));

        if (!tag.getName().equals("Uncategorized") && !t.getTag().getName().equals(tag.getName())) {
            autoTagger.learnFromUser(user, t.getDescription(), tag);
        }
        t.setTag(tag);

        Transaction saved = transactionRepo.save(t);
        return TransactionDTO.from(saved);
    }

    public List<TagGroupDTO> getSpendingsPerTag(User user, Integer year, Integer month, boolean hideUncategorized) {
        return transactionRepo.findSpendingsByUserGroupedByTag(user.getId(), year, month, hideUncategorized);
    }

    public List<TagGroupDTO> getEarningsPerTag(User user, Integer year, Integer month, boolean hideUncategorized) {
        return transactionRepo.findEarningsByUserGroupedByTag(user.getId(), year, month, hideUncategorized);
    }

    public List<MonthGroupDTO> getSpendingsInYear(User user, Integer year) {
        return transactionRepo.findSpendingsByUserInYear(user, year);
    }

    public List<MonthGroupDTO> getEarningsInYear(User user, Integer year) {
        return transactionRepo.findEarningsByUserInYear(user, year);
    }

    @Transactional
    public int importTransactions(User user, MultipartFile file) throws IOException {
        List<Transaction> transactions = new ArrayList<>();

        Tag uncategorizedTag = getOrCreateTag(user, "Uncategorized");

        InputStream is = file.getInputStream();
        BufferedReader tempReader = new BufferedReader(new InputStreamReader(is, StandardCharsets.UTF_8));
        String firstLine = tempReader.readLine(); // read first line

        char delimiter = firstLine.contains(";") ? ';' : ',';

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {

            CSVFormat format = CSVFormat.DEFAULT
                .builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setDelimiter(delimiter)
                .setIgnoreHeaderCase(true)
                .setTrim(true)
                .build();

            CSVParser parser = format.parse(reader);

            List<String> headers = parser.getHeaderNames();
            String unsupportedFormat = "Unsupported file format";
            String date_header = headers.stream()
                                        .filter(item -> item.toLowerCase().contains("data") ||
                                                        item.toLowerCase().contains("date"))
                                        .findAny()
                                        .orElseThrow(() -> new BadRequestException(unsupportedFormat));
            String spending_header = headers.stream()
                                        .filter(item -> item.toLowerCase().contains("kwota") ||
                                                        item.toLowerCase().contains("obciążenia") ||
                                                        item.toLowerCase().contains("amount"))
                                        .findAny()
                                        .orElseThrow(() -> new BadRequestException(unsupportedFormat));
            String earning_header = headers.stream()
                                        .filter(item -> item.toLowerCase().contains("kwota") ||
                                                        item.toLowerCase().contains("uznania") ||
                                                        item.toLowerCase().contains("amount"))
                                        .findAny()
                                        .orElseThrow(() -> new BadRequestException(unsupportedFormat));
            String desc_header = headers.stream()
                                        .filter(item -> item.toLowerCase().contains("opis") ||
                                                        item.toLowerCase().contains("description"))
                                        .findAny()
                                        .orElseThrow(() -> new BadRequestException(unsupportedFormat));

            for (CSVRecord record : parser) {
                Transaction txn = new Transaction();
                txn.setUser(user);

                LocalDate date = LocalDate.parse(record.get(date_header),
                                 DateTimeFormatter.ofPattern("yyyy-MM-dd"));
                txn.setDate(date.atStartOfDay().atOffset(ZoneOffset.UTC));

                String spendingStr = record.get(spending_header).replace(",", ".").replace(" ", "");
                String earningStr = record.get(earning_header).replace(",", ".").replace(" ", "");

                boolean isIncome;
                BigDecimal amount;
                // w niktórych plikach są różne kolumny na wydatki i zarobki, a w innych nie
                if (!spendingStr.isEmpty() && !spendingStr.equals("0")) {
                    amount = new BigDecimal(spendingStr.replace("-", ""));
                    isIncome = false;
                } else if (!earningStr.isEmpty() && !earningStr.equals("0")) {
                    amount = new BigDecimal(earningStr);
                    isIncome = true;
                } else {
                    // skip zero-amount rows
                    continue;
                }
                txn.setAmount(amount);

                String description = record.get(desc_header);
                txn.setDescription(description);
                txn.setIsIncome(isIncome);

                Tag tag = autoTagger.suggestTag(user, description);
                if (tag == null) {
                    tag = uncategorizedTag;
                }
                txn.setTag(tag);

                if (transactionRepo.findDuplicateTransaction(user, txn.getAmount(), txn.getDescription(), txn.getIsIncome(), tag.getName(), txn.getDate()).isEmpty()) {
                    transactions.add(txn);
                }
            }
        }

        transactionRepo.saveAll(transactions);

        return transactions.size();
    }

    @Transactional
    public int categorizeAll(User user) {
        List<Transaction> transactions = transactionRepo.findAllByUser(user);

        int count = 0;
        for (var t : transactions) {
            Tag newTag = autoTagger.suggestTag(user, t.getDescription());
            if (newTag != null) {
                t.setTag(newTag);
                count += 1;
            }
        }

        transactionRepo.saveAll(transactions);

        return count;
    }
}
