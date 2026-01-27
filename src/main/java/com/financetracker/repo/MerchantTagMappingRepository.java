package com.financetracker.repo;

import com.financetracker.model.MerchantTagMapping;
import com.financetracker.model.User;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MerchantTagMappingRepository extends JpaRepository<MerchantTagMapping, Long> {
    Optional<MerchantTagMapping> findByUserAndDescriptionIgnoreCase(User user, String description);
    void deleteByUserAndDescription(User user, String description);
    void deleteAllByUser(User user);

    @Query(value = """
        SELECT m.*
        FROM merchants m
        JOIN tags t ON t.id = m.tag_id
        WHERE m.user_id = :userId
        AND similarity(LOWER(m.description), LOWER(:description)) > 0.3
        AND t.name <> 'Uncategorized'
        ORDER BY similarity(LOWER(m.description), LOWER(:description)) DESC
        LIMIT 5
        """, nativeQuery = true)
    List<MerchantTagMapping> findSimilarMerchants(
        @Param("userId") Long userId,
        @Param("description") String description
    );
}
