package com.realestate.controller;

import com.realestate.dto.ApiResponse;
import com.realestate.dto.PropertyRequestDto;
import com.realestate.dto.PropertyResponseDto;
import com.realestate.entity.User;
import com.realestate.enums.DocumentType;
import com.realestate.enums.PropertyType;
import com.realestate.enums.Role;
import com.realestate.exception.UnauthorizedException;
import com.realestate.service.AuthService;
import com.realestate.service.PropertyService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.realestate.util.SearchValidation;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/properties")
public class PropertyController {

    private final PropertyService propertyService;
    private final AuthService authService;

    public PropertyController(PropertyService propertyService, AuthService authService) {
        this.propertyService = propertyService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<Page<PropertyResponseDto>>> searchProperties(
            @RequestParam(required = false) PropertyType type,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String district,
            @RequestParam(required = false) String pinCode,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) BigDecimal minArea,
            @RequestParam(required = false) BigDecimal maxArea,
            @RequestParam(required = false) Integer bhk,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction
    ) {
        SearchValidation.pagination(page, size);
        SearchValidation.range("price", minPrice, maxPrice);
        SearchValidation.range("area", minArea, maxArea);
        SearchValidation.bedrooms(bhk, type);
        SearchValidation.text(location, 150);
        SearchValidation.text(state, 100);
        SearchValidation.text(city, 100);
        SearchValidation.text(district, 100);
        SearchValidation.text(pinCode, 12);
        Sort.Direction dir = "asc".equalsIgnoreCase(direction) ? Sort.Direction.ASC : Sort.Direction.DESC;
        String sortField = sortBy != null ? sortBy.trim() : "createdAt";

        if (sortField.equalsIgnoreCase("price_asc")) {
            sortField = "price";
            dir = Sort.Direction.ASC;
        } else if (sortField.equalsIgnoreCase("price_desc")) {
            sortField = "price";
            dir = Sort.Direction.DESC;
        } else if (sortField.equalsIgnoreCase("area_asc")) {
            sortField = "area";
            dir = Sort.Direction.ASC;
        } else if (sortField.equalsIgnoreCase("area_desc")) {
            sortField = "area";
            dir = Sort.Direction.DESC;
        } else if (sortField.equalsIgnoreCase("recent")) {
            sortField = "createdAt";
            dir = Sort.Direction.DESC;
        }

        Sort sort;
        if ("area".equalsIgnoreCase(sortField)) {
            if (type == PropertyType.LAND) {
                sort = Sort.by(dir, "landDetails.landArea");
            } else if (type == PropertyType.FLAT) {
                sort = Sort.by(dir, "flatDetails.totalAreaSqFt");
            } else {
                sort = Sort.by(dir, "createdAt");
            }
        } else if ("price".equalsIgnoreCase(sortField)) {
            sort = Sort.by(dir, "price");
        } else {
            sort = Sort.by(dir, "createdAt");
        }
        Pageable pageable = PageRequest.of(page, size, sort.and(Sort.by("id")));
        User currentUser = authService.getCurrentAuthenticatedUser();

        Page<PropertyResponseDto> results = propertyService.searchProperties(
                type, location, state, city, district, pinCode,
                minPrice, maxPrice, minArea, maxArea, bhk,
                pageable, currentUser
        );
        return ResponseEntity.ok(ApiResponse.success("Properties retrieved", results));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> getPropertyById(@PathVariable Long id) {
        User currentUser = authService.getCurrentAuthenticatedUser();
        PropertyResponseDto property = propertyService.getPropertyById(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Property retrieved", property));
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> createProperty(@Valid @RequestBody PropertyRequestDto dto) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        PropertyResponseDto created = propertyService.createProperty(dto, user);
        return ResponseEntity.ok(ApiResponse.success("Property listing created successfully", created));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> updateProperty(@PathVariable Long id, @Valid @RequestBody PropertyRequestDto dto) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        PropertyResponseDto updated = propertyService.updateProperty(id, dto, user);
        return ResponseEntity.ok(ApiResponse.success("Property updated successfully", updated));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteProperty(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        propertyService.deleteProperty(id, user);
        return ResponseEntity.ok(ApiResponse.success("Property deleted successfully"));
    }

    @GetMapping("/my-listings")
    @PreAuthorize("hasAnyAuthority('ROLE_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Page<PropertyResponseDto>>> getMyListings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        Page<PropertyResponseDto> results = propertyService.getOwnerProperties(user, PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("Owner listings retrieved", results));
    }

    @PostMapping("/{id}/images")
    @PreAuthorize("hasAnyAuthority('ROLE_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> uploadImages(
            @PathVariable Long id,
            @RequestParam("files") List<MultipartFile> files
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        PropertyResponseDto updated = propertyService.uploadImages(id, files, user);
        return ResponseEntity.ok(ApiResponse.success("Images uploaded successfully", updated));
    }

    @PostMapping("/{id}/documents")
    @PreAuthorize("hasAnyAuthority('ROLE_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> uploadDocument(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file,
            @RequestParam("documentName") String documentName,
            @RequestParam("documentType") DocumentType documentType
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        PropertyResponseDto updated = propertyService.uploadDocument(id, file, documentName, documentType, user);
        return ResponseEntity.ok(ApiResponse.success("Document uploaded successfully", updated));
    }

    @PostMapping("/{id}/favourite")
    public ResponseEntity<ApiResponse<Boolean>> toggleFavourite(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        boolean isFav = propertyService.toggleFavourite(id, user);
        return ResponseEntity.ok(ApiResponse.success(isFav ? "Added to favourites" : "Removed from favourites", isFav));
    }

    @GetMapping("/my-favourites")
    public ResponseEntity<ApiResponse<Page<PropertyResponseDto>>> getMyFavourites(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        Page<PropertyResponseDto> favs = propertyService.getCustomerFavourites(user, PageRequest.of(page, size));
        return ResponseEntity.ok(ApiResponse.success("Favourites retrieved", favs));
    }
}
