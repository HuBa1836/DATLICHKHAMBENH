// src/main/java/com/example/demo/dto/DoctorDTO.java
package com.example.demo.dto;
public class DoctorDTO {
    private Long id;
    private String fullName;
    private String specialtyName; // Lưu tên chuyên khoa để khớp với Frontend
    public DoctorDTO() {}
    public DoctorDTO(Long id, String fullName, String specialtyName) {
        this.id = id;
        this.fullName = fullName;
        this.specialtyName = specialtyName;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }
    public String getSpecialtyName() { return specialtyName; }
    public void setSpecialtyName(String specialtyName) { this.specialtyName = specialtyName; }
}