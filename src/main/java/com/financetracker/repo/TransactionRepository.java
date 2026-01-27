package com.financetracker.repo;

import com.financetracker.dto.MonthGroupDTO;
import com.financetracker.dto.TagGroupDTO;
import com.financetracker.model.Tag;
import com.financetracker.model.Transaction;
import com.financetracker.model.User;

import java.util.List;
import java.util.Optional;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    Optional<Transaction> findByUserAndDate(User user, OffsetDateTime date);
    Optional<Transaction> findByUserAndId(User user, Long id);
    boolean existsByTagId(Long tagId);
    void deleteByUserAndId(User user, Long id);
    void deleteAllByUser(User user);

    @Modifying(clearAutomatically = true) // Important: clears cache so entities refresh
    @Query("UPDATE Transaction t SET t.tag = :newTag WHERE t.tag = :oldTag")
    void reassignTags(@Param("oldTag") Tag oldTag, @Param("newTag") Tag newTag);

    @Modifying(clearAutomatically = true) // Important: clears cache so entities refresh
    @Query("UPDATE Transaction t SET t.tag = :uncategorizedTag")
    void resetTransactionTags(@Param("uncategorizedTag") Tag uncategorizedTag);

    @Query("""
        SELECT t FROM Transaction t
        WHERE t.user = :user
        AND t.amount = :amount
        AND t.description = :description
        AND t.isIncome = :isIncome
        AND t.tag.name = :tagName
        AND t.date = :date
        """)
    Optional<Transaction> findDuplicateTransaction(
        @Param("user") User user,
        @Param("amount") BigDecimal amount,
        @Param("description") String description,
        @Param("isIncome") Boolean isIncome,
        @Param("tagName") String tagName,
        @Param("date") OffsetDateTime date
    );

    @Query("SELECT t FROM Transaction t LEFT JOIN FETCH t.tag WHERE t.user = :user ORDER BY t.date DESC")
    List<Transaction> findAllByUser(@Param("user") User user);

    @Query("""
        SELECT new com.financetracker.dto.TagGroupDTO(tg.id, tg.name, SUM(t.amount))
        FROM Transaction t
        JOIN t.tag tg
        WHERE t.user.id = :userId
        AND t.isIncome = false
        AND (:year IS NULL OR YEAR(t.date) = :year)
        AND (:month IS NULL OR MONTH(t.date) = :month)
        AND (:hideUncategorized = false OR tg.name <> 'Uncategorized')
        GROUP BY tg.id, tg.name
        ORDER BY SUM(t.amount) DESC
    """)
    List<TagGroupDTO> findSpendingsByUserGroupedByTag(
        @Param("userId") Long userId,
        @Param("year") Integer year,
        @Param("month") Integer month,
        @Param("hideUncategorized") boolean hideUncategorized
    );

    @Query("""
        SELECT new com.financetracker.dto.TagGroupDTO(tg.id, tg.name, SUM(t.amount))
        FROM Transaction t
        JOIN t.tag tg
        WHERE t.user.id = :userId
        AND t.isIncome = true
        AND (:year IS NULL OR YEAR(t.date) = :year)
        AND (:month IS NULL OR MONTH(t.date) = :month)
        AND (:hideUncategorized = false OR tg.name <> 'Uncategorized')
        GROUP BY tg.id, tg.name
        ORDER BY SUM(t.amount) DESC
    """)
    List<TagGroupDTO> findEarningsByUserGroupedByTag(
        @Param("userId") Long userId,
        @Param("year") Integer year,
        @Param("month") Integer month,
        @Param("hideUncategorized") boolean hideUncategorized
    );

    @Query("""
    SELECT new com.financetracker.dto.MonthGroupDTO(
        EXTRACT(MONTH FROM t.date), SUM(t.amount)
    )
    FROM Transaction t
    WHERE t.user = :user
      AND t.isIncome = false
      AND EXTRACT(YEAR FROM t.date) = :year
    GROUP BY EXTRACT(MONTH FROM t.date)
    ORDER BY EXTRACT(MONTH FROM t.date) ASC
    """)
    List<MonthGroupDTO> findSpendingsByUserInYear(@Param("user") User user, @Param("year") Integer year);

    @Query("""
    SELECT new com.financetracker.dto.MonthGroupDTO(
        EXTRACT(MONTH FROM t.date), SUM(t.amount)
    )
    FROM Transaction t
    WHERE t.user = :user
      AND t.isIncome = true
      AND EXTRACT(YEAR FROM t.date) = :year
    GROUP BY EXTRACT(MONTH FROM t.date)
    ORDER BY EXTRACT(MONTH FROM t.date) ASC
    """)
    List<MonthGroupDTO> findEarningsByUserInYear(@Param("user") User user, @Param("year") Integer year);
}
