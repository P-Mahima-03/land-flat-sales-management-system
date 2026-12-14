package com.realestate.service;

import com.realestate.dto.RegistrationResponseDto;
import com.realestate.dto.RegistrationStageUpdateDto;
import com.realestate.entity.Booking;
import com.realestate.entity.Property;
import com.realestate.entity.RegistrationStageHistory;
import com.realestate.entity.RegistrationTracking;
import com.realestate.entity.User;
import com.realestate.enums.BookingStatus;
import com.realestate.enums.NotificationType;
import com.realestate.enums.PropertyStatus;
import com.realestate.enums.RegistrationStage;
import com.realestate.enums.Role;
import com.realestate.exception.BadRequestException;
import com.realestate.exception.ResourceNotFoundException;
import com.realestate.exception.UnauthorizedException;
import com.realestate.repository.BookingRepository;
import com.realestate.repository.PropertyRepository;
import com.realestate.repository.RegistrationStageHistoryRepository;
import com.realestate.repository.RegistrationTrackingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RegistrationService {

    private final RegistrationTrackingRepository registrationRepository;
    private final RegistrationStageHistoryRepository stageHistoryRepository;
    private final BookingRepository bookingRepository;
    private final PropertyRepository propertyRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    public RegistrationService(RegistrationTrackingRepository registrationRepository,
                               RegistrationStageHistoryRepository stageHistoryRepository,
                               BookingRepository bookingRepository,
                               PropertyRepository propertyRepository,
                               NotificationService notificationService,
                               UserService userService) {
        this.registrationRepository = registrationRepository;
        this.stageHistoryRepository = stageHistoryRepository;
        this.bookingRepository = bookingRepository;
        this.propertyRepository = propertyRepository;
        this.notificationService = notificationService;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public RegistrationResponseDto getRegistrationByBookingId(Long bookingId, User user) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));

        if (!booking.getCustomer().getId().equals(user.getId()) &&
            !booking.getOwner().getId().equals(user.getId()) &&
            user.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("You are not authorized to view registration tracking for this booking");
        }

        RegistrationTracking tracking = registrationRepository.findByBooking(booking)
                .orElseThrow(() -> new ResourceNotFoundException("Registration tracking not yet initiated for this booking"));

        return RegistrationResponseDto.fromEntity(tracking);
    }

    @Transactional
    public RegistrationResponseDto updateStage(Long bookingId, RegistrationStageUpdateDto dto, User user) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + bookingId));

        boolean isOwner = booking.getOwner().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ROLE_ADMIN;

        if (!isOwner && !isAdmin) {
            throw new UnauthorizedException("Only owner or admin can update the registration stage");
        }

        RegistrationTracking tracking = registrationRepository.findByBooking(booking).orElse(null);
        if (tracking == null) {
            tracking = new RegistrationTracking(booking);
        }

        RegistrationStage oldStage = tracking.getCurrentStage();
        RegistrationStage newStage = dto.getStage();

        tracking.setCurrentStage(newStage);
        if (dto.getAppointmentDate() != null) tracking.setAppointmentDate(dto.getAppointmentDate());
        if (dto.getSubRegistrarOffice() != null) tracking.setSubRegistrarOffice(dto.getSubRegistrarOffice());
        if (dto.getRegistrationNumber() != null) tracking.setRegistrationNumber(dto.getRegistrationNumber());
        if (dto.getNotes() != null) tracking.setNotes(dto.getNotes());
        tracking.setUpdatedBy(user);

        // If completed (Stage 7)
        if (newStage == RegistrationStage.STAGE_7_COMPLETED) {
            tracking.setCompletedDate(LocalDateTime.now());
            booking.setStatus(BookingStatus.COMPLETED);
            booking.setCompletedDate(LocalDateTime.now());

            Property property = booking.getProperty();
            property.setStatus(PropertyStatus.SOLD);
            propertyRepository.save(property);

            // Auto cancel other pending bookings
            List<Booking> pending = bookingRepository.findByPropertyAndStatus(property, BookingStatus.PENDING);
            for (Booking pb : pending) {
                pb.setStatus(BookingStatus.REJECTED);
                pb.setCancellationReason("Property has been sold to another buyer.");
                bookingRepository.save(pb);
            }

            bookingRepository.save(booking);

            notificationService.createNotification(
                    booking.getCustomer(),
                    "Property Registration Completed! Ownership Transferred",
                    "Your property registration for '" + property.getTitle() + "' has officially COMPLETED! Doc #: " + (tracking.getRegistrationNumber() != null ? tracking.getRegistrationNumber() : "Finalized"),
                    NotificationType.REGISTRATION,
                    booking.getId(),
                    "REGISTRATION"
            );
        } else {
            notificationService.createNotification(
                    booking.getCustomer(),
                    "Registration Progress: " + newStage.getDisplayName(),
                    "Registration stage updated to Stage " + newStage.getStageNumber() + ": " + newStage.getDisplayName() + (dto.getRemarks() != null ? ". Remarks: " + dto.getRemarks() : ""),
                    NotificationType.REGISTRATION,
                    booking.getId(),
                    "REGISTRATION"
            );
        }

        RegistrationTracking savedTracking = registrationRepository.save(tracking);

        // Add history entry
        RegistrationStageHistory history = new RegistrationStageHistory(
                savedTracking, newStage,
                dto.getRemarks() != null ? dto.getRemarks() : "Moved to " + newStage.getDisplayName(),
                user
        );
        stageHistoryRepository.save(history);

        userService.logActivity(user, "UPDATE_REGISTRATION_STAGE",
                "Booking " + booking.getBookingReference() + " registration stage updated from " + oldStage + " to " + newStage, null);

        return RegistrationResponseDto.fromEntity(savedTracking);
    }
}
