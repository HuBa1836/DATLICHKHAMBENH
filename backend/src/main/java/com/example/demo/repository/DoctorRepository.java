package com.example.demo.repository;
import com.example.demo.entity.Doctor;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import java.util.Optional;
@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    @Query("SELECT d FROM Doctor d LEFT JOIN FETCH d.specialty LEFT JOIN FETCH d.user")
    List<Doctor> findAllWithSpecialty();
    @Override
    @EntityGraph(attributePaths = {"specialty", "user"})
    Page<Doctor> findAll(Pageable pageable);
    @EntityGraph(attributePaths = {"specialty", "user"})
    Page<Doctor> findBySpecialtyId(Long specialtyId, Pageable pageable);
    @Query("SELECT d FROM Doctor d LEFT JOIN FETCH d.specialty LEFT JOIN FETCH d.user WHERE d.id = :id")
    Optional<Doctor> findDetailById(@Param("id") Long id);
    @EntityGraph(attributePaths = {"specialty", "user"})
    Page<Doctor> findByFullNameContainingIgnoreCase(String name, Pageable pageable);
    @EntityGraph(attributePaths = {"specialty", "user"})
    Optional<Doctor> findByUserUsername(String username);
    
    @Query("SELECT d FROM Doctor d LEFT JOIN FETCH d.specialty LEFT JOIN FETCH d.user WHERE " +
           "LOWER(d.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(d.position) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(d.specialty.name) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    @EntityGraph(attributePaths = {"specialty", "user"})
    Page<Doctor> searchDoctors(@Param("keyword") String keyword, Pageable pageable);
}
