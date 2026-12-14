package com.realestate.service;

import com.realestate.dto.*;
import com.realestate.entity.*;
import com.realestate.enums.*;
import com.realestate.exception.BadRequestException;
import com.realestate.exception.ResourceNotFoundException;
import com.realestate.exception.UnauthorizedException;
import com.realestate.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final PropertyImageRepository propertyImageRepository;
    private final PropertyDocumentRepository propertyDocumentRepository;
    private final FavouriteRepository favouriteRepository;
    private final FileStorageService fileStorageService;
    private final NotificationService notificationService;
    private final UserService userService;

    public PropertyService(PropertyRepository propertyRepository,
                           PropertyImageRepository propertyImageRepository,
                           PropertyDocumentRepository propertyDocumentRepository,
                           FavouriteRepository favouriteRepository,
                           FileStorageService fileStorageService,
                           NotificationService notificationService,
                           UserService userService) {
        this.propertyRepository = propertyRepository;
        this.propertyImageRepository = propertyImageRepository;
        this.propertyDocumentRepository = propertyDocumentRepository;
        this.favouriteRepository = favouriteRepository;
        this.fileStorageService = fileStorageService;
        this.notificationService = notificationService;
        this.userService = userService;
    }

    @Transactional
    public PropertyResponseDto createProperty(PropertyRequestDto dto, User owner) {
        Property property = new Property();
        property.setTitle(dto.getTitle());
        property.setDescription(dto.getDescription());
        property.setPropertyType(dto.getPropertyType());
        property.setPrice(dto.getPrice());
        property.setLocation(dto.getLocation());
        property.setAddress(dto.getAddress());
        property.setCity(dto.getCity());
        property.setDistrict(dto.getDistrict());
        property.setState(dto.getState());
        property.setPinCode(dto.getPinCode());
        property.setFeatured(dto.isFeatured());
        property.setOwner(owner);
        property.setStatus(PropertyStatus.AVAILABLE);

        // Admins can auto-approve their own or newly posted properties, owners start PENDING
        if (owner.getRole() == Role.ROLE_ADMIN) {
            property.setApprovalStatus(ApprovalStatus.APPROVED);
            property.setApprovedBy(owner);
        } else {
            property.setApprovalStatus(ApprovalStatus.PENDING);
        }

        // Handle Land Details
        if (dto.getPropertyType() == PropertyType.LAND) {
            if (dto.getLandDetails() == null) {
                throw new BadRequestException("Land details are required for Land properties");
            }
            LandDetails land = new LandDetails();
            land.setLandArea(dto.getLandDetails().getLandArea());
            land.setAreaUnit(dto.getLandDetails().getAreaUnit());
            land.setPricePerUnit(dto.getLandDetails().getPricePerUnit());
            land.setLandType(dto.getLandDetails().getLandType());
            land.setRoadAccessWidth(dto.getLandDetails().getRoadAccessWidth());
            land.setRoadAccessType(dto.getLandDetails().getRoadAccessType());
            land.setFacingDirection(dto.getLandDetails().getFacingDirection());
            land.setSurveyNumber(dto.getLandDetails().getSurveyNumber());
            land.setBoundaryWall(dto.getLandDetails().isBoundaryWall());
            land.setGatedCommunity(dto.getLandDetails().isGatedCommunity());
            land.setApprovalsInfo(dto.getLandDetails().getApprovalsInfo());
            property.setLandDetails(land);
        } else if (dto.getPropertyType() == PropertyType.FLAT) {
            // Handle Flat Details
            if (dto.getFlatDetails() == null) {
                throw new BadRequestException("Flat details are required for Flat properties");
            }
            FlatDetails flat = new FlatDetails();
            flat.setApartmentName(dto.getFlatDetails().getApartmentName());
            flat.setBhk(dto.getFlatDetails().getBhk());
            flat.setBathrooms(dto.getFlatDetails().getBathrooms());
            flat.setTotalAreaSqFt(dto.getFlatDetails().getTotalAreaSqFt());
            flat.setCarpetAreaSqFt(dto.getFlatDetails().getCarpetAreaSqFt());
            flat.setFloorNumber(dto.getFlatDetails().getFloorNumber());
            flat.setTotalFloors(dto.getFlatDetails().getTotalFloors());
            flat.setFurnishingStatus(dto.getFlatDetails().getFurnishingStatus());
            flat.setParking(dto.getFlatDetails().getParking());
            flat.setFacingDirection(dto.getFlatDetails().getFacingDirection());
            flat.setBalconyCount(dto.getFlatDetails().getBalconyCount());
            flat.setAgeOfProperty(dto.getFlatDetails().getAgeOfProperty());
            flat.setMaintenanceChargesMonthly(dto.getFlatDetails().getMaintenanceChargesMonthly());
            flat.setAmenities(dto.getFlatDetails().getAmenities());
            property.setFlatDetails(flat);
        }

        // Add any image URLs passed in initial request
        if (dto.getImageUrls() != null && !dto.getImageUrls().isEmpty()) {
            boolean first = true;
            for (String url : dto.getImageUrls()) {
                PropertyImage img = new PropertyImage(url, first);
                property.addImage(img);
                first = false;
            }
        }

        Property saved = propertyRepository.save(property);

        // Notify Admins
        notificationService.notifyAdmins(
                "New Property Listing Submitted",
                "New property submitted by " + owner.getFullName() + ": " + saved.getTitle() + " (" + saved.getPropertyType() + ")",
                NotificationType.APPROVAL,
                saved.getId(),
                "PROPERTY"
        );

        userService.logActivity(owner, "CREATE_PROPERTY", "Created " + saved.getPropertyType() + " listing: " + saved.getTitle(), null);

        return PropertyResponseDto.fromEntity(saved);
    }

    @Transactional
    public PropertyResponseDto updateProperty(Long propertyId, PropertyRequestDto dto, User user) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + propertyId));

        if (!property.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("You are not authorized to update this property");
        }

        property.setTitle(dto.getTitle());
        property.setDescription(dto.getDescription());
        property.setPrice(dto.getPrice());
        property.setLocation(dto.getLocation());
        property.setAddress(dto.getAddress());
        property.setCity(dto.getCity());
        property.setDistrict(dto.getDistrict());
        property.setState(dto.getState());
        property.setPinCode(dto.getPinCode());
        property.setFeatured(dto.isFeatured());

        if (property.getPropertyType() == PropertyType.LAND && dto.getLandDetails() != null) {
            LandDetails land = property.getLandDetails();
            if (land == null) land = new LandDetails();
            land.setLandArea(dto.getLandDetails().getLandArea());
            land.setAreaUnit(dto.getLandDetails().getAreaUnit());
            land.setPricePerUnit(dto.getLandDetails().getPricePerUnit());
            land.setLandType(dto.getLandDetails().getLandType());
            land.setRoadAccessWidth(dto.getLandDetails().getRoadAccessWidth());
            land.setRoadAccessType(dto.getLandDetails().getRoadAccessType());
            land.setFacingDirection(dto.getLandDetails().getFacingDirection());
            land.setSurveyNumber(dto.getLandDetails().getSurveyNumber());
            land.setBoundaryWall(dto.getLandDetails().isBoundaryWall());
            land.setGatedCommunity(dto.getLandDetails().isGatedCommunity());
            land.setApprovalsInfo(dto.getLandDetails().getApprovalsInfo());
            property.setLandDetails(land);
        } else if (property.getPropertyType() == PropertyType.FLAT && dto.getFlatDetails() != null) {
            FlatDetails flat = property.getFlatDetails();
            if (flat == null) flat = new FlatDetails();
            flat.setApartmentName(dto.getFlatDetails().getApartmentName());
            flat.setBhk(dto.getFlatDetails().getBhk());
            flat.setBathrooms(dto.getFlatDetails().getBathrooms());
            flat.setTotalAreaSqFt(dto.getFlatDetails().getTotalAreaSqFt());
            flat.setCarpetAreaSqFt(dto.getFlatDetails().getCarpetAreaSqFt());
            flat.setFloorNumber(dto.getFlatDetails().getFloorNumber());
            flat.setTotalFloors(dto.getFlatDetails().getTotalFloors());
            flat.setFurnishingStatus(dto.getFlatDetails().getFurnishingStatus());
            flat.setParking(dto.getFlatDetails().getParking());
            flat.setFacingDirection(dto.getFlatDetails().getFacingDirection());
            flat.setBalconyCount(dto.getFlatDetails().getBalconyCount());
            flat.setAgeOfProperty(dto.getFlatDetails().getAgeOfProperty());
            flat.setMaintenanceChargesMonthly(dto.getFlatDetails().getMaintenanceChargesMonthly());
            flat.setAmenities(dto.getFlatDetails().getAmenities());
            property.setFlatDetails(flat);
        }

        Property saved = propertyRepository.save(property);
        userService.logActivity(user, "UPDATE_PROPERTY", "Updated property " + saved.getId(), null);

        return PropertyResponseDto.fromEntity(saved);
    }

    @Transactional
    public void deleteProperty(Long propertyId, User user) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + propertyId));

        if (!property.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("You are not authorized to delete this property");
        }

        if (property.getStatus() == PropertyStatus.BOOKED || property.getStatus() == PropertyStatus.UNDER_OFFER) {
            throw new BadRequestException("Cannot delete property while an active booking/deal is ongoing");
        }

        propertyRepository.delete(property);
        userService.logActivity(user, "DELETE_PROPERTY", "Deleted property ID " + propertyId, null);
    }

    @Transactional
    public PropertyResponseDto approveProperty(Long propertyId, User admin) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + propertyId));

        property.setApprovalStatus(ApprovalStatus.APPROVED);
        property.setApprovedBy(admin);
        property.setRejectionReason(null);

        Property saved = propertyRepository.save(property);

        notificationService.createNotification(
                property.getOwner(),
                "Property Listing Approved!",
                "Your property '" + property.getTitle() + "' has been approved by admin and is now live for buyers.",
                NotificationType.APPROVAL,
                property.getId(),
                "PROPERTY"
        );

        userService.logActivity(admin, "APPROVE_PROPERTY", "Approved property ID " + propertyId, null);

        return PropertyResponseDto.fromEntity(saved);
    }

    @Transactional
    public PropertyResponseDto rejectProperty(Long propertyId, String reason, User admin) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + propertyId));

        property.setApprovalStatus(ApprovalStatus.REJECTED);
        property.setApprovedBy(admin);
        property.setRejectionReason(reason);

        Property saved = propertyRepository.save(property);

        notificationService.createNotification(
                property.getOwner(),
                "Property Listing Rejected",
                "Your property listing '" + property.getTitle() + "' was not approved. Reason: " + (reason != null ? reason : "Requirements not met"),
                NotificationType.APPROVAL,
                property.getId(),
                "PROPERTY"
        );

        userService.logActivity(admin, "REJECT_PROPERTY", "Rejected property ID " + propertyId + " with reason: " + reason, null);

        return PropertyResponseDto.fromEntity(saved);
    }

    @Transactional
    public PropertyResponseDto verifyDocument(Long docId, boolean verified, String remarks, User admin) {
        PropertyDocument doc = propertyDocumentRepository.findById(docId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found with ID: " + docId));

        doc.setVerified(verified);
        doc.setVerifiedBy(admin);
        doc.setVerificationDate(LocalDateTime.now());
        doc.setRemarks(remarks);

        propertyDocumentRepository.save(doc);

        notificationService.createNotification(
                doc.getProperty().getOwner(),
                "Document Verification Update",
                "Document '" + doc.getDocumentName() + "' verification status: " + (verified ? "VERIFIED" : "UNVERIFIED") + (remarks != null ? " (" + remarks + ")" : ""),
                NotificationType.APPROVAL,
                doc.getProperty().getId(),
                "PROPERTY"
        );

        return PropertyResponseDto.fromEntity(doc.getProperty());
    }

    @Transactional
    public PropertyResponseDto uploadImages(Long propertyId, List<MultipartFile> files, User user) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));

        if (!property.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("You cannot upload images for this property");
        }

        boolean hasExisting = property.getImages() != null && !property.getImages().isEmpty();

        for (int i = 0; i < files.size(); i++) {
            MultipartFile file = files.get(i);
            String url = fileStorageService.storeFile(file, "properties");
            PropertyImage image = new PropertyImage(url, !hasExisting && i == 0);
            property.addImage(image);
        }

        Property saved = propertyRepository.save(property);
        return PropertyResponseDto.fromEntity(saved);
    }

    @Transactional
    public PropertyResponseDto uploadDocument(Long propertyId, MultipartFile file, String documentName, DocumentType documentType, User user) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));

        if (!property.getOwner().getId().equals(user.getId()) && user.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("You cannot upload documents for this property");
        }

        String url = fileStorageService.storeFile(file, "documents");
        PropertyDocument doc = new PropertyDocument(documentName, documentType, url);
        doc.setFileSizeBytes(file.getSize());
        property.addDocument(doc);

        Property saved = propertyRepository.save(property);
        return PropertyResponseDto.fromEntity(saved);
    }

    @Transactional
    public PropertyResponseDto getPropertyById(Long id, User currentUser) {
        Property property = propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + id));

        // Increment views
        property.setViewsCount(property.getViewsCount() + 1);
        propertyRepository.save(property);

        PropertyResponseDto dto = PropertyResponseDto.fromEntity(property);
        if (currentUser != null) {
            dto.setFavourite(favouriteRepository.existsByUserAndProperty(currentUser, property));
        }

        return dto;
    }

    @Transactional(readOnly = true)
    public Page<PropertyResponseDto> searchProperties(PropertyType type, String location,
                                                      BigDecimal minPrice, BigDecimal maxPrice,
                                                      Pageable pageable, User currentUser) {
        return searchProperties(type, location, null, null, null, null, minPrice, maxPrice, null, null, null, pageable, currentUser);
    }

    @Transactional(readOnly = true)
    public Page<PropertyResponseDto> searchProperties(
            PropertyType type, String location, String state, String city, String district, String pinCode,
            BigDecimal minPrice, BigDecimal maxPrice, BigDecimal minArea, BigDecimal maxArea, Integer bhk,
            Pageable pageable, User currentUser
    ) {
        org.springframework.data.jpa.domain.Specification<Property> spec = PropertySpecification.filter(
                type, location, state, city, district, pinCode,
                minPrice, maxPrice, minArea, maxArea, bhk,
                PropertyStatus.AVAILABLE, ApprovalStatus.APPROVED
        );
        Page<Property> page = propertyRepository.findAll(spec, pageable);
        return page.map(p -> {
            PropertyResponseDto dto = PropertyResponseDto.fromEntity(p);
            if (currentUser != null) {
                dto.setFavourite(favouriteRepository.existsByUserAndProperty(currentUser, p));
            }
            return dto;
        });
    }

    @Transactional(readOnly = true)
    public Page<PropertyResponseDto> getOwnerProperties(User owner, Pageable pageable) {
        return propertyRepository.findByOwner(owner, pageable).map(PropertyResponseDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<PropertyResponseDto> getAllPropertiesAdmin(Pageable pageable) {
        return propertyRepository.findAll(pageable).map(PropertyResponseDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<PropertyResponseDto> getPendingPropertiesAdmin(Pageable pageable) {
        return propertyRepository.findByApprovalStatus(ApprovalStatus.PENDING, pageable)
                .map(PropertyResponseDto::fromEntity);
    }

    @Transactional
    public boolean toggleFavourite(Long propertyId, User user) {
        Property property = propertyRepository.findById(propertyId)
                .orElseThrow(() -> new ResourceNotFoundException("Property not found"));

        if (favouriteRepository.existsByUserAndProperty(user, property)) {
            favouriteRepository.deleteByUserAndProperty(user, property);
            return false;
        } else {
            favouriteRepository.save(new Favourite(user, property));
            return true;
        }
    }

    @Transactional(readOnly = true)
    public Page<PropertyResponseDto> getCustomerFavourites(User user, Pageable pageable) {
        return favouriteRepository.findByUser(user, pageable)
                .map(fav -> {
                    PropertyResponseDto dto = PropertyResponseDto.fromEntity(fav.getProperty());
                    dto.setFavourite(true);
                    return dto;
                });
    }
}
