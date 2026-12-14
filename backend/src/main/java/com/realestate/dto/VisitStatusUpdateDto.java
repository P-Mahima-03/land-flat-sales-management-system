package com.realestate.dto;

import com.realestate.enums.VisitStatus;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public class VisitStatusUpdateDto {

    @NotNull(message = "Visit status is required")
    private VisitStatus status;

    private String meetingLink;
    private String locationInstructions;
    private String ownerNotes;
    private LocalDateTime scheduledDateTime;

    public VisitStatusUpdateDto() {}

    public VisitStatus getStatus() { return status; }
    public void setStatus(VisitStatus status) { this.status = status; }

    public String getMeetingLink() { return meetingLink; }
    public void setMeetingLink(String meetingLink) { this.meetingLink = meetingLink; }

    public String getLocationInstructions() { return locationInstructions; }
    public void setLocationInstructions(String locationInstructions) { this.locationInstructions = locationInstructions; }

    public String getOwnerNotes() { return ownerNotes; }
    public void setOwnerNotes(String ownerNotes) { this.ownerNotes = ownerNotes; }

    public LocalDateTime getScheduledDateTime() { return scheduledDateTime; }
    public void setScheduledDateTime(LocalDateTime scheduledDateTime) { this.scheduledDateTime = scheduledDateTime; }
}
