package com.realestate.dto;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class BookingRequestDto {

    @NotNull(message = "Property ID is required")
    private Long propertyId;

    private BigDecimal offerPrice;
    private BigDecimal tokenAmount;
    private String customerNote;

    public BookingRequestDto() {}

    public Long getPropertyId() { return propertyId; }
    public void setPropertyId(Long propertyId) { this.propertyId = propertyId; }

    public BigDecimal getOfferPrice() { return offerPrice; }
    public void setOfferPrice(BigDecimal offerPrice) { this.offerPrice = offerPrice; }

    public BigDecimal getTokenAmount() { return tokenAmount; }
    public void setTokenAmount(BigDecimal tokenAmount) { this.tokenAmount = tokenAmount; }

    public String getCustomerNote() { return customerNote; }
    public void setCustomerNote(String customerNote) { this.customerNote = customerNote; }
}
