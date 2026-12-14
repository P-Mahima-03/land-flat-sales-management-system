package com.realestate.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.realestate.enums.FurnishingStatus;
import com.realestate.enums.ParkingType;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "flat_details")
public class FlatDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false, unique = true)
    @JsonIgnore
    private Property property;

    @Column(nullable = false, length = 150)
    private String apartmentName;

    @Column(nullable = false)
    private Integer bhk;

    @Column(nullable = false)
    private Integer bathrooms;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAreaSqFt;

    @Column(precision = 10, scale = 2)
    private BigDecimal carpetAreaSqFt;

    @Column(nullable = false)
    private Integer floorNumber;

    @Column(nullable = false)
    private Integer totalFloors;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private FurnishingStatus furnishingStatus;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ParkingType parking;

    @Column(length = 30)
    private String facingDirection;

    private Integer balconyCount = 1;

    private Integer ageOfProperty = 0; // years

    @Column(precision = 10, scale = 2)
    private BigDecimal maintenanceChargesMonthly;

    @Column(columnDefinition = "TEXT")
    private String amenities;

    public FlatDetails() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Property getProperty() { return property; }
    public void setProperty(Property property) { this.property = property; }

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
