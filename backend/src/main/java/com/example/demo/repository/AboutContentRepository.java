package com.example.demo.repository;

import com.example.demo.entity.AboutContent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AboutContentRepository extends JpaRepository<AboutContent, Long> {
    // Chỉ có một bản ghi về nội dung About cho toàn bộ hệ thống
}
