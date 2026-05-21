package com.example.demo.service;
import com.example.demo.dto.CreateDoctorAccountRequest;
import com.example.demo.entity.Role;
import com.example.demo.entity.User;
import com.example.demo.repository.RoleRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtTokenProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;
@Service
public class AuthService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    @Autowired
    private JwtTokenProvider tokenProvider; // Tiêm "chuyên gia" tạo token vào đây
    public AuthService(UserRepository userRepository, RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }
    // Hàm tạo Token: Bây giờ chỉ cần gọi Provider
    public String generateToken(User user) {
        return tokenProvider.generateTokenFromUser(user);
    }
    public java.util.List<User> getDoctorAccounts() {
        return userRepository.findByRoleName("ROLE_DOCTOR");
    }
    public User createDoctorAccount(CreateDoctorAccountRequest request) {
        if (request.getUsername() == null || request.getUsername().isBlank()) {
            throw new RuntimeException("Tên đăng nhập bác sĩ không được để trống.");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new RuntimeException("Mật khẩu bác sĩ không được để trống.");
        }
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new RuntimeException("Email bác sĩ không được để trống.");
        }
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Tên đăng nhập đã tồn tại.");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email đã được sử dụng.");
        }

        Role doctorRole = roleRepository.findByName("ROLE_DOCTOR")
                .orElseThrow(() -> new RuntimeException("Không tìm thấy quyền ROLE_DOCTOR."));

        User user = new User();
        user.setUsername(request.getUsername().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName() != null ? request.getFullName().trim() : "");
        user.setEmail(request.getEmail().trim());
        user.setRole(doctorRole);
        return userRepository.save(user);
    }
    public User login(String username, String password) {
        // Thử tìm theo username trước
        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (passwordEncoder.matches(password, user.getPassword())) {
                return user;
            }
        }
        
        // Nếu không tìm thấy theo username, thử tìm theo số điện thoại
        userOpt = userRepository.findByPhoneNumber(username);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (passwordEncoder.matches(password, user.getPassword())) {
                return user;
            }
        }
        
        return null;
    }
    public String register(User user) {
        if (userRepository.existsByUsername(user.getUsername())) return "Lỗi: Tên đăng nhập đã tồn tại!";
        if (userRepository.existsByEmail(user.getEmail())) return "Lỗi: Email đã được sử dụng!";
        if (user.getPhoneNumber() != null && userRepository.existsByPhoneNumber(user.getPhoneNumber())) {
            return "Lỗi: Số điện thoại đã được sử dụng!";
        }
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        Role patientRole = roleRepository.findByName("ROLE_PATIENT")
                .orElseThrow(() -> new RuntimeException("Lỗi: Không tìm thấy quyền ROLE_PATIENT."));
        user.setRole(patientRole);
        userRepository.save(user);
        return "Đăng ký thành công!";
    }
}
