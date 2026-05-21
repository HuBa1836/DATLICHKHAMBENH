package com.example.demo.service;

import com.example.demo.entity.AboutContent;
import com.example.demo.repository.AboutContentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AboutContentService {
    @Autowired
    private AboutContentRepository aboutContentRepository;

    public AboutContent getAboutContent() {
        List<AboutContent> contents = aboutContentRepository.findAll();
        if (contents.isEmpty()) {
            // Tạo nội dung mặc định nếu chưa có
            AboutContent defaultContent = new AboutContent();
            defaultContent.setHospitalName("Bệnh viện Đa khoa Quốc tế Nam Sài Gòn");
            defaultContent.setEstablishedYear("2018");
            defaultContent.setSlogan("Tất cả vì người bệnh!");
            defaultContent.setIntroduction("Bệnh viện Đa khoa Quốc tế Nam Sài Gòn là một bệnh viện tư nhân và bắt đầu đi vào hoạt động từ cuối 2018.");
            defaultContent.setMission("Cung cấp những dịch vụ khám chữa bệnh, chăm sóc sức khỏe tốt và phù hợp cho tất cả mọi đối tượng, kể cả người có thu nhập trung bình và thấp.");
            defaultContent.setVision("Trở thành một bệnh viện có thương hiệu, uy tín, chất lượng cao nằm trong top đầu của hệ thống bệnh viện tư tại TPHCM và khu vực phía Nam.");
            defaultContent.setImageUrl("https://benhviennamsaigon.com.vn/vnt_upload/news/11_2022/benh_vien_toan_canh.jpg");
            return aboutContentRepository.save(defaultContent);
        }
        return contents.get(0); // Luôn trả về bản ghi đầu tiên (duy nhất)
    }

    @Transactional
    public AboutContent updateAboutContent(AboutContent content) {
        AboutContent existing = getAboutContent();
        existing.setIntroduction(content.getIntroduction());
        existing.setMission(content.getMission());
        existing.setVision(content.getVision());
        existing.setCoreValues(content.getCoreValues());
        existing.setSlogan(content.getSlogan());
        existing.setImageUrl(content.getImageUrl());
        existing.setHospitalName(content.getHospitalName());
        existing.setEstablishedYear(content.getEstablishedYear());
        existing.setAchievements(content.getAchievements());
        existing.setFacilities(content.getFacilities());
        existing.setIntroductionImage(content.getIntroductionImage());
        existing.setMissionVisionImage(content.getMissionVisionImage());
        return aboutContentRepository.save(existing);
    }
}
