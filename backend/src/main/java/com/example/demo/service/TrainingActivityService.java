package com.example.demo.service;

import com.example.demo.entity.TrainingActivity;
import com.example.demo.repository.TrainingActivityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class TrainingActivityService {

    @Autowired
    private TrainingActivityRepository trainingActivityRepository;

    public List<TrainingActivity> getAllActiveTrainingActivities() {
        return trainingActivityRepository.findByIsActiveTrueOrderByCreatedAtDesc();
    }

    public List<TrainingActivity> getAllTrainingActivities() {
        return trainingActivityRepository.findByIsActiveOrderByCreatedAtDesc(true);
    }

    public Optional<TrainingActivity> getTrainingActivityById(Long id) {
        return trainingActivityRepository.findById(id);
    }

    public TrainingActivity createTrainingActivity(TrainingActivity trainingActivity) {
        return trainingActivityRepository.save(trainingActivity);
    }

    public TrainingActivity updateTrainingActivity(Long id, TrainingActivity trainingActivityDetails) {
        Optional<TrainingActivity> optionalTrainingActivity = trainingActivityRepository.findById(id);
        if (optionalTrainingActivity.isPresent()) {
            TrainingActivity trainingActivity = optionalTrainingActivity.get();
            trainingActivity.setTitle(trainingActivityDetails.getTitle());
            trainingActivity.setSummary(trainingActivityDetails.getSummary());
            trainingActivity.setContent(trainingActivityDetails.getContent());
            trainingActivity.setImageUrl(trainingActivityDetails.getImageUrl());
            trainingActivity.setIsActive(trainingActivityDetails.getIsActive());
            return trainingActivityRepository.save(trainingActivity);
        }
        return null;
    }

    public boolean deleteTrainingActivity(Long id) {
        Optional<TrainingActivity> optionalTrainingActivity = trainingActivityRepository.findById(id);
        if (optionalTrainingActivity.isPresent()) {
            TrainingActivity trainingActivity = optionalTrainingActivity.get();
            trainingActivity.setIsActive(false);
            trainingActivityRepository.save(trainingActivity);
            return true;
        }
        return false;
    }
}
