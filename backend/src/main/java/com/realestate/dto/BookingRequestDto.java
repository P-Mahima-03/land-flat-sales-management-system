package com.realestate.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class BookingRequestDto {

    @NotNull(message = "Property ID is required")
    private Long propertyId;

    @Positive
    @Digits(integer = 12, fraction = 2)
    private BigDecimal offerPrice;
    @PositiveOrZero
    @Digits(integer = 12, fraction = 2)
    private BigDecimal tokenAmount;
    @Size(max = 500)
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
