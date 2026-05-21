package com.example.demo.service;

import com.example.demo.entity.User;
import java.util.Optional;

public interface UserService {
    Optional<User> findByUsername(String username);
    User updateUserProfile(String username, User updatedUser);
    User updateUserPassword(String username, String newPassword);
}
