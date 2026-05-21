package com.example.demo.entity;

import jakarta.persistence.*;
@Entity
@Table(name = "services")
public class ServiceEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name;
    @Column(columnDefinition = "TEXT")
    private String description;
    private String icon; // Lưu class icon bootstrap ví dụ: bi-heart-pulse
    private String imageUrl;
    public ServiceEntity() {}
    public ServiceEntity(Long id, String name, String description, String icon, String imageUrl) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.icon = icon;
        this.imageUrl = imageUrl;
    }
    @ManyToOne
    @JoinColumn(name = "specialty_id")
    private Specialty specialty;
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}