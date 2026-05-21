package com.example.demo.repository;

import com.example.demo.entity.FacilityArticle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FacilityArticleRepository extends JpaRepository<FacilityArticle, Long> {
    List<FacilityArticle> findByIsActiveOrderByCreatedAtDesc(Boolean isActive);
    List<FacilityArticle> findByIsActiveTrueOrderByCreatedAtDesc();
}
