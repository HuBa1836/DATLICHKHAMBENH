package com.example.demo.controller;

import com.example.demo.entity.AboutContent;
import com.example.demo.service.AboutContentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/about")
public class AboutContentController {

    private final AboutContentService aboutContentService;

    public AboutContentController(AboutContentService aboutContentService) {
        this.aboutContentService = aboutContentService;
    }

    // Lấy nội dung trang About (public)
    @GetMapping
    public ResponseEntity<AboutContent> getAboutContent() {
        AboutContent content = aboutContentService.getAboutContent();
        System.out.println("=== AboutContent Debug ===");
        System.out.println("ID: " + content.getId());
        System.out.println("IntroductionImage: " + content.getIntroductionImage());
        System.out.println("MissionVisionImage: " + content.getMissionVisionImage());
        System.out.println("ImageUrl: " + content.getImageUrl());
        System.out.println("========================");
        return ResponseEntity.ok(content);
    }

    // Debug endpoint để kiểm tra database schema
    @GetMapping("/debug")
    public ResponseEntity<String> debugDatabaseSchema() {
        try {
            AboutContent content = aboutContentService.getAboutContent();
            StringBuilder debug = new StringBuilder();
            debug.append("=== Database Schema Debug ===\n");
            debug.append("AboutContent ID: ").append(content.getId()).append("\n");
            debug.append("IntroductionImage: ").append(content.getIntroductionImage() != null ? "HAS VALUE" : "NULL").append("\n");
            debug.append("MissionVisionImage: ").append(content.getMissionVisionImage() != null ? "HAS VALUE" : "NULL").append("\n");
            debug.append("ImageUrl: ").append(content.getImageUrl() != null ? "HAS VALUE" : "NULL").append("\n");
            debug.append("=============================\n");
            return ResponseEntity.ok(debug.toString());
        } catch (Exception e) {
            return ResponseEntity.ok("Error: " + e.getMessage());
        }
    }

    // Cập nhật nội dung trang About (chỉ Admin)
    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AboutContent> updateAboutContent(@RequestBody AboutContent content) {
        System.out.println("=== AboutContent Update Debug ===");
        System.out.println("Received AboutContent update request: " + content);
        System.out.println("Introduction: " + content.getIntroduction());
        System.out.println("Mission: " + content.getMission());
        System.out.println("Vision: " + content.getVision());
        System.out.println("IntroductionImage: " + content.getIntroductionImage());
        System.out.println("MissionVisionImage: " + content.getMissionVisionImage());
        System.out.println("ImageUrl: " + content.getImageUrl());
        System.out.println("================================");
        
        try {
            AboutContent updated = aboutContentService.updateAboutContent(content);
            System.out.println("Successfully updated AboutContent");
            System.out.println("Updated IntroductionImage: " + updated.getIntroductionImage());
            System.out.println("Updated MissionVisionImage: " + updated.getMissionVisionImage());
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            System.err.println("Error updating AboutContent: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}
