package com.example.demo.service;

import com.example.demo.entity.FacilityArticle;
import com.example.demo.repository.FacilityArticleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FacilityArticleService {

    @Autowired
    private FacilityArticleRepository facilityArticleRepository;

    public List<FacilityArticle> getAllActiveFacilityArticles() {
        return facilityArticleRepository.findByIsActiveTrueOrderByCreatedAtDesc();
    }

    public List<FacilityArticle> getAllFacilityArticles() {
        return facilityArticleRepository.findByIsActiveOrderByCreatedAtDesc(true);
    }

    public Optional<FacilityArticle> getFacilityArticleById(Long id) {
        return facilityArticleRepository.findById(id);
    }

    public FacilityArticle createFacilityArticle(FacilityArticle facilityArticle) {
        return facilityArticleRepository.save(facilityArticle);
    }

    public FacilityArticle updateFacilityArticle(Long id, FacilityArticle facilityArticleDetails) {
        Optional<FacilityArticle> optionalFacilityArticle = facilityArticleRepository.findById(id);
        if (optionalFacilityArticle.isPresent()) {
            FacilityArticle facilityArticle = optionalFacilityArticle.get();
            facilityArticle.setTitle(facilityArticleDetails.getTitle());
            facilityArticle.setSummary(facilityArticleDetails.getSummary());
            facilityArticle.setContent(facilityArticleDetails.getContent());
            facilityArticle.setImageUrl(facilityArticleDetails.getImageUrl());
            facilityArticle.setIsActive(facilityArticleDetails.getIsActive());
            return facilityArticleRepository.save(facilityArticle);
        }
        return null;
    }

    public boolean deleteFacilityArticle(Long id) {
        Optional<FacilityArticle> optionalFacilityArticle = facilityArticleRepository.findById(id);
        if (optionalFacilityArticle.isPresent()) {
            FacilityArticle facilityArticle = optionalFacilityArticle.get();
            facilityArticle.setIsActive(false);
            facilityArticleRepository.save(facilityArticle);
            return true;
        }
        return false;
    }
}
