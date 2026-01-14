package com.financetracker.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.financetracker.model.MerchantTagMapping;
import com.financetracker.model.Tag;
import com.financetracker.model.User;
import com.financetracker.repo.MerchantTagMappingRepository;

@Service
public class SmartTagger {
    @Autowired
    private MerchantTagMappingRepository mappingRepo;

    public Tag suggestTag(User user, String description) {
        // Check user's history first
        Optional<MerchantTagMapping> mapping =
            mappingRepo.findByUserAndDescriptionIgnoreCase(user, description);

        if (mapping.isPresent()) {
            return mapping.get().getTag();
        }

        // Fall back to fuzzy matching similar merchants
        List<MerchantTagMapping> similar =
            mappingRepo.findSimilarMerchants(user.getId(), description);

        if (!similar.isEmpty()) {
            return similar.get(0).getTag(); // Most common
        }

        return null; // Requires manual tagging
    }

    public void learnFromUser(User user, String description, Tag tag) {
        MerchantTagMapping mapping = mappingRepo
            .findByUserAndDescriptionIgnoreCase(user, description)
            .orElse(new MerchantTagMapping(null, user, description, null, 0));

        if (mapping.getTag() != null && mapping.getTag().getName() != tag.getName()) {
            mapping.setUseCount(0);
        }
        mapping.setTag(tag);
        mapping.setUseCount(mapping.getUseCount() + 1);
        mappingRepo.save(mapping);
    }
}
