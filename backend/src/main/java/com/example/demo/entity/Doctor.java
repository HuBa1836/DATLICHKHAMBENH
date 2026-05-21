package com.example.demo.entity;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
@Entity
@Table(name = "doctors")
// Tránh lỗi proxy khi Jackson cố gắng chuyển đổi Object Hibernate
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"}) 
public class Doctor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String fullName;
    @Column(nullable = false)
    private String position; 
    private Integer yearsOfExperience; 
    @Column(columnDefinition = "TEXT")
    private String bio; 
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "specialty_id", nullable = true) // Đổi thành true
    @JsonIgnoreProperties("doctors")
    private Specialty specialty;
    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", unique = true)
    @JsonIgnoreProperties({"password", "role", "hibernateLazyInitializer", "handler"})
    private User user;
    private String workplace; 
    @Column(columnDefinition = "TEXT")
    private String expertise; 
    private String languages; 
    @Column(columnDefinition = "TEXT")
    private String qualifications; 
    @Column(columnDefinition = "TEXT")
    private String education; 
    @Column(columnDefinition = "TEXT")
    private String workHistory; 
    private String imageUrl; 
    public Doctor() {
    }
    public Doctor(Long id, String fullName, String position, Integer yearsOfExperience, String bio, 
                  Specialty specialty, String workplace, String expertise, String languages, 
                  String qualifications, String education, String workHistory, String imageUrl) {
        this.id = id;
        this.fullName = fullName;
        this.position = position;
        this.yearsOfExperience = yearsOfExperience;
        this.bio = bio;
        this.specialty = specialty;
        this.workplace = workplace;
        this.expertise = expertise;
        this.languages = languages;
        this.qualifications = qualifications;
        this.education = education;
        this.workHistory = workHistory;
        this.imageUrl = imageUrl;
    }
    // --- GETTERS AND SETTERS ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getPosition() { return position; }
    public void setPosition(String position) { this.position = position; }
    public Integer getYearsOfExperience() { return yearsOfExperience; }
    public void setYearsOfExperience(Integer yearsOfExperience) { this.yearsOfExperience = yearsOfExperience; }
    public String getBio() { return bio; }
    public void setBio(String bio) { this.bio = bio; }
    public Specialty getSpecialty() { return specialty; }
    public void setSpecialty(Specialty specialty) { this.specialty = specialty; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getWorkplace() { return workplace; }
    public void setWorkplace(String workplace) { this.workplace = workplace; }
    public String getExpertise() { return expertise; }
    public void setExpertise(String expertise) { this.expertise = expertise; }
    public String getLanguages() { return languages; }
    public void setLanguages(String languages) { this.languages = languages; }
    public String getQualifications() { return qualifications; }
    public void setQualifications(String qualifications) { this.qualifications = qualifications; }
    public String getEducation() { return education; }
    public void setEducation(String education) { this.education = education; }
    public String getWorkHistory() { return workHistory; }
    public void setWorkHistory(String workHistory) { this.workHistory = workHistory; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}
