package com.example.demo.controller;
import com.example.demo.dto.CreateDoctorAccountRequest;
import com.example.demo.dto.SaveDoctorRequest;
import com.example.demo.entity.*;
import com.example.demo.repository.BookingRepository;
import com.example.demo.service.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
@RestController
@RequestMapping("/api/admin")
// Bỏ @CrossOrigin vì WebConfig đã lo phần này
public class AdminApiController {
    private final DoctorService doctorService;
    private final SpecialtyService specialtyService;
    private final MedicalService medicalService;
    private final NewsService newsService;
    private final AuthService authService;
    private final BookingRepository bookingRepository;
    // Constructor Injection thay cho @Autowired
    public AdminApiController(DoctorService doctorService, 
                            SpecialtyService specialtyService, 
                            MedicalService medicalService, 
                            NewsService newsService,
                            AuthService authService,
                            BookingRepository bookingRepository) {
        this.doctorService = doctorService;
        this.specialtyService = specialtyService;
        this.medicalService = medicalService;
        this.newsService = newsService;
        this.authService = authService;
        this.bookingRepository = bookingRepository;
    }
    // --- DASHBOARD THỐNG KÊ ---
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        // Thống kê thực tế từ database
        stats.put("totalDoctors", doctorService.getAllDoctors().size());
        stats.put("totalSpecialties", specialtyService.getAll().size());
        stats.put("totalServices", medicalService.getAllServices().size());
        stats.put("totalNews", newsService.getAllNews().size());
        
        // Lấy dữ liệu lịch hẹn thực tế cho 12 tháng gần nhất
        List<Integer> monthlyAppointments = getMonthlyAppointmentsData();
        stats.put("monthlyAppointments", monthlyAppointments);

        // Lấy dữ liệu lịch hẹn theo từng ngày trong tháng hiện tại
        Map<String, Object> dailyAppointments = getDailyAppointmentsData();
        stats.put("dailyAppointmentLabels", dailyAppointments.get("labels"));
        stats.put("dailyAppointments", dailyAppointments.get("values"));
        
        // Lấy hoạt động gần đây thực tế
        List<Map<String, String>> recentActivities = getRecentActivities();
        stats.put("recentActivities", recentActivities);
        
