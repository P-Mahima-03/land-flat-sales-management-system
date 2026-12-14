package com.realestate.dto;

import com.realestate.entity.*;
import com.realestate.enums.ApprovalStatus;
import com.realestate.enums.PropertyStatus;
import com.realestate.enums.PropertyType;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

public class PropertyResponseDto {

    private Long id;
    private String title;
    private String description;
    private PropertyType propertyType;
    private BigDecimal price;
    private String location;
    private String address;
    private String city;
    private String district;
    private String state;
    private String pinCode;
    private PropertyStatus status;
    private ApprovalStatus approvalStatus;
    private String rejectionReason;
    private UserDto owner;
    private UserDto approvedBy;
    private LandDetails landDetails;
    private FlatDetails flatDetails;
    private List<ImageDto> images = new ArrayList<>();
    private List<DocumentDto> documents = new ArrayList<>();
    private boolean featured;
    private int viewsCount;
    private boolean isFavourite;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static class ImageDto {
        private Long id;
        private String imageUrl;
        private boolean isPrimary;
        private String caption;

        public ImageDto() {}
        public ImageDto(Long id, String imageUrl, boolean isPrimary, String caption) {
            this.id = id;
            this.imageUrl = imageUrl;
            this.isPrimary = isPrimary;
            this.caption = caption;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getImageUrl() { return imageUrl; }
        public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
        public boolean isPrimary() { return isPrimary; }
        public void setPrimary(boolean primary) { isPrimary = primary; }
        public String getCaption() { return caption; }
        public void setCaption(String caption) { this.caption = caption; }
    }

    public static class DocumentDto {
        private Long id;
        private String documentName;
        private String documentType;
        private String fileUrl;
        private boolean verified;
        private String remarks;

        public DocumentDto() {}
        public DocumentDto(Long id, String documentName, String documentType, String fileUrl, boolean verified, String remarks) {
            this.id = id;
            this.documentName = documentName;
            this.documentType = documentType;
            this.fileUrl = fileUrl;
            this.verified = verified;
            this.remarks = remarks;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getDocumentName() { return documentName; }
        public void setDocumentName(String documentName) { this.documentName = documentName; }
        public String getDocumentType() { return documentType; }
        public void setDocumentType(String documentType) { this.documentType = documentType; }
        public String getFileUrl() { return fileUrl; }
        public void setFileUrl(String fileUrl) { this.fileUrl = fileUrl; }
        public boolean isVerified() { return verified; }
        public void setVerified(boolean verified) { this.verified = verified; }
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
    }

    public PropertyResponseDto() {}

    public static PropertyResponseDto fromEntity(Property p) {
        if (p == null) return null;
        PropertyResponseDto dto = new PropertyResponseDto();
        dto.setId(p.getId());
        dto.setTitle(p.getTitle());
        dto.setDescription(p.getDescription());
        dto.setPropertyType(p.getPropertyType());
        dto.setPrice(p.getPrice());
        dto.setLocation(p.getLocation());
        dto.setAddress(p.getAddress());
        dto.setCity(p.getCity());
        dto.setDistrict(p.getDistrict());
        dto.setState(p.getState());
        dto.setPinCode(p.getPinCode());
        dto.setStatus(p.getStatus());
        dto.setApprovalStatus(p.getApprovalStatus());
        dto.setRejectionReason(p.getRejectionReason());
        dto.setOwner(UserDto.fromEntity(p.getOwner()));
        dto.setApprovedBy(UserDto.fromEntity(p.getApprovedBy()));
        dto.setLandDetails(p.getLandDetails());
        dto.setFlatDetails(p.getFlatDetails());
        dto.setFeatured(p.isFeatured());
        dto.setViewsCount(p.getViewsCount());
        dto.setCreatedAt(p.getCreatedAt());
        dto.setUpdatedAt(p.getUpdatedAt());

        if (p.getImages() != null) {
            dto.setImages(p.getImages().stream()
                .map(img -> new ImageDto(img.getId(), img.getImageUrl(), img.isPrimary(), img.getCaption()))
                .collect(Collectors.toList()));
        }

        if (p.getDocuments() != null) {
            dto.setDocuments(p.getDocuments().stream()
                .map(doc -> new DocumentDto(doc.getId(), doc.getDocumentName(), doc.getDocumentType().name(), doc.getFileUrl(), doc.isVerified(), doc.getRemarks()))
                .collect(Collectors.toList()));
        }

        return dto;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public PropertyType getPropertyType() { return propertyType; }
    public void setPropertyType(PropertyType propertyType) { this.propertyType = propertyType; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }
    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
    public String getPinCode() { return pinCode; }
    public void setPinCode(String pinCode) { this.pinCode = pinCode; }
    public PropertyStatus getStatus() { return status; }
    public void setStatus(PropertyStatus status) { this.status = status; }
    public ApprovalStatus getApprovalStatus() { return approvalStatus; }
    public void setApprovalStatus(ApprovalStatus approvalStatus) { this.approvalStatus = approvalStatus; }
    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }
    public UserDto getOwner() { return owner; }
    public void setOwner(UserDto owner) { this.owner = owner; }
    public UserDto getApprovedBy() { return approvedBy; }
    public void setApprovedBy(UserDto approvedBy) { this.approvedBy = approvedBy; }
    public LandDetails getLandDetails() { return landDetails; }
    public void setLandDetails(LandDetails landDetails) { this.landDetails = landDetails; }
    public FlatDetails getFlatDetails() { return flatDetails; }
    public void setFlatDetails(FlatDetails flatDetails) { this.flatDetails = flatDetails; }
    public List<ImageDto> getImages() { return images; }
    public void setImages(List<ImageDto> images) { this.images = images; }
    public List<DocumentDto> getDocuments() { return documents; }
    public void setDocuments(List<DocumentDto> documents) { this.documents = documents; }
    public boolean isFeatured() { return featured; }
    public void setFeatured(boolean featured) { this.featured = featured; }
    public int getViewsCount() { return viewsCount; }
    public void setViewsCount(int viewsCount) { this.viewsCount = viewsCount; }
    public boolean isFavourite() { return isFavourite; }
    public void setFavourite(boolean favourite) { isFavourite = favourite; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
