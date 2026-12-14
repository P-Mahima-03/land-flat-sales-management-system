package com.realestate.dto;

import com.realestate.enums.AreaUnit;
import com.realestate.enums.LandType;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class LandDetailsDto {
    @NotNull(message = "Land area is required")
    private BigDecimal landArea;

    @NotNull(message = "Area unit is required")
    private AreaUnit areaUnit;

    private BigDecimal pricePerUnit;

    @NotNull(message = "Land type is required")
    private LandType landType;

    private String roadAccessWidth;
    private String roadAccessType;
    private String facingDirection;
    private String surveyNumber;
    private boolean boundaryWall;
    private boolean gatedCommunity;
    private String approvalsInfo;

    public LandDetailsDto() {}

    // Getters and Setters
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
