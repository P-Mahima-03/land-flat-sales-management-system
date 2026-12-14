package com.realestate.enums;

public enum RegistrationStage {
    STAGE_1_BOOKING_CONFIRMED("Booking Confirmed", 1),
    STAGE_2_INITIAL_DOC_VERIFICATION("Initial Document Verification", 2),
    STAGE_3_BUYER_SELLER_VERIFICATION("Buyer & Seller Details Verification", 3),
    STAGE_4_DOCUMENT_COLLECTION("Required Document Collection", 4),
    STAGE_5_APPOINTMENT_SCHEDULED("Registration Appointment Scheduled", 5),
    STAGE_6_PROCESS_IN_PROGRESS("Registration Process in Progress", 6),
    STAGE_7_COMPLETED("Registration Completed", 7);

    private final String displayName;
    private final int stageNumber;

    RegistrationStage(String displayName, int stageNumber) {
        this.displayName = displayName;
        this.stageNumber = stageNumber;
    }

    public String getDisplayName() {
        return displayName;
    }

    public int getStageNumber() {
        return stageNumber;
    }
}
