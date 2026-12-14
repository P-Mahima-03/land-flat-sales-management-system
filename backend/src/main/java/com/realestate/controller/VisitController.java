package com.realestate.controller;

import com.realestate.dto.ApiResponse;
import com.realestate.dto.VisitRequestDto;
import com.realestate.dto.VisitResponseDto;
import com.realestate.dto.VisitStatusUpdateDto;
import com.realestate.entity.User;
import com.realestate.exception.UnauthorizedException;
import com.realestate.service.AuthService;
import com.realestate.service.VisitService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/visits")
public class VisitController {

    private final VisitService visitService;
    private final AuthService authService;

    public VisitController(VisitService visitService, AuthService authService) {
        this.visitService = visitService;
        this.authService = authService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<VisitResponseDto>> scheduleVisit(@Valid @RequestBody VisitRequestDto dto) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        VisitResponseDto visit = visitService.createVisitRequest(dto, user);
        return ResponseEntity.ok(ApiResponse.success("Property visit scheduled successfully", visit));
    }

    @GetMapping("/my-visits")
    public ResponseEntity<ApiResponse<Page<VisitResponseDto>>> getMyVisits(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        Page<VisitResponseDto> visits = visitService.getCustomerVisits(
                user, PageRequest.of(page, size, Sort.by("preferredDate").descending()));
        return ResponseEntity.ok(ApiResponse.success("Visits retrieved", visits));
    }

    @GetMapping("/owner-visits")
    @PreAuthorize("hasAnyAuthority('ROLE_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Page<VisitResponseDto>>> getOwnerVisits(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        Page<VisitResponseDto> visits = visitService.getOwnerVisits(
                user, PageRequest.of(page, size, Sort.by("preferredDate").descending()));
        return ResponseEntity.ok(ApiResponse.success("Owner visits retrieved", visits));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VisitResponseDto>> getVisitById(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        VisitResponseDto visit = visitService.getVisitById(id, user);
        return ResponseEntity.ok(ApiResponse.success("Visit retrieved", visit));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<VisitResponseDto>> updateVisitStatus(
            @PathVariable Long id,
            @Valid @RequestBody VisitStatusUpdateDto dto
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        VisitResponseDto updated = visitService.updateVisitStatus(id, dto, user);
        return ResponseEntity.ok(ApiResponse.success("Visit status updated", updated));
    }
}
