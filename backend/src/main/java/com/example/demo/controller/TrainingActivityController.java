package com.example.demo.controller;

import com.example.demo.entity.TrainingActivity;
import com.example.demo.service.TrainingActivityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/training-activities")
@CrossOrigin(origins = "http://localhost:3000")
public class TrainingActivityController {

    @Autowired
    private TrainingActivityService trainingActivityService;

    @GetMapping
    public ResponseEntity<List<TrainingActivity>> getAllActiveTrainingActivities() {
        List<TrainingActivity> activities = trainingActivityService.getAllActiveTrainingActivities();
        return ResponseEntity.ok(activities);
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<TrainingActivity>> getAllTrainingActivities() {
        List<TrainingActivity> activities = trainingActivityService.getAllTrainingActivities();
        return ResponseEntity.ok(activities);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TrainingActivity> getTrainingActivityById(@PathVariable Long id) {
        Optional<TrainingActivity> activity = trainingActivityService.getTrainingActivityById(id);
        return activity.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TrainingActivity> createTrainingActivity(@RequestBody TrainingActivity trainingActivity) {
        TrainingActivity createdActivity = trainingActivityService.createTrainingActivity(trainingActivity);
        return ResponseEntity.ok(createdActivity);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TrainingActivity> updateTrainingActivity(@PathVariable Long id, @RequestBody TrainingActivity trainingActivityDetails) {
        TrainingActivity updatedActivity = trainingActivityService.updateTrainingActivity(id, trainingActivityDetails);
        if (updatedActivity != null) {
            return ResponseEntity.ok(updatedActivity);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteTrainingActivity(@PathVariable Long id) {
        boolean deleted = trainingActivityService.deleteTrainingActivity(id);
        if (deleted) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
