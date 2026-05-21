package com.example.demo.controller;

import com.example.demo.entity.NurseSpace;
import com.example.demo.service.NurseSpaceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/nurse-space")
@CrossOrigin(origins = "http://localhost:3000")
public class NurseSpaceController {

    @Autowired
    private NurseSpaceService nurseSpaceService;

    @GetMapping
    public ResponseEntity<List<NurseSpace>> getAllActiveNurseSpaces() {
        List<NurseSpace> spaces = nurseSpaceService.getAllActiveNurseSpaces();
        return ResponseEntity.ok(spaces);
    }

    @GetMapping("/active")
    public ResponseEntity<NurseSpace> getActiveNurseSpace() {
        try {
            Optional<NurseSpace> space = nurseSpaceService.getActiveNurseSpace();
            return space.map(ResponseEntity::ok)
                    .orElse(ResponseEntity.ok().build()); // Return 200 with empty body instead of 404
        } catch (Exception e) {
            // Log error and return empty response
            return ResponseEntity.ok().build();
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<NurseSpace> getNurseSpaceById(@PathVariable Long id) {
        Optional<NurseSpace> space = nurseSpaceService.getNurseSpaceById(id);
        return space.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<NurseSpace> createNurseSpace(@RequestBody NurseSpace nurseSpace) {
        NurseSpace createdSpace = nurseSpaceService.createNurseSpace(nurseSpace);
        return ResponseEntity.ok(createdSpace);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<NurseSpace> updateNurseSpace(@PathVariable Long id, @RequestBody NurseSpace nurseSpaceDetails) {
        NurseSpace updatedSpace = nurseSpaceService.updateNurseSpace(id, nurseSpaceDetails);
        if (updatedSpace != null) {
            return ResponseEntity.ok(updatedSpace);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteNurseSpace(@PathVariable Long id) {
        boolean deleted = nurseSpaceService.deleteNurseSpace(id);
        if (deleted) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
