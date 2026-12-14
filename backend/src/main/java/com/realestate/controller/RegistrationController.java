package com.realestate.controller;

import com.realestate.dto.ApiResponse;
import com.realestate.dto.RegistrationResponseDto;
import com.realestate.dto.RegistrationStageUpdateDto;
import com.realestate.entity.User;
import com.realestate.exception.UnauthorizedException;
import com.realestate.service.AuthService;
import com.realestate.service.RegistrationService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/registration")
public class RegistrationController {

    private final RegistrationService registrationService;
    private final AuthService authService;

    public RegistrationController(RegistrationService registrationService, AuthService authService) {
        this.registrationService = registrationService;
        this.authService = authService;
    }

    @GetMapping("/{bookingId}")
    public ResponseEntity<ApiResponse<RegistrationResponseDto>> getRegistration(@PathVariable Long bookingId) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        RegistrationResponseDto response = registrationService.getRegistrationByBookingId(bookingId, user);
        return ResponseEntity.ok(ApiResponse.success("Registration tracking retrieved", response));
    }

    @PutMapping("/{bookingId}/stage")
    public ResponseEntity<ApiResponse<RegistrationResponseDto>> updateStage(
            @PathVariable Long bookingId,
            @Valid @RequestBody RegistrationStageUpdateDto dto
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        RegistrationResponseDto updated = registrationService.updateStage(bookingId, dto, user);
        return ResponseEntity.ok(ApiResponse.success("Registration stage updated successfully", updated));
    }
}
