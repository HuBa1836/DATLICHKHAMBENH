package com.example.demo.service;
import com.example.demo.dto.SpecialtyDTO;
import com.example.demo.entity.Specialty;
import com.example.demo.repository.SpecialtyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SpecialtyService {
    @Autowired private SpecialtyRepository repo;
    public List<Specialty> getAll() {
        return repo.findAll();
    }
    public Specialty getSpecialById(Long id) {
        return repo.findById(id).orElse(null);
    }
    public List<SpecialtyDTO> getAllDTOs() {
        return repo.findAll().stream()
                .map(s -> new SpecialtyDTO(s.getId(), s.getName()))
                .collect(java.util.stream.Collectors.toList());
    }
    public void save(Specialty s) {
        repo.save(s);
    }
    public void delete(Long id) {
        repo.deleteById(id);
    }
}