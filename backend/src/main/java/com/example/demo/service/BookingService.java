package com.example.demo.service;
import com.example.demo.entity.Booking;
import com.example.demo.entity.Doctor;
import com.example.demo.entity.User;
import com.example.demo.dto.BookingDTO;
import com.example.demo.repository.BookingRepository;
import com.example.demo.repository.DoctorRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
@Service
public class BookingService {
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private BookingRepository bookingRepository;
    private final DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    // 1. Lưu từ DTO (Cho Bệnh nhân đặt lịch)
    @Transactional
    public void saveBookingFromDTO(BookingDTO dto, String username) {
        Booking booking = new Booking();
        booking.setPatientName(dto.getPatientName());
        booking.setPhoneNumber(dto.getPatientPhone());
        booking.setAddress(dto.getAddress());
        if (dto.getBirthDate() != null && !dto.getBirthDate().isBlank()) {
            booking.setBirthDate(LocalDate.parse(dto.getBirthDate(), dateFormatter));
        }
        booking.setReason(dto.getReason());
        booking.setAppointmentDate(LocalDate.parse(dto.getAppointmentDate(), dateFormatter));
        booking.setAppointmentTime(dto.getAppointmentTime());
        booking.setStatus("PENDING");
        Doctor doctor = doctorRepository.findById(dto.getDoctorId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bác sĩ"));
        booking.setDoctor(doctor);
        if (username != null) {
            User user = userRepository.findByUsername(username).orElse(null);
            booking.setUser(user);
        }
        bookingRepository.save(booking);
    }
    // 2. Cập nhật trạng thái (Nút Hoàn tất của Bác sĩ)
    @Transactional
    public void updateBookingStatus(Long id, String status) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy lịch hẹn"));
        booking.setStatus(status);
        bookingRepository.save(booking);
    }
    // 3. Hàm lưu trực tiếp (Dùng khi cập nhật ghi chú bác sĩ)
    @Transactional
    public void saveBooking(Booking booking) {
        bookingRepository.save(booking);
    }
    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }
    public List<Booking> getBookingsByDoctor(Long doctorId) {
        return bookingRepository.findByDoctorId(doctorId);
    }
    public List<Booking> findByPhoneNumber(String phone) {
        return bookingRepository.findByPhoneNumber(phone);
    }
    public List<Booking> findByPhoneNumberAndDoctor(String phone, Long doctorId) {
        return bookingRepository.findByPhoneNumberAndDoctorId(phone, doctorId);
    }
    public List<Booking> getBookingsByUsername(String username) {
        List<Booking> bookings = bookingRepository.findByUserUsername(username);
        // Sort newest-first: appointmentDate desc, id desc (stable UX + predictable order)
        bookings.sort(
                Comparator.comparing(Booking::getAppointmentDate, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(Booking::getId, Comparator.nullsLast(Comparator.reverseOrder()))
        );
        return bookings;
    }
    @Transactional
    public Booking cancelBookingForUser(Long id, String username) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy lịch hẹn"));
        if (booking.getUser() == null || !username.equals(booking.getUser().getUsername())) {
            throw new RuntimeException("Bạn không có quyền hủy lịch hẹn này");
        }
        if (!"PENDING".equals(booking.getStatus())) {
            throw new RuntimeException("Chỉ có thể hủy lịch hẹn đang chờ xác nhận");
        }
        booking.setStatus("CANCELLED");
        return bookingRepository.save(booking);
    }
    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id).orElse(null);
    }
}
