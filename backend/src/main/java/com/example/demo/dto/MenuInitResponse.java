package com.example.demo.dto;
import java.util.List;
public class MenuInitResponse {
    private List<SpecialtyDTO> specialties;
    private List<ServiceDTO> services;
    public MenuInitResponse() {}
    public MenuInitResponse(List<SpecialtyDTO> specialties, List<ServiceDTO> services) {
        this.specialties = specialties;
        this.services = services;
    }
    public List<SpecialtyDTO> getSpecialties() { return specialties; }
    public void setSpecialties(List<SpecialtyDTO> specialties) { this.specialties = specialties; }
    public List<ServiceDTO> getServices() { return services; }
    public void setServices(List<ServiceDTO> services) { this.services = services; }
}