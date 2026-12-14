package com.realestate.controller;

import com.realestate.dto.*;
import com.realestate.entity.ActivityLog;
import com.realestate.entity.User;
import com.realestate.enums.Role;
import com.realestate.enums.UserStatus;
import com.realestate.exception.UnauthorizedException;
import com.realestate.service.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminController {

    private final DashboardService dashboardService;
    private final UserService userService;
    private final PropertyService propertyService;
    private final BookingService bookingService;
    private final VisitService visitService;
    private final AuthService authService;

    public AdminController(DashboardService dashboardService,
                           UserService userService,
                           PropertyService propertyService,
                           BookingService bookingService,
                           VisitService visitService,
                           AuthService authService) {
        this.dashboardService = dashboardService;
        this.userService = userService;
        this.propertyService = propertyService;
        this.bookingService = bookingService;
        this.visitService = visitService;
        this.authService = authService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardStatsDto>> getDashboardStats() {
        DashboardStatsDto stats = dashboardService.getAdminDashboardStats();
        return ResponseEntity.ok(ApiResponse.success("Admin dashboard statistics retrieved", stats));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<UserDto>>> getUsers(
            @RequestParam(required = false) Role role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<UserDto> users = (role != null)
                ? userService.getUsersByRole(role, PageRequest.of(page, size, Sort.by("createdAt").descending()))
                : userService.getAllUsers(PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("Users retrieved", users));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<UserDto>> updateUserStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body
    ) {
        User admin = authService.getCurrentAuthenticatedUser();
        if (admin == null) throw new UnauthorizedException("User not authenticated");

        String statusStr = body.get("status");
        UserStatus status = UserStatus.valueOf(statusStr.toUpperCase());
        UserDto updated = userService.updateUserStatus(id, status, admin);
        return ResponseEntity.ok(ApiResponse.success("User status updated", updated));
    }

    @GetMapping("/properties")
    public ResponseEntity<ApiResponse<Page<PropertyResponseDto>>> getAllProperties(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<PropertyResponseDto> properties = propertyService.getAllPropertiesAdmin(
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("All properties retrieved", properties));
    }

    @GetMapping("/properties/pending")
    public ResponseEntity<ApiResponse<Page<PropertyResponseDto>>> getPendingProperties(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<PropertyResponseDto> pending = propertyService.getPendingPropertiesAdmin(
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("Pending property approval requests retrieved", pending));
    }

    @PutMapping("/properties/{id}/approve")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> approveProperty(@PathVariable Long id) {
        User admin = authService.getCurrentAuthenticatedUser();
        if (admin == null) throw new UnauthorizedException("User not authenticated");

        PropertyResponseDto approved = propertyService.approveProperty(id, admin);
        return ResponseEntity.ok(ApiResponse.success("Property approved successfully", approved));
    }

    @PutMapping("/properties/{id}/reject")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> rejectProperty(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        User admin = authService.getCurrentAuthenticatedUser();
        if (admin == null) throw new UnauthorizedException("User not authenticated");

        String reason = body != null ? body.get("reason") : "Does not meet guidelines";
        PropertyResponseDto rejected = propertyService.rejectProperty(id, reason, admin);
        return ResponseEntity.ok(ApiResponse.success("Property rejected", rejected));
    }

    @PutMapping("/documents/{id}/verify")
    public ResponseEntity<ApiResponse<PropertyResponseDto>> verifyDocument(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body
    ) {
        User admin = authService.getCurrentAuthenticatedUser();
        if (admin == null) throw new UnauthorizedException("User not authenticated");

        boolean verified = Boolean.TRUE.equals(body.get("verified"));
        String remarks = (String) body.get("remarks");
        PropertyResponseDto updated = propertyService.verifyDocument(id, verified, remarks, admin);
        return ResponseEntity.ok(ApiResponse.success("Document verification updated", updated));
    }

    @GetMapping("/bookings")
    public ResponseEntity<ApiResponse<Page<BookingResponseDto>>> getAllBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<BookingResponseDto> bookings = bookingService.getAllBookingsAdmin(
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("All bookings retrieved", bookings));
    }

    @GetMapping("/visits")
    public ResponseEntity<ApiResponse<Page<VisitResponseDto>>> getAllVisits(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<VisitResponseDto> visits = visitService.getAllVisitsAdmin(
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("All visits retrieved", visits));
    }

    @GetMapping("/activities")
    public ResponseEntity<ApiResponse<List<ActivityLogDto>>> getRecentActivities() {
        List<ActivityLogDto> activities = userService.getRecentActivities();
        return ResponseEntity.ok(ApiResponse.success("Recent activities retrieved", activities));
    }
}