        return ResponseEntity.ok(stats);
    }
    
    // Lấy số lượng lịch hẹn theo tháng trong 12 tháng gần nhất
    private List<Integer> getMonthlyAppointmentsData() {
        List<Integer> monthlyData = new ArrayList<>();
        
        // Lấy dữ liệu từ tháng 1 đến tháng 12 của năm nay
        YearMonth currentYear = YearMonth.now();
        for (int month = 1; month <= 12; month++) {
            YearMonth yearMonth = YearMonth.of(currentYear.getYear(), month);
            LocalDate startOfMonth = yearMonth.atDay(1);
            LocalDate endOfMonth = yearMonth.atEndOfMonth();
            
            long monthlyBookings = bookingRepository.countByAppointmentDateBetween(startOfMonth, endOfMonth);
            monthlyData.add((int) monthlyBookings);
            
            // Debug log để kiểm tra tháng 5
            if (month == 5) {
                System.out.println("Tháng 5 - Tìm thấy " + monthlyBookings + " lịch hẹn");
            }
        }
        
        return monthlyData;
    }

    // Lấy số lượng lịch hẹn theo từng ngày trong tháng hiện tại
    private Map<String, Object> getDailyAppointmentsData() {
        Map<String, Object> result = new HashMap<>();
        List<String> labels = new ArrayList<>();
        List<Integer> dailyData = new ArrayList<>();

        LocalDate latestAppointmentDate = bookingRepository.findLatestAppointmentDate();
        YearMonth targetMonth = latestAppointmentDate != null
                ? YearMonth.from(latestAppointmentDate)
                : YearMonth.now();

        for (int day = 1; day <= targetMonth.lengthOfMonth(); day++) {
            LocalDate appointmentDate = targetMonth.atDay(day);
            long dailyBookings = bookingRepository.countByAppointmentDate(appointmentDate);
            labels.add(String.format("%02d/%02d", day, targetMonth.getMonthValue()));
            dailyData.add((int) dailyBookings);
        }

        result.put("labels", labels);
        result.put("values", dailyData);
        return result;
    }
    
    // Lấy hoạt động gần đây từ database
    private List<Map<String, String>> getRecentActivities() {
        List<Map<String, String>> activities = new ArrayList<>();
        
        // Lấy 5 lịch hẹn gần nhất
        List<Booking> recentBookings = bookingRepository.findTop5ByOrderByAppointmentDateDesc();
        
        System.out.println("DEBUG: Tìm thấy " + recentBookings.size() + " lịch hẹn gần đây");
        
        for (Booking booking : recentBookings) {
            Map<String, String> activity = new HashMap<>();
            activity.put("type", "Lịch hẹn mới");
            activity.put("description", 
                String.format("Bệnh nhân %s đặt lịch hẹn với %s", 
                    booking.getPatientName(), 
                    booking.getDoctor() != null ? booking.getDoctor().getFullName() : "Bác sĩ"));
            activity.put("time", formatTimeAgo(booking.getAppointmentDate()));
            activities.add(activity);
            
            System.out.println("DEBUG: Activity - " + booking.getPatientName() + " ngày " + booking.getAppointmentDate());
        }
        
        return activities;
    }
    
    // Format thời gian relative cho lịch hẹn
    private String formatTimeAgo(LocalDate date) {
        LocalDate today = LocalDate.now();
        long daysBetween = java.time.temporal.ChronoUnit.DAYS.between(today, date);
        
        if (daysBetween == 0) return "Hôm nay";
        if (daysBetween == 1) return "Ngày mai";
        if (daysBetween > 0 && daysBetween < 7) return daysBetween + " ngày nữa đến hẹn";
        if (daysBetween > 0 && daysBetween < 30) return (daysBetween / 7) + " tuần nữa đến hẹn";
        if (daysBetween > 0) return (daysBetween / 30) + " tháng nữa đến hẹn";
        
        // Nếu là ngày trong quá khứ
        long pastDays = java.time.temporal.ChronoUnit.DAYS.between(date, today);
        if (pastDays == 1) return "Hôm qua";
        if (pastDays < 7) return pastDays + " ngày trước";
        if (pastDays < 30) return (pastDays / 7) + " tuần trước";
        return (pastDays / 30) + " tháng trước";
    }
    // --- QUẢN LÝ BÁC SĨ ---
    @GetMapping("/doctors")
    public ResponseEntity<List<Doctor>> listDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }
    @GetMapping("/doctor-accounts")
    public ResponseEntity<List<User>> listDoctorAccounts() {
        return ResponseEntity.ok(authService.getDoctorAccounts());
    }
    @PostMapping("/doctor-accounts")
    public ResponseEntity<User> createDoctorAccount(@RequestBody CreateDoctorAccountRequest request) {
        return ResponseEntity.ok(authService.createDoctorAccount(request));
    }
    @PostMapping("/doctors/save")
    public ResponseEntity<Map<String, String>> saveDoctor(@RequestBody Map<String, Object> payload) {
        SaveDoctorRequest request = mapToSaveDoctorRequest(payload);
        System.out.println("[Admin] saveDoctor payload raw: " + payload);
        System.out.println("[Admin] saveDoctor payload mapped - fullName: " + request.getFullName()
                + ", specialtyId: " + request.getSpecialtyId() + ", userId: " + request.getUserId());
        doctorService.saveDoctor(request);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Lưu bác sĩ thành công");
        return ResponseEntity.ok(response);
    }

    private SaveDoctorRequest mapToSaveDoctorRequest(Map<String, Object> payload) {
        SaveDoctorRequest request = new SaveDoctorRequest();
        request.setId(payload.get("id") instanceof Number ? ((Number) payload.get("id")).longValue() : null);
        request.setFullName((String) payload.get("fullName"));
        request.setPosition((String) payload.get("position"));
        request.setYearsOfExperience(payload.get("yearsOfExperience") instanceof Number ? ((Number) payload.get("yearsOfExperience")).intValue() : null);
        request.setBio((String) payload.get("bio"));
        request.setExpertise((String) payload.get("expertise"));
        request.setLanguages((String) payload.get("languages"));
        request.setWorkplace((String) payload.get("workplace"));
        request.setQualifications((String) payload.get("qualifications"));
        request.setEducation((String) payload.get("education"));
        request.setWorkHistory((String) payload.get("workHistory"));
        request.setImageUrl((String) payload.get("imageUrl"));
        request.setSpecialtyId(payload.get("specialtyId") instanceof Number ? ((Number) payload.get("specialtyId")).longValue() : null);
        request.setUserId(payload.get("userId") instanceof Number ? ((Number) payload.get("userId")).longValue() : null);
        return request;
    }
    @DeleteMapping("/doctors/delete/{id}")
    public ResponseEntity<Map<String, String>> deleteDoctor(@PathVariable Long id) {
        doctorService.deleteDoctor(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Xóa bác sĩ thành công");
        return ResponseEntity.ok(response);
    }
    // --- QUẢN LÝ CHUYÊN KHOA ---
    @GetMapping("/specialties")
    public ResponseEntity<List<Specialty>> listSpecialties() {
        return ResponseEntity.ok(specialtyService.getAll());
    }
    @PostMapping("/specialties/save")
    public ResponseEntity<Map<String, String>> saveSpecialty(@RequestBody Specialty specialty) {
        specialtyService.save(specialty);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Lưu chuyên khoa thành công");
        return ResponseEntity.ok(response);
    }
    @DeleteMapping("/specialties/delete/{id}")
    public ResponseEntity<Map<String, String>> deleteSpecialty(@PathVariable Long id) {
        specialtyService.delete(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Xóa chuyên khoa thành công");
        return ResponseEntity.ok(response);
    }
    // --- QUẢN LÝ DỊCH VỤ ---
    @GetMapping("/services")
    public ResponseEntity<List<ServiceEntity>> listServices() {
        return ResponseEntity.ok(medicalService.getAllServices());
    }
    @PostMapping("/services/save")
    public ResponseEntity<Map<String, String>> saveService(@RequestBody ServiceEntity service) {
        medicalService.save(service);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Lưu dịch vụ thành công");
        return ResponseEntity.ok(response);
    }
    @DeleteMapping("/services/delete/{id}")
    public ResponseEntity<Map<String, String>> deleteService(@PathVariable Long id) {
        medicalService.delete(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Xóa dịch vụ thành công");
        return ResponseEntity.ok(response);
    }
    // --- QUẢN LÝ TIN TỨC ---
    @GetMapping("/news")
    public ResponseEntity<List<News>> listNews() {
        return ResponseEntity.ok(newsService.getAllNews());
    }
    @PostMapping("/news/save")
    public ResponseEntity<Map<String, String>> saveNews(@RequestBody News news) {
        newsService.saveNews(news);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Lưu tin tức thành công");
        return ResponseEntity.ok(response);
    }
    @DeleteMapping("/news/delete/{id}")
    public ResponseEntity<Map<String, String>> deleteNews(@PathVariable Long id) {
        newsService.deleteNews(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Xóa tin tức thành công");
        return ResponseEntity.ok(response);
    }
}
