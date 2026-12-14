package com.realestate.dto;

import com.realestate.entity.PropertyVisit;
import com.realestate.enums.VisitStatus;
import com.realestate.enums.VisitType;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class VisitResponseDto {

    private Long id;
    private Long propertyId;
    private String propertyTitle;
    private String propertyType;
    private String propertyLocation;
    private String primaryImageUrl;
    private UserDto customer;
    private UserDto owner;
    private VisitType visitType;
    private LocalDate preferredDate;
    private String preferredTimeSlot;
    private VisitStatus status;
    private String meetingLink;
    private String locationInstructions;
    private String customerNotes;
    private String ownerNotes;
    private LocalDateTime scheduledDateTime;
    private LocalDateTime createdAt;

    public VisitResponseDto() {}

    public static VisitResponseDto fromEntity(PropertyVisit v) {
        if (v == null) return null;
        VisitResponseDto dto = new VisitResponseDto();
        dto.setId(v.getId());
        if (v.getProperty() != null) {
            dto.setPropertyId(v.getProperty().getId());
            dto.setPropertyTitle(v.getProperty().getTitle());
            dto.setPropertyType(v.getProperty().getPropertyType().name());
            dto.setPropertyLocation(v.getProperty().getLocation());
            if (v.getProperty().getImages() != null && !v.getProperty().getImages().isEmpty()) {
                dto.setPrimaryImageUrl(v.getProperty().getImages().get(0).getImageUrl());
            }
        }
        dto.setCustomer(UserDto.fromEntity(v.getCustomer()));
        dto.setOwner(UserDto.fromEntity(v.getOwner()));
        dto.setVisitType(v.getVisitType());
        dto.setPreferredDate(v.getPreferredDate());
        dto.setPreferredTimeSlot(v.getPreferredTimeSlot());
        dto.setStatus(v.getStatus());
        dto.setMeetingLink(v.getMeetingLink());
        dto.setLocationInstructions(v.getLocationInstructions());
        dto.setCustomerNotes(v.getCustomerNotes());
        dto.setOwnerNotes(v.getOwnerNotes());
        dto.setScheduledDateTime(v.getScheduledDateTime());
        dto.setCreatedAt(v.getCreatedAt());
        return dto;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getPropertyId() { return propertyId; }
    public void setPropertyId(Long propertyId) { this.propertyId = propertyId; }
    public String getPropertyTitle() { return propertyTitle; }
    public void setPropertyTitle(String propertyTitle) { this.propertyTitle = propertyTitle; }
    public String getPropertyType() { return propertyType; }
    public void setPropertyType(String propertyType) { this.propertyType = propertyType; }
    public String getPropertyLocation() { return propertyLocation; }
    public void setPropertyLocation(String propertyLocation) { this.propertyLocation = propertyLocation; }
    public String getPrimaryImageUrl() { return primaryImageUrl; }
    public void setPrimaryImageUrl(String primaryImageUrl) { this.primaryImageUrl = primaryImageUrl; }
    public UserDto getCustomer() { return customer; }
    public void setCustomer(UserDto customer) { this.customer = customer; }
    public UserDto getOwner() { return owner; }
    public void setOwner(UserDto owner) { this.owner = owner; }
    public VisitType getVisitType() { return visitType; }
    public void setVisitType(VisitType visitType) { this.visitType = visitType; }
    public LocalDate getPreferredDate() { return preferredDate; }
    public void setPreferredDate(LocalDate preferredDate) { this.preferredDate = preferredDate; }
    public String getPreferredTimeSlot() { return preferredTimeSlot; }
    public void setPreferredTimeSlot(String preferredTimeSlot) { this.preferredTimeSlot = preferredTimeSlot; }
    public VisitStatus getStatus() { return status; }
    public void setStatus(VisitStatus status) { this.status = status; }
    public String getMeetingLink() { return meetingLink; }
    public void setMeetingLink(String meetingLink) { this.meetingLink = meetingLink; }
    public String getLocationInstructions() { return locationInstructions; }
    public void setLocationInstructions(String locationInstructions) { this.locationInstructions = locationInstructions; }
    public String getCustomerNotes() { return customerNotes; }
    public void setCustomerNotes(String customerNotes) { this.customerNotes = customerNotes; }
    public String getOwnerNotes() { return ownerNotes; }
    public void setOwnerNotes(String ownerNotes) { this.ownerNotes = ownerNotes; }
    public LocalDateTime getScheduledDateTime() { return scheduledDateTime; }
    public void setScheduledDateTime(LocalDateTime scheduledDateTime) { this.scheduledDateTime = scheduledDateTime; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
