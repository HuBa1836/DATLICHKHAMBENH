package com.example.demo.service;
import com.example.demo.entity.Doctor;
import com.example.demo.entity.Specialty;
import com.example.demo.entity.User;
import com.example.demo.dto.SaveDoctorRequest;
import com.example.demo.repository.DoctorRepository;
import com.example.demo.repository.SpecialtyRepository;
import com.example.demo.repository.UserRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import java.util.List;
import java.util.Optional;
@Service
public class DoctorService {
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private SpecialtyRepository specialtyRepository;
    @Autowired
    private UserRepository userRepository;
    @PersistenceContext
    private EntityManager entityManager;
    public List<Doctor> getAllDoctors() {
        return doctorRepository.findAllWithSpecialty();
    }
    public Page<Doctor> getAllDoctors(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return doctorRepository.findAll(pageable);
    }
    public Page<Doctor> getDoctorsBySpecialtyId(Long specialtyId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return doctorRepository.findBySpecialtyId(specialtyId, pageable);
    }
    public Doctor getDoctorById(Long id) {
        Optional<Doctor> optional = doctorRepository.findDetailById(id);
        return optional.orElse(null);
    }
    public Doctor getDoctorByUsername(String username) {
        return doctorRepository.findByUserUsername(username).orElse(null);
    }

    @Transactional
    public void saveDoctor(SaveDoctorRequest request) {
        Doctor doctor;
        if (request.getId() != null) {
            doctor = doctorRepository.findById(request.getId()).orElse(new Doctor());
        } else {
            doctor = new Doctor();
        }

        doctor.setFullName(request.getFullName());
        doctor.setPosition(request.getPosition());
        doctor.setYearsOfExperience(request.getYearsOfExperience());
        doctor.setBio(request.getBio());
        doctor.setWorkplace(request.getWorkplace());
        doctor.setExpertise(request.getExpertise());
        doctor.setLanguages(request.getLanguages());
        doctor.setQualifications(request.getQualifications());
        doctor.setEducation(request.getEducation());
        doctor.setWorkHistory(request.getWorkHistory());
        doctor.setImageUrl(request.getImageUrl());

        if (request.getSpecialtyId() != null) {
            Specialty specialty = specialtyRepository.findById(request.getSpecialtyId()).orElse(null);
            System.out.println(">>> Gán Specialty từ DTO: " + (specialty != null ? specialty.getName() : "NULL"));
            doctor.setSpecialty(specialty);
        } else {
            doctor.setSpecialty(null);
        }

        if (request.getUserId() != null) {
            User user = userRepository.findById(request.getUserId()).orElse(null);
            doctor.setUser(user);
        } else {
            doctor.setUser(null);
        }

        doctorRepository.saveAndFlush(doctor);
        entityManager.clear();
    }
    @Transactional
    public void saveDoctor(Doctor doctor) {
        if (doctor.getId() != null) {
            Doctor existingDoctor = doctorRepository.findById(doctor.getId()).orElse(null);
            if (existingDoctor != null) {
                // ... (các dòng setFullName, setPosition giữ nguyên) ...
                existingDoctor.setFullName(doctor.getFullName());
                existingDoctor.setPosition(doctor.getPosition());
                existingDoctor.setYearsOfExperience(doctor.getYearsOfExperience());
                existingDoctor.setBio(doctor.getBio());
                existingDoctor.setWorkplace(doctor.getWorkplace());
                existingDoctor.setExpertise(doctor.getExpertise());
                existingDoctor.setLanguages(doctor.getLanguages());
                existingDoctor.setQualifications(doctor.getQualifications());
                existingDoctor.setEducation(doctor.getEducation());
                existingDoctor.setWorkHistory(doctor.getWorkHistory());
                existingDoctor.setImageUrl(doctor.getImageUrl());

                // XỬ LÝ CHUYÊN KHOA
                if (doctor.getSpecialty() != null && doctor.getSpecialty().getId() != null) {
                    Specialty specialty = specialtyRepository.findById(doctor.getSpecialty().getId()).orElse(null);
                    System.out.println(">>> Gán Specialty: " + (specialty != null ? specialty.getName() : "NULL"));
                    existingDoctor.setSpecialty(specialty);
                } else {
                    existingDoctor.setSpecialty(null);
                }
                if (doctor.getUser() != null && doctor.getUser().getId() != null) {
                    User user = userRepository.findById(doctor.getUser().getId()).orElse(null);
                    existingDoctor.setUser(user);
                } else {
                    existingDoctor.setUser(null);
                }

                // ÉP LƯU VÀ IN LOG
                System.out.println(">>> Bắt đầu thực hiện saveAndFlush...");
                doctorRepository.saveAndFlush(existingDoctor);
                System.out.println(">>> Đã chạy xong saveAndFlush");
                
                entityManager.clear(); 
            }
        } else {
            // Trường hợp thêm mới
            if (doctor.getSpecialty() != null && doctor.getSpecialty().getId() != null) {
                Specialty specialty = specialtyRepository.findById(doctor.getSpecialty().getId()).orElse(null);
                doctor.setSpecialty(specialty);
            }
            if (doctor.getUser() != null && doctor.getUser().getId() != null) {
                User user = userRepository.findById(doctor.getUser().getId()).orElse(null);
                doctor.setUser(user);
            } else {
                doctor.setUser(null);
            }
            doctorRepository.saveAndFlush(doctor);
            entityManager.clear();
        }
    }
    @Transactional
    public void deleteDoctor(Long id) {
        doctorRepository.deleteById(id);
    }
    
    public Page<Doctor> searchDoctors(String keyword, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return doctorRepository.searchDoctors(keyword, pageable);
    }
}
