package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "about_content")
public class AboutContent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String introduction;

    @Column(columnDefinition = "TEXT")
    private String mission;

    @Column(columnDefinition = "TEXT")
    private String vision;

    @Column(columnDefinition = "TEXT")
    private String coreValues;

    @Column(length = 500)
    private String slogan;

    @Column(length = 500)
    private String imageUrl;

    @Column(length = 200)
    private String hospitalName;

    @Column(length = 100)
    private String establishedYear;

    @Column(columnDefinition = "TEXT")
    private String achievements;

    @Column(columnDefinition = "TEXT")
    private String facilities;

    @Column(columnDefinition = "TEXT")
    private String introductionImage;

    @Column(columnDefinition = "TEXT")
    private String missionVisionImage;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getIntroduction() { return introduction; }
    public void setIntroduction(String introduction) { this.introduction = introduction; }

    public String getMission() { return mission; }
    public void setMission(String mission) { this.mission = mission; }

    public String getVision() { return vision; }
    public void setVision(String vision) { this.vision = vision; }

    public String getCoreValues() { return coreValues; }
    public void setCoreValues(String coreValues) { this.coreValues = coreValues; }

    public String getSlogan() { return slogan; }
    public void setSlogan(String slogan) { this.slogan = slogan; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public String getEstablishedYear() { return establishedYear; }
    public void setEstablishedYear(String establishedYear) { this.establishedYear = establishedYear; }

    public String getAchievements() { return achievements; }
    public void setAchievements(String achievements) { this.achievements = achievements; }

    public String getFacilities() { return facilities; }
    public void setFacilities(String facilities) { this.facilities = facilities; }

    public String getIntroductionImage() { return introductionImage; }
    public void setIntroductionImage(String introductionImage) { this.introductionImage = introductionImage; }

    public String getMissionVisionImage() { return missionVisionImage; }
    public void setMissionVisionImage(String missionVisionImage) { this.missionVisionImage = missionVisionImage; }
}
