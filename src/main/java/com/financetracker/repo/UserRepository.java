package com.financetracker.repo;

import com.financetracker.dto.TagSpendingDTO;
import com.financetracker.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);

    @Query("""
        SELECT new com.financetracker.dto.TagSpendingDTO(
            t.id, t.name, COUNT(p), SUM(p.amount)
        )
        FROM Payment p
        JOIN p.tags t
        WHERE p.user.id = :userId
        GROUP BY t.id, t.name
        ORDER BY SUM(p.amount) DESC
        """)
    List<TagSpendingDTO> findSpendingByUserGroupedByTag(@Param("userId") Long userId);
}