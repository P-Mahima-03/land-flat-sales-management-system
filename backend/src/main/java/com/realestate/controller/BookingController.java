package com.realestate.controller;

import com.realestate.dto.ApiResponse;
import com.realestate.dto.BookingRequestDto;
import com.realestate.dto.BookingResponseDto;
import com.realestate.dto.BookingStatusUpdateDto;
import com.realestate.entity.User;
import com.realestate.exception.UnauthorizedException;
import com.realestate.service.AuthService;
import com.realestate.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final AuthService authService;

    public BookingController(BookingService bookingService, AuthService authService) {
        this.bookingService = bookingService;
        this.authService = authService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<BookingResponseDto>> createBooking(@Valid @RequestBody BookingRequestDto request) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        BookingResponseDto booking = bookingService.createBooking(request, user);
        return ResponseEntity.ok(ApiResponse.success("Booking request submitted successfully", booking));
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<ApiResponse<Page<BookingResponseDto>>> getMyBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        Page<BookingResponseDto> bookings = bookingService.getCustomerBookings(
                user, PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("Bookings retrieved", bookings));
    }

    @GetMapping("/owner-bookings")
    @PreAuthorize("hasAnyAuthority('ROLE_OWNER', 'ROLE_ADMIN')")
    public ResponseEntity<ApiResponse<Page<BookingResponseDto>>> getOwnerBookings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        Page<BookingResponseDto> bookings = bookingService.getOwnerBookings(
                user, PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success("Owner bookings retrieved", bookings));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BookingResponseDto>> getBookingById(@PathVariable Long id) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        BookingResponseDto booking = bookingService.getBookingById(id, user);
        return ResponseEntity.ok(ApiResponse.success("Booking retrieved", booking));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<BookingResponseDto>> updateBookingStatus(
            @PathVariable Long id,
            @Valid @RequestBody BookingStatusUpdateDto dto
    ) {
        User user = authService.getCurrentAuthenticatedUser();
        if (user == null) throw new UnauthorizedException("User not authenticated");

        BookingResponseDto updated = bookingService.updateBookingStatus(id, dto, user);
        return ResponseEntity.ok(ApiResponse.success("Booking status updated", updated));
    }
}
