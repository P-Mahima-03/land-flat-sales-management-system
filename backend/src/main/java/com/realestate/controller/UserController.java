package com.realestate.controller;

import com.realestate.dto.ApiResponse;
import com.realestate.dto.DashboardStatsDto;
import com.realestate.dto.UserDto;
import com.realestate.entity.User;
import com.realestate.enums.Role;
import com.realestate.exception.UnauthorizedException;
import com.realestate.service.AuthService;
import com.realestate.service.DashboardService;
import com.realestate.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
public class UserController {

    private final UserService userService;
    private final DashboardService dashboardService;
    private final AuthService authService;

    public UserController(UserService userService,
                          DashboardService dashboardService,
                          AuthService authService) {
        this.userService = userService;
        this.dashboardService = dashboardService;
        this.authService = authService;
    }

    @GetMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> getProfile() {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        return ResponseEntity.ok(ApiResponse.success("Profile retrieved", UserDto.fromEntity(user)));
    }

    @PutMapping("/profile")
    public ResponseEntity<ApiResponse<UserDto>> updateProfile(@RequestBody UserDto dto) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        UserDto updated = userService.updateProfile(user.getId(), dto);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", updated));
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardStatsDto>> getDashboardStats() {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        DashboardStatsDto stats;
        if (user.getRole() == Role.ROLE_ADMIN) {
            stats = dashboardService.getAdminDashboardStats();
        } else if (user.getRole() == Role.ROLE_OWNER) {
            stats = dashboardService.getOwnerDashboardStats(user);
        } else {
            stats = dashboardService.getCustomerDashboardStats(user);
        }

        return ResponseEntity.ok(ApiResponse.success("Dashboard statistics retrieved", stats));
    }
}
