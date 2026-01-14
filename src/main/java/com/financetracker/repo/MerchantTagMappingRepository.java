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

    @Query(value = """
        SELECT * FROM merchant_tag_mapping m
        WHERE m.user = :user
        AND similarity(LOWER(m.description), LOWER(:description)) > 0.3
        AND m.tagName != 'Uncategorized'
        ORDER BY similarity(LOWER(m.description), LOWER(:description)) DESC
        LIMIT 5
        """, nativeQuery = true)
    List<MerchantTagMapping> findSimilarMerchants(
        @Param("user") User user,
        @Param("description") String description
    );
}
