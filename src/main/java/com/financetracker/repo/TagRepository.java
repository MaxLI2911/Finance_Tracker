package com.financetracker.repo;

import com.financetracker.model.Tag;
import com.financetracker.model.User;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TagRepository extends JpaRepository<Tag, Long> {
    Optional<Tag> findByUserAndName(User user, String name);
    Optional<Tag> findByUserAndId(User user, Long id);
    List<Tag> findAllByUser(User user);
    void deleteByUserAndId(User user, Long id);
}
