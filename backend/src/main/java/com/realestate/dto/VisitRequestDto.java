package com.realestate.dto;

import com.realestate.enums.VisitType;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

public class VisitRequestDto {

    @NotNull(message = "Property ID is required")
    private Long propertyId;

    @NotNull(message = "Visit type (ONLINE or OFFLINE) is required")
    private VisitType visitType;

    @NotNull(message = "Preferred visit date is required")
    @FutureOrPresent
    private LocalDate preferredDate;

    @NotBlank(message = "Preferred time slot is required")
    @Size(max = 50)
    private String preferredTimeSlot;

    @Size(max = 500)
    private String customerNotes;

    public VisitRequestDto() {}

    public Long getPropertyId() { return propertyId; }
    public void setPropertyId(Long propertyId) { this.propertyId = propertyId; }

    public VisitType getVisitType() { return visitType; }
    public void setVisitType(VisitType visitType) { this.visitType = visitType; }

    public LocalDate getPreferredDate() { return preferredDate; }
    public void setPreferredDate(LocalDate preferredDate) { this.preferredDate = preferredDate; }

    public String getPreferredTimeSlot() { return preferredTimeSlot; }
    public void setPreferredTimeSlot(String preferredTimeSlot) { this.preferredTimeSlot = preferredTimeSlot; }

    public String getCustomerNotes() { return customerNotes; }
    public void setCustomerNotes(String customerNotes) { this.customerNotes = customerNotes; }
}
