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
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    Optional<Transaction> findByUserAndDate(User user, OffsetDateTime date);
    Optional<Transaction> findByUserAndId(User user, Long id);
    boolean existsByTagId(Long tagId);
    void deleteByUserAndId(User user, Long id);
    void deleteAllByUser(User user);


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
    SELECT new com.financetracker.dto.TagGroupDTO(
        t.tag.id, t.tag.name, SUM(t.amount)
    )
    FROM Transaction t
    WHERE t.user = :user
      AND t.isIncome = false
      AND (:year IS NULL OR EXTRACT(YEAR FROM t.date) = :year)
      AND (:month IS NULL OR EXTRACT(MONTH FROM t.date) = :month)
    GROUP BY t.tag.id, t.tag.name
    ORDER BY SUM(t.amount) DESC
    """)
    List<TagGroupDTO> findSpendingsByUserGroupedByTag(@Param("user") User user, @Param("year") Integer year, @Param("month") Integer month);

    @Query("""
    SELECT new com.financetracker.dto.TagGroupDTO(
        t.tag.id, t.tag.name, SUM(t.amount)
    )
    FROM Transaction t
    WHERE t.user = :user
      AND t.isIncome = true
      AND (:year IS NULL OR EXTRACT(YEAR FROM t.date) = :year)
      AND (:month IS NULL OR EXTRACT(MONTH FROM t.date) = :month)
    GROUP BY t.tag.id, t.tag.name
    ORDER BY SUM(t.amount) DESC
    """)
    List<TagGroupDTO> findEarningsByUserGroupedByTag(@Param("user") User user, @Param("year") Integer year, @Param("month") Integer month);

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
