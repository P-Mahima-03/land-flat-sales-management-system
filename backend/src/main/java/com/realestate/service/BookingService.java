package com.realestate.service;

import com.realestate.dto.BookingRequestDto;
import com.realestate.dto.BookingResponseDto;
import com.realestate.dto.BookingStatusUpdateDto;
import com.realestate.entity.Booking;
import com.realestate.entity.Property;
import com.realestate.entity.RegistrationStageHistory;
import com.realestate.entity.RegistrationTracking;
import com.realestate.entity.User;
import com.realestate.enums.*;
import com.realestate.exception.BadRequestException;
import com.realestate.exception.ResourceNotFoundException;
import com.realestate.exception.UnauthorizedException;
import com.realestate.repository.BookingRepository;
import com.realestate.repository.PropertyRepository;
import com.realestate.repository.RegistrationStageHistoryRepository;
import com.realestate.repository.RegistrationTrackingRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final RegistrationTrackingRepository registrationTrackingRepository;
    private final RegistrationStageHistoryRepository stageHistoryRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    public BookingService(BookingRepository bookingRepository,
                          PropertyRepository propertyRepository,
                          RegistrationTrackingRepository registrationTrackingRepository,
                          RegistrationStageHistoryRepository stageHistoryRepository,
                          NotificationService notificationService,
                          UserService userService) {
        this.bookingRepository = bookingRepository;
        this.propertyRepository = propertyRepository;
        this.registrationTrackingRepository = registrationTrackingRepository;
        this.stageHistoryRepository = stageHistoryRepository;
        this.notificationService = notificationService;
        this.userService = userService;
    }

    @Transactional
    public BookingResponseDto createBooking(BookingRequestDto request, User customer) {
        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + request.getPropertyId()));

        if (property.getApprovalStatus() != ApprovalStatus.APPROVED) {
            throw new BadRequestException("This property is not approved for listing yet");
        }

        if (property.getStatus() == PropertyStatus.SOLD) {
            throw new BadRequestException("This property has already been sold");
        }

        if (property.getOwner().getId().equals(customer.getId())) {
            throw new BadRequestException("You cannot book your own property");
        }

        // Prevent duplicate active booking by the same customer
        boolean alreadyBooked = bookingRepository.existsByPropertyAndCustomerAndStatusIn(
                property, customer, Arrays.asList(BookingStatus.PENDING, BookingStatus.ACCEPTED, BookingStatus.IN_PROGRESS)
        );
        if (alreadyBooked) {
            throw new BadRequestException("You already have an active or pending booking request for this property");
        }

        var offer = request.getOfferPrice() != null ? request.getOfferPrice() : property.getPrice();
        if (offer.signum() <= 0 || (request.getTokenAmount() != null &&
                (request.getTokenAmount().signum() < 0 || request.getTokenAmount().compareTo(offer) > 0))) {
            throw new BadRequestException("Token amount must be between zero and the offer price");
        }
        Booking booking = new Booking();
        String ref = "BK-" + System.currentTimeMillis() % 1000000 + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        booking.setBookingReference(ref);
        booking.setProperty(property);
        booking.setCustomer(customer);
        booking.setOwner(property.getOwner());
        booking.setOfferPrice(request.getOfferPrice() != null ? request.getOfferPrice() : property.getPrice());
        booking.setTokenAmount(request.getTokenAmount());
        booking.setCustomerNote(request.getCustomerNote());
        booking.setStatus(BookingStatus.PENDING);
        booking.setBookingDate(LocalDateTime.now());

        Booking saved = bookingRepository.save(booking);

        // Notify Owner
        notificationService.createNotification(
                property.getOwner(),
                "New Property Booking Request Received!",
                "Buyer " + customer.getFullName() + " submitted a booking request for '" + property.getTitle() + "' (Ref: " + ref + ").",
                NotificationType.BOOKING,
                saved.getId(),
                "BOOKING"
        );

        // Notify Admin
        notificationService.notifyAdmins(
                "New Booking Request Submitted",
                "Buyer " + customer.getFullName() + " booked property '" + property.getTitle() + "' owned by " + property.getOwner().getFullName(),
                NotificationType.BOOKING,
                saved.getId(),
                "BOOKING"
        );

        // Confirm to Customer
        notificationService.createNotification(
                customer,
                "Booking Request Submitted Successfully",
                "Your booking request for '" + property.getTitle() + "' (Ref: " + ref + ") has been received. Owner will review it shortly.",
                NotificationType.BOOKING,
                saved.getId(),
                "BOOKING"
        );

        userService.logActivity(customer, "BOOKING_REQUEST", "Submitted booking request " + ref + " for property " + property.getId(), null);

        return BookingResponseDto.fromEntity(saved);
    }

    @Transactional
    public BookingResponseDto updateBookingStatus(Long bookingId, BookingStatusUpdateDto dto, User user) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));

        boolean isOwner = booking.getOwner().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ROLE_ADMIN;
        boolean isCustomer = booking.getCustomer().getId().equals(user.getId());

        BookingStatus newStatus = dto.getStatus();
        Property property = booking.getProperty();
        BookingStatus previousStatus = booking.getStatus();
        if (previousStatus == BookingStatus.COMPLETED || previousStatus == BookingStatus.REJECTED
                || previousStatus == BookingStatus.CANCELLED) {
            throw new BadRequestException("Closed bookings cannot be changed");
        }
        if (newStatus == BookingStatus.COMPLETED && previousStatus != BookingStatus.IN_PROGRESS
                && previousStatus != BookingStatus.ACCEPTED) {
            throw new BadRequestException("Only active deals can be completed");
        }

        // Customer can only cancel a pending booking
        if (isCustomer && !isOwner && !isAdmin) {
            if (newStatus != BookingStatus.CANCELLED) {
                throw new UnauthorizedException("Customers can only cancel their own booking request");
            }
            if (booking.getStatus() == BookingStatus.COMPLETED || booking.getStatus() == BookingStatus.REJECTED) {
                throw new BadRequestException("Cannot cancel a completed or rejected deal");
            }
            booking.setStatus(BookingStatus.CANCELLED);
            booking.setCancellationReason(dto.getRemarks());

            // If it was in progress, release property back to AVAILABLE
            if ((previousStatus == BookingStatus.IN_PROGRESS || previousStatus == BookingStatus.ACCEPTED)
                    && (property.getStatus() == PropertyStatus.UNDER_OFFER || property.getStatus() == PropertyStatus.BOOKED)) {
                property.setStatus(PropertyStatus.AVAILABLE);
                propertyRepository.save(property);
            }

            Booking saved = bookingRepository.save(booking);

            notificationService.createNotification(
                    booking.getOwner(),
                    "Booking Cancelled by Buyer",
                    "Buyer " + user.getFullName() + " cancelled booking " + booking.getBookingReference(),
                    NotificationType.BOOKING,
                    booking.getId(),
                    "BOOKING"
            );

            return BookingResponseDto.fromEntity(saved);
        }

        // Owner or Admin handling:
        if (!isOwner && !isAdmin) {
            throw new UnauthorizedException("You are not authorized to update this booking");
        }

        if (newStatus == BookingStatus.ACCEPTED || newStatus == BookingStatus.IN_PROGRESS) {
            // Check if another deal is currently active for this property
            List<Booking> activeDeals = bookingRepository.findByPropertyAndStatusIn(
                    property, Arrays.asList(BookingStatus.ACCEPTED, BookingStatus.IN_PROGRESS)
            );
            for (Booking b : activeDeals) {
                if (!b.getId().equals(booking.getId())) {
                    throw new BadRequestException("Another deal (" + b.getBookingReference() + ") is already active for this property. Complete or reject it first.");
                }
            }

            booking.setStatus(BookingStatus.IN_PROGRESS);
            booking.setAcceptedDate(LocalDateTime.now());
            booking.setOwnerNote(dto.getRemarks());

            // Property moves to UNDER_OFFER
            property.setStatus(PropertyStatus.UNDER_OFFER);
            propertyRepository.save(property);

            // Initialize Registration Tracking if not already exists
            RegistrationTracking tracking = registrationTrackingRepository.findByBooking(booking).orElse(null);
            if (tracking == null) {
                tracking = new RegistrationTracking(booking);
                tracking.setCurrentStage(RegistrationStage.STAGE_1_BOOKING_CONFIRMED);
                tracking.setNotes("Booking accepted by owner/admin. Registration tracking initiated.");
                tracking.setUpdatedBy(user);
                tracking = registrationTrackingRepository.save(tracking);

                RegistrationStageHistory history = new RegistrationStageHistory(
                        tracking, RegistrationStage.STAGE_1_BOOKING_CONFIRMED,
                        "Booking confirmed and accepted. Move to document verification.", user
                );
                stageHistoryRepository.save(history);
                booking.setRegistrationTracking(tracking);
            }

            notificationService.createNotification(
                    booking.getCustomer(),
                    "Congratulations! Booking Accepted - Deal In Progress",
                    "Your booking " + booking.getBookingReference() + " for '" + property.getTitle() + "' was ACCEPTED. Deal is now IN PROGRESS! Registration tracking is live.",
                    NotificationType.BOOKING,
                    booking.getId(),
                    "BOOKING"
            );

        } else if (newStatus == BookingStatus.COMPLETED) {
            // Completed deal
            booking.setStatus(BookingStatus.COMPLETED);
            booking.setCompletedDate(LocalDateTime.now());
            if (dto.getRemarks() != null) booking.setOwnerNote(dto.getRemarks());

            // Property marked SOLD
            property.setStatus(PropertyStatus.SOLD);
            propertyRepository.save(property);

            // Mark registration tracking stage 7
            RegistrationTracking tracking = registrationTrackingRepository.findByBooking(booking).orElse(null);
            if (tracking != null) {
                tracking.setCurrentStage(RegistrationStage.STAGE_7_COMPLETED);
                tracking.setCompletedDate(LocalDateTime.now());
                tracking.setUpdatedBy(user);
                registrationTrackingRepository.save(tracking);

                RegistrationStageHistory history = new RegistrationStageHistory(
                        tracking, RegistrationStage.STAGE_7_COMPLETED,
                        "Registration process finalized. Property ownership transferred.", user
                );
                stageHistoryRepository.save(history);
            }

            // Auto-cancel other pending bookings for this property
            List<Booking> pendingBookings = bookingRepository.findByPropertyAndStatus(property, BookingStatus.PENDING);
            for (Booking pb : pendingBookings) {
                pb.setStatus(BookingStatus.REJECTED);
                pb.setCancellationReason("Property has been sold to another buyer.");
                bookingRepository.save(pb);

                notificationService.createNotification(
                        pb.getCustomer(),
                        "Booking Update: Property Sold",
                        "The property '" + property.getTitle() + "' has been sold to another buyer. Your pending booking has been closed.",
                        NotificationType.BOOKING,
                        pb.getId(),
                        "BOOKING"
                );
            }

            notificationService.createNotification(
                    booking.getCustomer(),
                    "Deal Completed Successfully!",
                    "Your deal and registration for '" + property.getTitle() + "' (Ref: " + booking.getBookingReference() + ") are officially COMPLETED!",
                    NotificationType.REGISTRATION,
                    booking.getId(),
                    "BOOKING"
            );

            notificationService.notifyAdmins(
                    "Deal Completed: " + property.getTitle(),
                    "Deal " + booking.getBookingReference() + " was marked COMPLETED by " + user.getFullName(),
                    NotificationType.REGISTRATION,
                    booking.getId(),
                    "BOOKING"
            );

        } else if (newStatus == BookingStatus.REJECTED) {
            booking.setStatus(BookingStatus.REJECTED);
            booking.setCancellationReason(dto.getRemarks());

            // Release property back to AVAILABLE if this booking was active
            if ((previousStatus == BookingStatus.IN_PROGRESS || previousStatus == BookingStatus.ACCEPTED)
                    && (property.getStatus() == PropertyStatus.UNDER_OFFER || property.getStatus() == PropertyStatus.BOOKED)) {
                property.setStatus(PropertyStatus.AVAILABLE);
                propertyRepository.save(property);
            }

            notificationService.createNotification(
                    booking.getCustomer(),
                    "Booking Request Update",
                    "Your booking request " + booking.getBookingReference() + " was rejected. Reason: " + (dto.getRemarks() != null ? dto.getRemarks() : "Not accepted by owner"),
                    NotificationType.BOOKING,
                    booking.getId(),
                    "BOOKING"
            );
        }

        Booking saved = bookingRepository.save(booking);
        userService.logActivity(user, "UPDATE_BOOKING_STATUS", "Booking " + booking.getBookingReference() + " status updated to " + newStatus, null);

        return BookingResponseDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public BookingResponseDto getBookingById(Long bookingId, User user) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));

        if (!booking.getCustomer().getId().equals(user.getId()) &&
            !booking.getOwner().getId().equals(user.getId()) &&
            user.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("You are not authorized to view this booking");
        }

        return BookingResponseDto.fromEntity(booking);
    }

    @Transactional(readOnly = true)
    public Page<BookingResponseDto> getCustomerBookings(User customer, Pageable pageable) {
        return bookingRepository.findByCustomer(customer, pageable).map(BookingResponseDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<BookingResponseDto> getOwnerBookings(User owner, Pageable pageable) {
        return bookingRepository.findByOwner(owner, pageable).map(BookingResponseDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<BookingResponseDto> getAllBookingsAdmin(Pageable pageable) {
        return bookingRepository.findAll(pageable).map(BookingResponseDto::fromEntity);
    }
}
