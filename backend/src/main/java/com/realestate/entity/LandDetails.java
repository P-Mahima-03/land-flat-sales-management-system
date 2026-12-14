package com.realestate.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.realestate.enums.AreaUnit;
import com.realestate.enums.LandType;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "land_details")
public class LandDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "property_id", nullable = false, unique = true)
    @JsonIgnore
    private Property property;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal landArea;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AreaUnit areaUnit;

    @Column(precision = 12, scale = 2)
    private BigDecimal pricePerUnit;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private LandType landType;

    @Column(length = 50)
    private String roadAccessWidth;

    @Column(length = 50)
    private String roadAccessType;

    @Column(length = 30)
    private String facingDirection;

    @Column(length = 100)
    private String surveyNumber;

    private boolean boundaryWall = false;

    private boolean gatedCommunity = false;

    @Column(length = 255)
    private String approvalsInfo;

    public LandDetails() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Property getProperty() { return property; }
    public void setProperty(Property property) { this.property = property; }

    public BigDecimal getLandArea() { return landArea; }
    public void setLandArea(BigDecimal landArea) { this.landArea = landArea; }

    public AreaUnit getAreaUnit() { return areaUnit; }
    public void setAreaUnit(AreaUnit areaUnit) { this.areaUnit = areaUnit; }

    public BigDecimal getPricePerUnit() { return pricePerUnit; }
    public void setPricePerUnit(BigDecimal pricePerUnit) { this.pricePerUnit = pricePerUnit; }

    public LandType getLandType() { return landType; }
    public void setLandType(LandType landType) { this.landType = landType; }

    public String getRoadAccessWidth() { return roadAccessWidth; }
    public void setRoadAccessWidth(String roadAccessWidth) { this.roadAccessWidth = roadAccessWidth; }

    public String getRoadAccessType() { return roadAccessType; }
    public void setRoadAccessType(String roadAccessType) { this.roadAccessType = roadAccessType; }

    public String getFacingDirection() { return facingDirection; }
    public void setFacingDirection(String facingDirection) { this.facingDirection = facingDirection; }

    public String getSurveyNumber() { return surveyNumber; }
    public void setSurveyNumber(String surveyNumber) { this.surveyNumber = surveyNumber; }

    public boolean isBoundaryWall() { return boundaryWall; }
    public void setBoundaryWall(boolean boundaryWall) { this.boundaryWall = boundaryWall; }

    public boolean isGatedCommunity() { return gatedCommunity; }
    public void setGatedCommunity(boolean gatedCommunity) { this.gatedCommunity = gatedCommunity; }

    public String getApprovalsInfo() { return approvalsInfo; }
    public void setApprovalsInfo(String approvalsInfo) { this.approvalsInfo = approvalsInfo; }
}
