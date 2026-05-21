package com.example.demo.service;

import com.example.demo.entity.NurseSpace;
import com.example.demo.repository.NurseSpaceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class NurseSpaceService {

    @Autowired
    private NurseSpaceRepository nurseSpaceRepository;

    public List<NurseSpace> getAllActiveNurseSpaces() {
        return nurseSpaceRepository.findByIsActiveOrderByCreatedAtDesc(true);
    }

    public Optional<NurseSpace> getActiveNurseSpace() {
        return nurseSpaceRepository.findTopByIsActiveTrueOrderByCreatedAtDesc();
    }

    public Optional<NurseSpace> getNurseSpaceById(Long id) {
        return nurseSpaceRepository.findById(id);
    }

    public NurseSpace createNurseSpace(NurseSpace nurseSpace) {
        return nurseSpaceRepository.save(nurseSpace);
    }

    public NurseSpace updateNurseSpace(Long id, NurseSpace nurseSpaceDetails) {
        Optional<NurseSpace> optionalNurseSpace = nurseSpaceRepository.findById(id);
        if (optionalNurseSpace.isPresent()) {
            NurseSpace nurseSpace = optionalNurseSpace.get();
            nurseSpace.setTitle(nurseSpaceDetails.getTitle());
            nurseSpace.setContent(nurseSpaceDetails.getContent());
            nurseSpace.setImageUrl(nurseSpaceDetails.getImageUrl());
            nurseSpace.setIsActive(nurseSpaceDetails.getIsActive());
            return nurseSpaceRepository.save(nurseSpace);
        }
        return null;
    }

    public boolean deleteNurseSpace(Long id) {
        Optional<NurseSpace> optionalNurseSpace = nurseSpaceRepository.findById(id);
        if (optionalNurseSpace.isPresent()) {
            NurseSpace nurseSpace = optionalNurseSpace.get();
            nurseSpace.setIsActive(false);
            nurseSpaceRepository.save(nurseSpace);
            return true;
        }
        return false;
    }
}
