package com.example.demo.service;

import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Override
    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }
    
    @Override
    public User updateUserProfile(String username, User updatedUser) {
        Optional<User> existingUserOpt = userRepository.findByUsername(username);
        if (existingUserOpt.isEmpty()) {
            throw new RuntimeException("User not found: " + username);
        }
        
        User existingUser = existingUserOpt.get();
        
        // Cập nhật các trường thông tin cá nhân
        if (updatedUser.getFullName() != null) {
            existingUser.setFullName(updatedUser.getFullName());
        }
        if (updatedUser.getEmail() != null) {
            existingUser.setEmail(updatedUser.getEmail());
        }
        if (updatedUser.getBirthDate() != null) {
            existingUser.setBirthDate(updatedUser.getBirthDate());
        }
        if (updatedUser.getAddress() != null) {
            existingUser.setAddress(updatedUser.getAddress());
        }
        if (updatedUser.getPhoneNumber() != null) {
            existingUser.setPhoneNumber(updatedUser.getPhoneNumber());
        }
        
        return userRepository.save(existingUser);
    }
    
    @Override
    public User updateUserPassword(String username, String newPassword) {
        Optional<User> existingUserOpt = userRepository.findByUsername(username);
        if (existingUserOpt.isEmpty()) {
            throw new RuntimeException("User not found: " + username);
        }
        
        User existingUser = existingUserOpt.get();
        existingUser.setPassword(passwordEncoder.encode(newPassword));
        
        return userRepository.save(existingUser);
    }
}
