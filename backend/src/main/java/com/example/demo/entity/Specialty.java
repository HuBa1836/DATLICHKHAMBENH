package com.example.demo.entity;
import jakarta.persistence.*;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
@Entity
@Table(name = "specialties")
public class Specialty {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name; // Tên chuyên khoa
    @Column(columnDefinition = "TEXT")
    private String overview; // Mục 1: Tổng quan
    @Column(columnDefinition = "TEXT")
    private String services; // Mục 2: Dịch vụ
    @Column(columnDefinition = "TEXT")
    private String technology; // Mục 3: Kỹ thuật - Công nghệ
    private String imageUrl; // Ảnh đại diện chuyên khoa
    private String technologyImageUrl;
    @OneToMany(mappedBy = "specialty")
    @JsonIgnore
    private List<Doctor> doctors;
    public Specialty() {
    }
    public Specialty(Long id, String name, String overview, String services, String technology, String imageUrl, String technologyImageUrl) {
        this.id = id;
        this.name = name;
        this.overview = overview;
        this.services = services;
        this.technology = technology;
        this.imageUrl = imageUrl;
        this.technologyImageUrl = technologyImageUrl;
    }
    public String getName() {
        return name;
    }
    public void setName(String name) {
        this.name = name;
    }
    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }
    public String getOverview() {
        return overview;
    }
    public void setOverview(String overview) {
        this.overview = overview;
    }
    public String getServices() {
        return services;
    }
    public void setServices(String services) {
        this.services = services;
    }
    public String getTechnology() {
        return technology;
    }
    public void setTechnology(String technology) {
        this.technology = technology;
    }
    public String getImageUrl() {
        return imageUrl;
    }
    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
    public String getTechnologyImageUrl() {
        return technologyImageUrl;
    }
    public void setTechnologyImageUrl(String technologyImageUrl) {
        this.technologyImageUrl = technologyImageUrl;
    }
    public List<Doctor> getDoctors() {
    return doctors;
    }
    public void setDoctors(List<Doctor> doctors) {
        this.doctors = doctors;
    }
}