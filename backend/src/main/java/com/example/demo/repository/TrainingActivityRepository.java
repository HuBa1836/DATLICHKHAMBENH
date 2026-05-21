package com.example.demo.repository;

import com.example.demo.entity.TrainingActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TrainingActivityRepository extends JpaRepository<TrainingActivity, Long> {
    List<TrainingActivity> findByIsActiveOrderByCreatedAtDesc(Boolean isActive);
    List<TrainingActivity> findByIsActiveTrueOrderByCreatedAtDesc();
}
