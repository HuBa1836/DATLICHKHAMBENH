package com.example.demo.entity;
import jakarta.persistence.*;
@Entity // BẮT BUỘC
@Table(name = "roles")
public class Role {
    @Id // Đánh dấu khóa chính
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false)
    private String name; // ROLE_ADMIN, ROLE_DOCTOR, ROLE_PATIENT
    public Role() {}
    public Role(Long id, String name) {
        this.id = id;
        this.name = name;
    }
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
}