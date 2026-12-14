package com.realestate.dto;

import com.realestate.enums.RegistrationStage;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class RegistrationStageUpdateDto {

    @NotNull(message = "Stage is required")
    private RegistrationStage stage;

    private String remarks;
    private LocalDate appointmentDate;
    private String subRegistrarOffice;
    private String registrationNumber;
    private String notes;

    public RegistrationStageUpdateDto() {}

    public RegistrationStage getStage() { return stage; }
    public void setStage(RegistrationStage stage) { this.stage = stage; }

    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }

    public LocalDate getAppointmentDate() { return appointmentDate; }
    public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }

    public String getSubRegistrarOffice() { return subRegistrarOffice; }
    public void setSubRegistrarOffice(String subRegistrarOffice) { this.subRegistrarOffice = subRegistrarOffice; }

    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
