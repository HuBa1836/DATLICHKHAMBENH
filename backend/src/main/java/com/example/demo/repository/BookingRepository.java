package com.example.demo.repository;
import com.example.demo.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByPhoneNumber(String phoneNumber);
    List<Booking> findByPhoneNumberAndDoctorId(String phoneNumber, Long doctorId);
    // Lấy lịch hẹn của một bác sĩ cụ thể (Dùng cho Dashboard bác sĩ)
    List<Booking> findByDoctorId(Long doctorId);
    // Tìm lịch hẹn của bác sĩ theo trạng thái (vd: Đang chờ, Đã xong)
    List<Booking> findByDoctorIdAndStatus(Long doctorId, String status);
    List<Booking> findByAppointmentDateOrderByAppointmentDateDesc(java.time.LocalDate date);
    List<Booking> findByUserUsername(String username);
    
    // Lấy lịch hẹn trong khoảng thời gian
    List<Booking> findByAppointmentDateBetween(LocalDate startDate, LocalDate endDate);
    long countByAppointmentDateBetween(LocalDate startDate, LocalDate endDate);
    long countByAppointmentDate(LocalDate appointmentDate);

    @Query("select max(b.appointmentDate) from Booking b")
    LocalDate findLatestAppointmentDate();
    
    // Lấy 5 lịch hẹn gần nhất - sắp xếp theo ID để lấy lịch hẹn mới nhất
    @Query(value = "SELECT * FROM bookings ORDER BY id DESC LIMIT 5", nativeQuery = true)
    List<Booking> findTop5ByOrderByAppointmentDateDesc();
}
