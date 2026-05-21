package com.example.demo.controller;
import com.example.demo.dto.*;
import com.example.demo.entity.*;
import com.example.demo.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Page;
import org.springframework.security.core.Authentication;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
@RestController
@RequestMapping("/api/patient")
public class PatientApiController {
    private final DoctorService doctorService;
    private final SpecialtyService specialtyService;
    private final MedicalService medicalService;
    private final NewsService newsService;
    private final BookingService bookingService;
    private final UserService userService;
    public PatientApiController(DoctorService doctorService, 
                                SpecialtyService specialtyService,
                                MedicalService medicalService, 
                                NewsService newsService, 
                                BookingService bookingService,
                                UserService userService) {
        this.doctorService = doctorService;
        this.specialtyService = specialtyService;
        this.medicalService = medicalService;
        this.newsService = newsService;
        this.bookingService = bookingService;
        this.userService = userService;
    }
    // =========================================================================
    // --- NHÓM API PUBLIC (Dành cho khách vãng lai, không cần đăng nhập) ---
    // =========================================================================
    // 1. Dữ liệu menu cho Header (Chuyên khoa & Dịch vụ)
    @GetMapping("/public/init-menu")
    public ResponseEntity<MenuInitResponse> getMenuData() {
        try {
            List<SpecialtyDTO> specialties = specialtyService.getAll().stream()
                    .map(s -> new SpecialtyDTO(s.getId(), s.getName()))
                    .collect(Collectors.toList());
            List<ServiceDTO> services = medicalService.getAllServices().stream()
                    .map(s -> new ServiceDTO(s.getId(), s.getName()))
                    .collect(Collectors.toList());
            return ResponseEntity.ok(new MenuInitResponse(specialties, services));
        } catch (Exception e) {
            return ResponseEntity.status(500).build();
        }
    }
    // 2. Danh sách bác sĩ (Có phân trang)
    @GetMapping("/public/doctors")
    public ResponseEntity<Page<Doctor>> getAllDoctorsPublic(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "8") int size) {
        return ResponseEntity.ok(doctorService.getAllDoctors(page, size));
    }
    // 2.1. Tìm kiếm bác sĩ
    @GetMapping("/public/doctors/search")
    public ResponseEntity<Page<Doctor>> searchDoctorsPublic(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        return ResponseEntity.ok(doctorService.searchDoctors(keyword, page, size));
    }
    // 3. Chi tiết bác sĩ
    @GetMapping("/public/doctors/{id}")
    public ResponseEntity<Doctor> getDoctorDetailPublic(@PathVariable Long id) {
        Doctor doctor = doctorService.getDoctorById(id);
        return doctor != null ? ResponseEntity.ok(doctor) : ResponseEntity.notFound().build();
    }
    // 4. Danh sách chuyên khoa
    @GetMapping("/public/specialties")
    public ResponseEntity<List<Specialty>> getAllSpecialtiesPublic() {
        return ResponseEntity.ok(specialtyService.getAll());
    }
    // 5. Chi tiết chuyên khoa & Danh sách bác sĩ thuộc chuyên khoa đó
    @GetMapping("/public/specialties/{id}")
    public ResponseEntity<Specialty> getSpecialtyDetailPublic(@PathVariable Long id) {
        Specialty specialty = specialtyService.getSpecialById(id);
        return specialty != null ? ResponseEntity.ok(specialty) : ResponseEntity.notFound().build();
    }
    @GetMapping("/public/specialties/{id}/doctors")
    public ResponseEntity<Page<Doctor>> getDoctorsBySpecialtyPublic(
        @PathVariable Long id,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "6") int size
    ) {
        return ResponseEntity.ok(doctorService.getDoctorsBySpecialtyId(id, page, size));
    }
    // 6. Dịch vụ và Tin tức (Public)
    @GetMapping("/public/services")
    public ResponseEntity<List<ServiceEntity>> getAllServicesPublic() {
        return ResponseEntity.ok(medicalService.getAllServices());
    }
    @GetMapping("/public/services/{id}")
    public ResponseEntity<ServiceEntity> getServiceDetailPublic(@PathVariable Long id) {
        ServiceEntity service = medicalService.getServiceById(id);
        return service != null ? ResponseEntity.ok(service) : ResponseEntity.notFound().build();
    }
    @GetMapping("/public/news")
    public ResponseEntity<List<News>> getAllNewsPublic() {
        return ResponseEntity.ok(newsService.getAllNews());
    }
    @GetMapping("/public/news/{id}")
    public ResponseEntity<News> getNewsDetailPublic(@PathVariable Long id) {
        News news = newsService.getNewsById(id);
        return news != null ? ResponseEntity.ok(news) : ResponseEntity.notFound().build();
    }
    // =========================================================================
    // --- NHÓM API PRIVATE (Yêu cầu Token/Đã đăng nhập) ---
    // =========================================================================
    // 7. Dữ liệu bổ trợ cho Form đặt lịch (Lấy sau khi user đã vào trang đặt lịch)
    @GetMapping("/booking/init")
    public ResponseEntity<Map<String, Object>> getBookingInitData() {
        Map<String, Object> data = new HashMap<>();
        data.put("specialties", specialtyService.getAll());
        data.put("doctors", doctorService.getAllDoctors());
        return ResponseEntity.ok(data);
    }
    // 8. Lưu lịch hẹn
    @PostMapping("/booking/save")
    public ResponseEntity<Map<String, String>> saveBooking(
            @RequestBody BookingDTO bookingDTO,
            Authentication authentication) {
        Map<String, String> response = new HashMap<>();
        try {
            String username = authentication != null ? authentication.getName() : null;
            bookingService.saveBookingFromDTO(bookingDTO, username);
            response.put("status", "success");
            response.put("message", "Đặt lịch thành công!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Lỗi: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    // 9. Lịch hẹn của tôi (theo tài khoản đang đăng nhập)
    @GetMapping("/booking/my")
    public ResponseEntity<List<Booking>> getMyBookings(Authentication authentication) {
        try {
            if (authentication == null) {
                return ResponseEntity.status(403).build();
            }
            return ResponseEntity.ok(bookingService.getBookingsByUsername(authentication.getName()));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }

    @PutMapping("/booking/{id}/cancel")
    public ResponseEntity<Map<String, String>> cancelMyBooking(
            @PathVariable Long id,
            Authentication authentication) {
        Map<String, String> response = new HashMap<>();
        try {
            if (authentication == null) {
                response.put("status", "error");
                response.put("message", "Bạn cần đăng nhập để hủy lịch hẹn.");
                return ResponseEntity.status(403).body(response);
            }
            bookingService.cancelBookingForUser(id, authentication.getName());
            response.put("status", "success");
            response.put("message", "Hủy lịch hẹn thành công.");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    // 10. Lấy thông tin cá nhân của user đang đăng nhập
    @GetMapping("/profile")
    public ResponseEntity<Map<String, Object>> getUserProfile(Authentication authentication) {
        try {
            if (authentication == null) {
                return ResponseEntity.status(403).build();
            }
            
            String username = authentication.getName();
            User user = userService.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found: " + username));
            
            Map<String, Object> response = new HashMap<>();
            response.put("id", user.getId());
            response.put("username", user.getUsername());
            response.put("fullName", user.getFullName());
            response.put("email", user.getEmail());
            response.put("birthDate", user.getBirthDate());
            response.put("address", user.getAddress());
            response.put("phoneNumber", user.getPhoneNumber());
            response.put("role", user.getRole() != null ? user.getRole().getName() : null);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }

    // 11. Cập nhật thông tin cá nhân
    @PutMapping("/profile")
    public ResponseEntity<Map<String, String>> updateUserProfile(
            @RequestBody Map<String, Object> profileData,
            Authentication authentication) {
        Map<String, String> response = new HashMap<>();
        try {
            if (authentication == null) {
                response.put("status", "error");
                response.put("message", "Bạn cần đăng nhập để cập nhật thông tin.");
                return ResponseEntity.status(403).body(response);
            }
            
            String username = authentication.getName();
            User existingUser = userService.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found: " + username));
            
            // Tạo user object với thông tin cập nhật
            User updatedUser = new User();
            updatedUser.setFullName((String) profileData.get("fullName"));
            updatedUser.setEmail((String) profileData.get("email"));
            
            // Xử lý birthDate
            if (profileData.get("birthDate") != null) {
                String birthDateStr = (String) profileData.get("birthDate");
                if (!birthDateStr.isEmpty()) {
                    try {
                        java.time.LocalDate birthDate = java.time.LocalDate.parse(birthDateStr);
                        updatedUser.setBirthDate(birthDate);
                    } catch (Exception e) {
                        response.put("status", "error");
                        response.put("message", "Định dạng ngày sinh không hợp lệ.");
                        return ResponseEntity.badRequest().body(response);
                    }
                }
            }
            
            updatedUser.setAddress((String) profileData.get("address"));
            updatedUser.setPhoneNumber((String) profileData.get("phoneNumber"));
            
            // Cập nhật thông tin
            userService.updateUserProfile(username, updatedUser);
            
            response.put("status", "success");
            response.put("message", "Cập nhật thông tin thành công!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Lỗi: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }

    // 12. Cập nhật mật khẩu
    @PutMapping("/profile/password")
    public ResponseEntity<Map<String, String>> updateUserPassword(
            @RequestBody Map<String, String> passwordData,
            Authentication authentication) {
        Map<String, String> response = new HashMap<>();
        try {
            if (authentication == null) {
                response.put("status", "error");
                response.put("message", "Bạn cần đăng nhập để đổi mật khẩu.");
                return ResponseEntity.status(403).body(response);
            }
            
            String username = authentication.getName();
            String newPassword = passwordData.get("newPassword");
            
            if (newPassword == null || newPassword.trim().isEmpty()) {
                response.put("status", "error");
                response.put("message", "Mật khẩu mới không được để trống.");
                return ResponseEntity.badRequest().body(response);
            }
            
            if (newPassword.length() < 6) {
                response.put("status", "error");
                response.put("message", "Mật khẩu phải có ít nhất 6 ký tự.");
                return ResponseEntity.badRequest().body(response);
            }
            
            userService.updateUserPassword(username, newPassword);
            
            response.put("status", "success");
            response.put("message", "Đổi mật khẩu thành công!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Lỗi: " + e.getMessage());
            return ResponseEntity.status(500).body(response);
        }
    }
}
