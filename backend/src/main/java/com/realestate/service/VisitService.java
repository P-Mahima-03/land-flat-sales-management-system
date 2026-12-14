package com.realestate.service;

import com.realestate.dto.VisitRequestDto;
import com.realestate.dto.VisitResponseDto;
import com.realestate.dto.VisitStatusUpdateDto;
import com.realestate.entity.Property;
import com.realestate.entity.PropertyVisit;
import com.realestate.entity.User;
import com.realestate.enums.NotificationType;
import com.realestate.enums.Role;
import com.realestate.enums.VisitStatus;
import com.realestate.enums.VisitType;
import com.realestate.exception.BadRequestException;
import com.realestate.exception.ResourceNotFoundException;
import com.realestate.exception.UnauthorizedException;
import com.realestate.repository.PropertyRepository;
import com.realestate.repository.PropertyVisitRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VisitService {

    private final PropertyVisitRepository visitRepository;
    private final PropertyRepository propertyRepository;
    private final NotificationService notificationService;
    private final UserService userService;

    public VisitService(PropertyVisitRepository visitRepository,
                        PropertyRepository propertyRepository,
                        NotificationService notificationService,
                        UserService userService) {
        this.visitRepository = visitRepository;
        this.propertyRepository = propertyRepository;
        this.notificationService = notificationService;
        this.userService = userService;
    }

    @Transactional
    public VisitResponseDto createVisitRequest(VisitRequestDto dto, User customer) {
        Property property = propertyRepository.findById(dto.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property not found with ID: " + dto.getPropertyId()));

        if (property.getOwner().getId().equals(customer.getId())) {
            throw new BadRequestException("You cannot schedule a visit for your own property");
        }

        PropertyVisit visit = new PropertyVisit();
        visit.setProperty(property);
        visit.setCustomer(customer);
        visit.setOwner(property.getOwner());
        visit.setVisitType(dto.getVisitType());
        visit.setPreferredDate(dto.getPreferredDate());
        visit.setPreferredTimeSlot(dto.getPreferredTimeSlot());
        visit.setCustomerNotes(dto.getCustomerNotes());
        visit.setStatus(VisitStatus.PENDING);

        PropertyVisit saved = visitRepository.save(visit);

        // Notify Owner
        notificationService.createNotification(
                property.getOwner(),
                "New Property Visit Request",
                "Buyer " + customer.getFullName() + " requested a " + dto.getVisitType() + " visit for '" + property.getTitle() + "' on " + dto.getPreferredDate() + " (" + dto.getPreferredTimeSlot() + ").",
                NotificationType.VISIT,
                saved.getId(),
                "VISIT"
        );

        // Notify Customer
        notificationService.createNotification(
                customer,
                "Property Visit Request Submitted",
                "Your " + dto.getVisitType() + " visit request for '" + property.getTitle() + "' is submitted. Waiting for owner confirmation.",
                NotificationType.VISIT,
                saved.getId(),
                "VISIT"
        );

        userService.logActivity(customer, "REQUEST_VISIT", "Requested " + dto.getVisitType() + " visit for property " + property.getId(), null);

        return VisitResponseDto.fromEntity(saved);
    }

    @Transactional
    public VisitResponseDto updateVisitStatus(Long visitId, VisitStatusUpdateDto dto, User user) {
        PropertyVisit visit = visitRepository.findById(visitId)
                .orElseThrow(() -> new ResourceNotFoundException("Property visit not found with ID: " + visitId));

        boolean isOwner = visit.getOwner().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ROLE_ADMIN;

        if (!isOwner && !isAdmin) {
            throw new UnauthorizedException("You are not authorized to update this visit request");
        }

        visit.setStatus(dto.getStatus());
        if (dto.getOwnerNotes() != null) visit.setOwnerNotes(dto.getOwnerNotes());
        if (dto.getMeetingLink() != null) visit.setMeetingLink(dto.getMeetingLink());
        if (dto.getLocationInstructions() != null) visit.setLocationInstructions(dto.getLocationInstructions());
        if (dto.getScheduledDateTime() != null) visit.setScheduledDateTime(dto.getScheduledDateTime());

        PropertyVisit saved = visitRepository.save(visit);

        String message = "Your " + visit.getVisitType() + " visit request for '" + visit.getProperty().getTitle() + "' has been " + dto.getStatus();
        if (dto.getStatus() == VisitStatus.ACCEPTED && visit.getVisitType() == VisitType.ONLINE && visit.getMeetingLink() != null) {
            message += ". Meeting Link: " + visit.getMeetingLink();
        }

        notificationService.createNotification(
                visit.getCustomer(),
                "Property Visit Status: " + dto.getStatus(),
                message,
                NotificationType.VISIT,
                saved.getId(),
                "VISIT"
        );

        userService.logActivity(user, "UPDATE_VISIT_STATUS", "Updated visit " + visit.getId() + " status to " + dto.getStatus(), null);

        return VisitResponseDto.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public Page<VisitResponseDto> getCustomerVisits(User customer, Pageable pageable) {
        return visitRepository.findByCustomer(customer, pageable).map(VisitResponseDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<VisitResponseDto> getOwnerVisits(User owner, Pageable pageable) {
        return visitRepository.findByOwner(owner, pageable).map(VisitResponseDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<VisitResponseDto> getAllVisitsAdmin(Pageable pageable) {
        return visitRepository.findAll(pageable).map(VisitResponseDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public VisitResponseDto getVisitById(Long id, User user) {
        PropertyVisit visit = visitRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property visit not found"));

        if (!visit.getCustomer().getId().equals(user.getId()) &&
            !visit.getOwner().getId().equals(user.getId()) &&
            user.getRole() != Role.ROLE_ADMIN) {
            throw new UnauthorizedException("You are not authorized to view this visit");
        }

        return VisitResponseDto.fromEntity(visit);
    }
}
