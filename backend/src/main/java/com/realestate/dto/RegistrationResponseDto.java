package com.realestate.dto;

import com.realestate.entity.RegistrationStageHistory;
import com.realestate.entity.RegistrationTracking;
import com.realestate.enums.RegistrationStage;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class RegistrationResponseDto {

    private Long id;
    private Long bookingId;
    private String bookingReference;
    private Long propertyId;
    private String propertyTitle;
    private String propertyType;
    private UserDto customer;
    private UserDto owner;
    private RegistrationStage currentStage;
    private String currentStageDisplayName;
    private int currentStageNumber;
    private LocalDate appointmentDate;
    private String subRegistrarOffice;
    private String registrationNumber;
    private String notes;
    private LocalDateTime completedDate;
    private UserDto updatedBy;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<StageHistoryDto> histories = new ArrayList<>();

    public static class StageHistoryDto {
        private Long id;
        private RegistrationStage stage;
        private String stageDisplayName;
        private int stageNumber;
        private String remarks;
        private UserDto updatedBy;
        private LocalDateTime timestamp;

        public StageHistoryDto() {}
        public StageHistoryDto(RegistrationStageHistory h) {
            this.id = h.getId();
            this.stage = h.getStage();
            this.stageDisplayName = h.getStageDisplayName();
            this.stageNumber = h.getStage() != null ? h.getStage().getStageNumber() : 0;
            this.remarks = h.getRemarks();
            this.updatedBy = UserDto.fromEntity(h.getUpdatedBy());
            this.timestamp = h.getTimestamp();
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public RegistrationStage getStage() { return stage; }
        public void setStage(RegistrationStage stage) { this.stage = stage; }
        public String getStageDisplayName() { return stageDisplayName; }
        public void setStageDisplayName(String stageDisplayName) { this.stageDisplayName = stageDisplayName; }
        public int getStageNumber() { return stageNumber; }
        public void setStageNumber(int stageNumber) { this.stageNumber = stageNumber; }
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
        public UserDto getUpdatedBy() { return updatedBy; }
        public void setUpdatedBy(UserDto updatedBy) { this.updatedBy = updatedBy; }
        public LocalDateTime getTimestamp() { return timestamp; }
        public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    }

    public RegistrationResponseDto() {}

    public static RegistrationResponseDto fromEntity(RegistrationTracking r) {
        if (r == null) return null;
        RegistrationResponseDto dto = new RegistrationResponseDto();
        dto.setId(r.getId());
        if (r.getBooking() != null) {
            dto.setBookingId(r.getBooking().getId());
            dto.setBookingReference(r.getBooking().getBookingReference());
            if (r.getBooking().getProperty() != null) {
                dto.setPropertyId(r.getBooking().getProperty().getId());
                dto.setPropertyTitle(r.getBooking().getProperty().getTitle());
                dto.setPropertyType(r.getBooking().getProperty().getPropertyType().name());
            }
            dto.setCustomer(UserDto.fromEntity(r.getBooking().getCustomer()));
            dto.setOwner(UserDto.fromEntity(r.getBooking().getOwner()));
        }
        dto.setCurrentStage(r.getCurrentStage());
        dto.setCurrentStageDisplayName(r.getCurrentStage() != null ? r.getCurrentStage().getDisplayName() : null);
        dto.setCurrentStageNumber(r.getCurrentStage() != null ? r.getCurrentStage().getStageNumber() : 1);
        dto.setAppointmentDate(r.getAppointmentDate());
        dto.setSubRegistrarOffice(r.getSubRegistrarOffice());
        dto.setRegistrationNumber(r.getRegistrationNumber());
        dto.setNotes(r.getNotes());
        dto.setCompletedDate(r.getCompletedDate());
        dto.setUpdatedBy(UserDto.fromEntity(r.getUpdatedBy()));
        dto.setCreatedAt(r.getCreatedAt());
        dto.setUpdatedAt(r.getUpdatedAt());

        if (r.getStageHistories() != null) {
            dto.setHistories(r.getStageHistories().stream()
                .map(StageHistoryDto::new)
                .collect(Collectors.toList()));
        }
        return dto;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }
    public Long getPropertyId() { return propertyId; }
    public void setPropertyId(Long propertyId) { this.propertyId = propertyId; }
    public String getPropertyTitle() { return propertyTitle; }
    public void setPropertyTitle(String propertyTitle) { this.propertyTitle = propertyTitle; }
    public String getPropertyType() { return propertyType; }
    public void setPropertyType(String propertyType) { this.propertyType = propertyType; }
    public UserDto getCustomer() { return customer; }
    public void setCustomer(UserDto customer) { this.customer = customer; }
    public UserDto getOwner() { return owner; }
    public void setOwner(UserDto owner) { this.owner = owner; }
    public RegistrationStage getCurrentStage() { return currentStage; }
    public void setCurrentStage(RegistrationStage currentStage) { this.currentStage = currentStage; }
    public String getCurrentStageDisplayName() { return currentStageDisplayName; }
    public void setCurrentStageDisplayName(String currentStageDisplayName) { this.currentStageDisplayName = currentStageDisplayName; }
    public int getCurrentStageNumber() { return currentStageNumber; }
    public void setCurrentStageNumber(int currentStageNumber) { this.currentStageNumber = currentStageNumber; }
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
    public UserDto getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(UserDto updatedBy) { this.updatedBy = updatedBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public List<StageHistoryDto> getHistories() { return histories; }
    public void setHistories(List<StageHistoryDto> histories) { this.histories = histories; }
}
