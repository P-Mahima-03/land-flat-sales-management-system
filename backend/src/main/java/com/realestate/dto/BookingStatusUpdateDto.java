package com.realestate.dto;

import com.realestate.enums.BookingStatus;
import jakarta.validation.constraints.NotNull;

public class BookingStatusUpdateDto {

    @NotNull(message = "Booking status is required")
    private BookingStatus status;

    private String remarks;

    public BookingStatusUpdateDto() {}

    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
}
