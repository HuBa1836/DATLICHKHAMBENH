package com.example.demo.controller;
import com.example.demo.entity.Booking;
import com.example.demo.entity.Doctor;
import com.example.demo.service.BookingService;
import com.example.demo.service.DoctorService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
@RestController
@RequestMapping("/api/doctor")
public class DoctorApiController {
    private final BookingService bookingService;
    private final DoctorService doctorService;
    public DoctorApiController(BookingService bookingService, DoctorService doctorService) {
        this.bookingService = bookingService;
        this.doctorService = doctorService;
    }
    private Doctor getCurrentDoctor(Authentication authentication) {
        if (authentication == null) {
            return null;
        }
        return doctorService.getDoctorByUsername(authentication.getName());
    }
    private boolean canAccessBooking(Booking booking, Doctor doctor) {
        return booking != null
                && doctor != null
                && booking.getDoctor() != null
                && booking.getDoctor().getId() != null
                && booking.getDoctor().getId().equals(doctor.getId());
    }
    // 1. Lấy danh sách tất cả lịch hẹn (Sau này sẽ lọc theo bác sĩ đăng nhập)
    @GetMapping("/bookings")
    public ResponseEntity<List<Booking>> listBookings(Authentication authentication) {
        Doctor doctor = getCurrentDoctor(authentication);
        if (doctor == null) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(bookingService.getBookingsByDoctor(doctor.getId()));
    }
    // 2. Chi tiết một lịch khám
    @GetMapping("/bookings/{id}")
    public ResponseEntity<Booking> viewBooking(@PathVariable("id") Long id, Authentication authentication) {
        Booking booking = bookingService.getBookingById(id);
        Doctor doctor = getCurrentDoctor(authentication);
        if (!canAccessBooking(booking, doctor)) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(booking);
    }
    // 3. Cập nhật trạng thái "Hoàn tất khám" kèm ghi chú của bác sĩ
    @PutMapping("/bookings/{id}/complete")
    public ResponseEntity<Map<String, String>> completeBooking(
            @PathVariable Long id, 
            @RequestBody Map<String, String> request,
            Authentication authentication) {
        Booking booking = bookingService.getBookingById(id);
        Doctor doctor = getCurrentDoctor(authentication);
        if (!canAccessBooking(booking, doctor)) {
            return ResponseEntity.status(403).build();
        }
        // 1. Cập nhật trạng thái sang COMPLETED
        bookingService.updateBookingStatus(id, "COMPLETED");
        // 2. Nếu có ghi chú (notes) từ bác sĩ, lưu vào trường reason (hoặc trường kết quả khám)
        if (request.containsKey("notes")) {
            booking.setReason(request.get("notes"));
            bookingService.saveBooking(booking); 
        }
        Map<String, String> response = new HashMap<>();
        response.put("message", "Đã hoàn tất quy trình khám bệnh!");
        return ResponseEntity.ok(response);
    }
    // 4. Danh sách bệnh nhân (Thực tế là danh sách các lịch hẹn đã hoàn thành)
    @GetMapping("/patients")
    public ResponseEntity<List<Booking>> listPatients(Authentication authentication) {
        Doctor doctor = getCurrentDoctor(authentication);
        if (doctor == null) {
            return ResponseEntity.status(403).build();
        }
        return ResponseEntity.ok(bookingService.getBookingsByDoctor(doctor.getId()));
    }
    // 5. Lấy lịch sử khám theo Số điện thoại (QUAN TRỌNG)
    @GetMapping("/patients/history")
    public ResponseEntity<List<Booking>> getPatientHistory(@RequestParam("phone") String phone, Authentication authentication) {
        Doctor doctor = getCurrentDoctor(authentication);
        if (doctor == null) {
            return ResponseEntity.status(403).build();
        }
        List<Booking> history = bookingService.findByPhoneNumberAndDoctor(phone, doctor.getId());
        return ResponseEntity.ok(history);
    }
    // 6. Thống kê Dashboard nhanh
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getDoctorStats(Authentication authentication) {
        Doctor doctor = getCurrentDoctor(authentication);
        if (doctor == null) {
            return ResponseEntity.status(403).build();
        }
        List<Booking> allBookings = bookingService.getBookingsByDoctor(doctor.getId());
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalBookings", allBookings.size());
        stats.put("pendingBookings", allBookings.stream().filter(b -> "PENDING".equals(b.getStatus())).count());
        return ResponseEntity.ok(stats);
    }
}
