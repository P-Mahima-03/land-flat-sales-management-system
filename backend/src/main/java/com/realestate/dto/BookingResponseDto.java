package com.realestate.dto;

import com.realestate.entity.Booking;
import com.realestate.enums.BookingStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class BookingResponseDto {

    private Long id;
    private String bookingReference;
    private Long propertyId;
    private String propertyTitle;
    private String propertyType;
    private String propertyLocation;
    private String propertyAddress;
    private BigDecimal propertyPrice;
    private String primaryImageUrl;
    private UserDto customer;
    private UserDto owner;
    private BigDecimal offerPrice;
    private BigDecimal tokenAmount;
    private String customerNote;
    private String ownerNote;
    private BookingStatus status;
    private String cancellationReason;
    private Long registrationTrackingId;
    private String registrationStage;
    private LocalDateTime bookingDate;
    private LocalDateTime acceptedDate;
    private LocalDateTime completedDate;
    private LocalDateTime createdAt;

    public BookingResponseDto() {}

    public static BookingResponseDto fromEntity(Booking b) {
        if (b == null) return null;
        BookingResponseDto dto = new BookingResponseDto();
        dto.setId(b.getId());
        dto.setBookingReference(b.getBookingReference());
        if (b.getProperty() != null) {
            dto.setPropertyId(b.getProperty().getId());
            dto.setPropertyTitle(b.getProperty().getTitle());
            dto.setPropertyType(b.getProperty().getPropertyType().name());
            dto.setPropertyLocation(b.getProperty().getLocation());
            dto.setPropertyAddress(b.getProperty().getAddress());
            dto.setPropertyPrice(b.getProperty().getPrice());
            if (b.getProperty().getImages() != null && !b.getProperty().getImages().isEmpty()) {
                dto.setPrimaryImageUrl(b.getProperty().getImages().get(0).getImageUrl());
            }
        }
        dto.setCustomer(UserDto.fromEntity(b.getCustomer()));
        dto.setOwner(UserDto.fromEntity(b.getOwner()));
        dto.setOfferPrice(b.getOfferPrice());
        dto.setTokenAmount(b.getTokenAmount());
        dto.setCustomerNote(b.getCustomerNote());
        dto.setOwnerNote(b.getOwnerNote());
        dto.setStatus(b.getStatus());
        dto.setCancellationReason(b.getCancellationReason());
        if (b.getRegistrationTracking() != null) {
            dto.setRegistrationTrackingId(b.getRegistrationTracking().getId());
            dto.setRegistrationStage(b.getRegistrationTracking().getCurrentStage().name());
        }
        dto.setBookingDate(b.getBookingDate());
        dto.setAcceptedDate(b.getAcceptedDate());
        dto.setCompletedDate(b.getCompletedDate());
        dto.setCreatedAt(b.getCreatedAt());
        return dto;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }
    public Long getPropertyId() { return propertyId; }
    public void setPropertyId(Long propertyId) { this.propertyId = propertyId; }
    public String getPropertyTitle() { return propertyTitle; }
    public void setPropertyTitle(String propertyTitle) { this.propertyTitle = propertyTitle; }
    public String getPropertyType() { return propertyType; }
    public void setPropertyType(String propertyType) { this.propertyType = propertyType; }
    public String getPropertyLocation() { return propertyLocation; }
    public void setPropertyLocation(String propertyLocation) { this.propertyLocation = propertyLocation; }
    public String getPropertyAddress() { return propertyAddress; }
    public void setPropertyAddress(String propertyAddress) { this.propertyAddress = propertyAddress; }
    public BigDecimal getPropertyPrice() { return propertyPrice; }
    public void setPropertyPrice(BigDecimal propertyPrice) { this.propertyPrice = propertyPrice; }
    public String getPrimaryImageUrl() { return primaryImageUrl; }
    public void setPrimaryImageUrl(String primaryImageUrl) { this.primaryImageUrl = primaryImageUrl; }
    public UserDto getCustomer() { return customer; }
    public void setCustomer(UserDto customer) { this.customer = customer; }
    public UserDto getOwner() { return owner; }
    public void setOwner(UserDto owner) { this.owner = owner; }
    public BigDecimal getOfferPrice() { return offerPrice; }
    public void setOfferPrice(BigDecimal offerPrice) { this.offerPrice = offerPrice; }
    public BigDecimal getTokenAmount() { return tokenAmount; }
    public void setTokenAmount(BigDecimal tokenAmount) { this.tokenAmount = tokenAmount; }
    public String getCustomerNote() { return customerNote; }
    public void setCustomerNote(String customerNote) { this.customerNote = customerNote; }
    public String getOwnerNote() { return ownerNote; }
    public void setOwnerNote(String ownerNote) { this.ownerNote = ownerNote; }
    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }
    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }
    public Long getRegistrationTrackingId() { return registrationTrackingId; }
    public void setRegistrationTrackingId(Long registrationTrackingId) { this.registrationTrackingId = registrationTrackingId; }
    public String getRegistrationStage() { return registrationStage; }
    public void setRegistrationStage(String registrationStage) { this.registrationStage = registrationStage; }
    public LocalDateTime getBookingDate() { return bookingDate; }
    public void setBookingDate(LocalDateTime bookingDate) { this.bookingDate = bookingDate; }
    public LocalDateTime getAcceptedDate() { return acceptedDate; }
    public void setAcceptedDate(LocalDateTime acceptedDate) { this.acceptedDate = acceptedDate; }
    public LocalDateTime getCompletedDate() { return completedDate; }
    public void setCompletedDate(LocalDateTime completedDate) { this.completedDate = completedDate; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
