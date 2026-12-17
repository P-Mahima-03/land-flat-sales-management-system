package com.realestate.service;

import com.realestate.dto.RegistrationStageUpdateDto;
import com.realestate.entity.Booking;
import com.realestate.entity.Property;
import com.realestate.entity.RegistrationTracking;
import com.realestate.entity.User;
import com.realestate.enums.PropertyType;
import com.realestate.enums.RegistrationStage;
import com.realestate.enums.Role;
import com.realestate.exception.ResourceNotFoundException;
import com.realestate.exception.UnauthorizedException;
import com.realestate.repository.BookingRepository;
import com.realestate.repository.PropertyRepository;
import com.realestate.repository.RegistrationStageHistoryRepository;
import com.realestate.repository.RegistrationTrackingRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RegistrationServiceTest {

    @Mock private RegistrationTrackingRepository registrationRepository;
    @Mock private RegistrationStageHistoryRepository stageHistoryRepository;
    @Mock private BookingRepository bookingRepository;
    @Mock private PropertyRepository propertyRepository;
    @Mock private NotificationService notificationService;
    @Mock private UserService userService;

    @InjectMocks
    private RegistrationService registrationService;

    private User customer;
    private User owner;
    private User otherUser;
    private Booking booking;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(1L);
        customer.setRole(Role.ROLE_CUSTOMER);

        owner = new User();
        owner.setId(2L);
        owner.setRole(Role.ROLE_OWNER);

        otherUser = new User();
        otherUser.setId(3L);
        otherUser.setRole(Role.ROLE_CUSTOMER);

        Property property = new Property();
        property.setId(20L);
        property.setTitle("Test Property");
        property.setPropertyType(PropertyType.LAND);
        property.setOwner(owner);

        booking = new Booking();
        booking.setId(10L);
        booking.setBookingReference("BOOK-10");
        booking.setCustomer(customer);
        booking.setOwner(owner);
        booking.setProperty(property);
    }

    @Test
    void getRegistrationByBookingIdRejectsUnknownBooking() {
        when(bookingRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> registrationService.getRegistrationByBookingId(99L, customer));

        verify(registrationRepository, never()).findByBooking(any());
    }

    @Test
    void getRegistrationByBookingIdRejectsUnauthorizedUser() {
        when(bookingRepository.findById(10L)).thenReturn(Optional.of(booking));

        assertThrows(UnauthorizedException.class,
                () -> registrationService.getRegistrationByBookingId(10L, otherUser));

        verify(registrationRepository, never()).findByBooking(any());
    }

    @Test
    void getRegistrationByBookingIdRejectsMissingTracking() {
        when(bookingRepository.findById(10L)).thenReturn(Optional.of(booking));
        when(registrationRepository.findByBooking(booking)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> registrationService.getRegistrationByBookingId(10L, customer));

        verify(registrationRepository).findByBooking(booking);
    }

    @Test
    void updateStageRejectsCustomerAndDoesNotSaveTracking() {
        RegistrationStageUpdateDto dto = new RegistrationStageUpdateDto();
        dto.setStage(RegistrationStage.STAGE_2_INITIAL_DOC_VERIFICATION);

        when(bookingRepository.findById(10L)).thenReturn(Optional.of(booking));

        assertThrows(UnauthorizedException.class,
                () -> registrationService.updateStage(10L, dto, customer));

        verify(registrationRepository, never()).save(any());
        verify(notificationService, never()).createNotification(
                any(), anyString(), anyString(), any(), any(), anyString());
        verify(stageHistoryRepository, never()).save(any());
    }

    @Test
    void updateStageAllowsOwnerAndSavesProgressAndHistory() {
        RegistrationStageUpdateDto dto = new RegistrationStageUpdateDto();
        dto.setStage(RegistrationStage.STAGE_2_INITIAL_DOC_VERIFICATION);
        dto.setRemarks("Documents verified");
        dto.setNotes("All initial documents checked");

        when(bookingRepository.findById(10L)).thenReturn(Optional.of(booking));
        when(registrationRepository.findByBooking(booking)).thenReturn(Optional.empty());
        when(registrationRepository.save(any(RegistrationTracking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = registrationService.updateStage(10L, dto, owner);

        assertNotNull(response);
        assertEquals(10L, response.getBookingId());
        assertEquals(RegistrationStage.STAGE_2_INITIAL_DOC_VERIFICATION,
                response.getCurrentStage());
        assertEquals("LAND", response.getPropertyType());
        assertEquals("All initial documents checked", response.getNotes());

        verify(registrationRepository).save(any(RegistrationTracking.class));
        verify(stageHistoryRepository).save(any());
        verify(notificationService).createNotification(
                eq(customer),
                contains("Registration Progress"),
                contains("Documents verified"),
                any(),
                eq(10L),
                eq("REGISTRATION"));
        verify(userService).logActivity(
                eq(owner), eq("UPDATE_REGISTRATION_STAGE"), anyString(), isNull());
    }
}