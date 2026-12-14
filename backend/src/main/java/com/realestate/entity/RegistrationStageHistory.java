package com.realestate.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.realestate.enums.RegistrationStage;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "registration_stage_history")
public class RegistrationStageHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registration_id", nullable = false)
    @JsonIgnore
    private RegistrationTracking registrationTracking;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private RegistrationStage stage;

    @Column(nullable = false, length = 100)
    private String stageDisplayName;

    @Column(length = 500)
    private String remarks;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "updated_by_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password"})
    private User updatedBy;

    @Column(nullable = false)
    private LocalDateTime timestamp = LocalDateTime.now();

    public RegistrationStageHistory() {}

    public RegistrationStageHistory(RegistrationTracking tracking, RegistrationStage stage, String remarks, User updatedBy) {
        this.registrationTracking = tracking;
        this.stage = stage;
        this.stageDisplayName = stage.getDisplayName();
        this.remarks = remarks;
        this.updatedBy = updatedBy;
        this.timestamp = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public RegistrationTracking getRegistrationTracking() { return registrationTracking; }
    public void setRegistrationTracking(RegistrationTracking registrationTracking) { this.registrationTracking = registrationTracking; }

    public RegistrationStage getStage() { return stage; }
    public void setStage(RegistrationStage stage) {
        this.stage = stage;
        if (stage != null) {
            this.stageDisplayName = stage.getDisplayName();
        }
    }

    public String getStageDisplayName() { return stageDisplayName; }
    public void setStageDisplayName(String stageDisplayName) { this.stageDisplayName = stageDisplayName; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public User getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(User updatedBy) { this.updatedBy = updatedBy; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
