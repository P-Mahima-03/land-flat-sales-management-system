package com.realestate.dto;

import com.realestate.enums.FurnishingStatus;
import com.realestate.enums.ParkingType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class FlatDetailsDto {
    @NotBlank(message = "Apartment name is required")
    private String apartmentName;

    @NotNull(message = "BHK is required")
    private Integer bhk;

    @NotNull(message = "Number of bathrooms is required")
    private Integer bathrooms;

    @NotNull(message = "Total area is required")
    private BigDecimal totalAreaSqFt;

    private BigDecimal carpetAreaSqFt;

    @NotNull(message = "Floor number is required")
    private Integer floorNumber;

    @NotNull(message = "Total floors is required")
    private Integer totalFloors;

    @NotNull(message = "Furnishing status is required")
    private FurnishingStatus furnishingStatus;

    @NotNull(message = "Parking type is required")
    private ParkingType parking;

    private String facingDirection;
    private Integer balconyCount = 1;
    private Integer ageOfProperty = 0;
    private BigDecimal maintenanceChargesMonthly;
    private String amenities;

    public FlatDetailsDto() {}

    // Getters and Setters
    public String getApartmentName() { return apartmentName; }
    public void setApartmentName(String apartmentName) { this.apartmentName = apartmentName; }

    public Integer getBhk() { return bhk; }
    public void setBhk(Integer bhk) { this.bhk = bhk; }

    public Integer getBathrooms() { return bathrooms; }
    public void setBathrooms(Integer bathrooms) { this.bathrooms = bathrooms; }

    public BigDecimal getTotalAreaSqFt() { return totalAreaSqFt; }
    public void setTotalAreaSqFt(BigDecimal totalAreaSqFt) { this.totalAreaSqFt = totalAreaSqFt; }

    public BigDecimal getCarpetAreaSqFt() { return carpetAreaSqFt; }
    public void setCarpetAreaSqFt(BigDecimal carpetAreaSqFt) { this.carpetAreaSqFt = carpetAreaSqFt; }

    public Integer getFloorNumber() { return floorNumber; }
    public void setFloorNumber(Integer floorNumber) { this.floorNumber = floorNumber; }

    public Integer getTotalFloors() { return totalFloors; }
    public void setTotalFloors(Integer totalFloors) { this.totalFloors = totalFloors; }

    public FurnishingStatus getFurnishingStatus() { return furnishingStatus; }
    public void setFurnishingStatus(FurnishingStatus furnishingStatus) { this.furnishingStatus = furnishingStatus; }

    public ParkingType getParking() { return parking; }
    public void setParking(ParkingType parking) { this.parking = parking; }

    public String getFacingDirection() { return facingDirection; }
    public void setFacingDirection(String facingDirection) { this.facingDirection = facingDirection; }

    public Integer getBalconyCount() { return balconyCount; }
    public void setBalconyCount(Integer balconyCount) { this.balconyCount = balconyCount; }

    public Integer getAgeOfProperty() { return ageOfProperty; }
    public void setAgeOfProperty(Integer ageOfProperty) { this.ageOfProperty = ageOfProperty; }

    public BigDecimal getMaintenanceChargesMonthly() { return maintenanceChargesMonthly; }
    public void setMaintenanceChargesMonthly(BigDecimal maintenanceChargesMonthly) { this.maintenanceChargesMonthly = maintenanceChargesMonthly; }

    public String getAmenities() { return amenities; }
    public void setAmenities(String amenities) { this.amenities = amenities; }
}
