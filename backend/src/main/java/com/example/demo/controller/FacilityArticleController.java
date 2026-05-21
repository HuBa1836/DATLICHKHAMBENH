package com.example.demo.controller;

import com.example.demo.entity.FacilityArticle;
import com.example.demo.service.FacilityArticleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/facility-articles")
@CrossOrigin(origins = "http://localhost:3000")
public class FacilityArticleController {

    @Autowired
    private FacilityArticleService facilityArticleService;

    @GetMapping
    public ResponseEntity<List<FacilityArticle>> getAllActiveFacilityArticles() {
        List<FacilityArticle> articles = facilityArticleService.getAllActiveFacilityArticles();
        return ResponseEntity.ok(articles);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<FacilityArticle>> getAllFacilityArticles() {
        List<FacilityArticle> articles = facilityArticleService.getAllFacilityArticles();
        return ResponseEntity.ok(articles);
    }

    @GetMapping("/{id}")
    public ResponseEntity<FacilityArticle> getFacilityArticleById(@PathVariable Long id) {
        Optional<FacilityArticle> article = facilityArticleService.getFacilityArticleById(id);
        return article.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FacilityArticle> createFacilityArticle(@RequestBody FacilityArticle facilityArticle) {
        FacilityArticle createdArticle = facilityArticleService.createFacilityArticle(facilityArticle);
        return ResponseEntity.ok(createdArticle);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<FacilityArticle> updateFacilityArticle(@PathVariable Long id, @RequestBody FacilityArticle facilityArticleDetails) {
        FacilityArticle updatedArticle = facilityArticleService.updateFacilityArticle(id, facilityArticleDetails);
        if (updatedArticle != null) {
            return ResponseEntity.ok(updatedArticle);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteFacilityArticle(@PathVariable Long id) {
        boolean deleted = facilityArticleService.deleteFacilityArticle(id);
        if (deleted) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
