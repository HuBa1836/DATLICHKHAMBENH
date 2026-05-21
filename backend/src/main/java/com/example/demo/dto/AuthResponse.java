package com.example.demo.dto;
public class AuthResponse {
    private String token; // Thêm trường này
    private String username;
    private String fullName;
    private String role;
    private String message;
    // Cập nhật Constructor để nhận thêm token
    public AuthResponse(String token, String username, String fullName, String role, String message) {
        this.token = token;
        this.username = username;
        this.fullName = fullName;
        this.role = role;
        this.message = message;
    }
    // Getter cho token
    public String getToken() { return token; }
    public String getUsername() { return username; }
    public String getFullName() { return fullName; }
    public String getRole() { return role; }
    public String getMessage() { return message; }
}