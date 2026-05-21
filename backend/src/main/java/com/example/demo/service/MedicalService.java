package com.example.demo.service;

import com.example.demo.entity.ServiceEntity;
import com.example.demo.repository.ServiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
@Service
public class MedicalService {
    @Autowired
    private ServiceRepository serviceRepository;
    public List<ServiceEntity> getAllServices() {
        return serviceRepository.findAll();
    }
    public ServiceEntity getServiceById(Long id) {
        return serviceRepository.findById(id).orElse(null);
    }
    public void save(ServiceEntity service) {
        serviceRepository.save(service);
    }
    public void delete(Long id) {
        serviceRepository.deleteById(id);
    }
}