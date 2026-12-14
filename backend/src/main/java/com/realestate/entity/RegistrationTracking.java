package com.realestate.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.realestate.enums.RegistrationStage;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "registration_tracking")
public class RegistrationTracking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    @JsonIgnore
    private Booking booking;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private RegistrationStage currentStage = RegistrationStage.STAGE_1_BOOKING_CONFIRMED;

    private LocalDate appointmentDate;

    @Column(length = 150)
    private String subRegistrarOffice;

    @Column(length = 100)
    private String registrationNumber;

    @Column(length = 500)
    private String notes;

    private LocalDateTime completedDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "updated_by_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password"})
    private User updatedBy;

    @OneToMany(mappedBy = "registrationTracking", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("timestamp ASC")
    private List<RegistrationStageHistory> stageHistories = new ArrayList<>();

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt = LocalDateTime.now();

    public RegistrationTracking() {}

    public RegistrationTracking(Booking booking) {
        this.booking = booking;
        this.currentStage = RegistrationStage.STAGE_1_BOOKING_CONFIRMED;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.currentStage == null) this.currentStage = RegistrationStage.STAGE_1_BOOKING_CONFIRMED;
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public void addHistory(RegistrationStageHistory history) {
        stageHistories.add(history);
        history.setRegistrationTracking(this);
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }

    public RegistrationStage getCurrentStage() { return currentStage; }
    public void setCurrentStage(RegistrationStage currentStage) { this.currentStage = currentStage; }

    public LocalDate getAppointmentDate() { return appointmentDate; }
    public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }

    public String getSubRegistrarOffice() { return subRegistrarOffice; }
    public void setSubRegistrarOffice(String subRegistrarOffice) { this.subRegistrarOffice = subRegistrarOffice; }

    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCompletedDate() { return completedDate; }
    public void setCompletedDate(LocalDateTime completedDate) { this.completedDate = completedDate; }

    public User getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(User updatedBy) { this.updatedBy = updatedBy; }

    public List<RegistrationStageHistory> getStageHistories() { return stageHistories; }
    public void setStageHistories(List<RegistrationStageHistory> stageHistories) { this.stageHistories = stageHistories; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
