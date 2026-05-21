package com.example.demo.repository;

import com.example.demo.entity.NurseSpace;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NurseSpaceRepository extends JpaRepository<NurseSpace, Long> {
    List<NurseSpace> findByIsActiveOrderByCreatedAtDesc(Boolean isActive);
    Optional<NurseSpace> findTopByIsActiveTrueOrderByCreatedAtDesc();
}
