package com.realestate.service;

import com.realestate.dto.DashboardStatsDto;
import com.realestate.entity.User;
import com.realestate.entity.PropertyVisit;
import com.realestate.enums.*;
import com.realestate.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private PropertyRepository propertyRepository;
    @Mock private BookingRepository bookingRepository;
    @Mock private PropertyVisitRepository visitRepository;
    @Mock private FavouriteRepository favouriteRepository;
    @Mock private NotificationRepository notificationRepository;
    @Mock private ActivityLogRepository activityLogRepository;

    @InjectMocks
    private DashboardService dashboardService;

    @Test
    void getAdminDashboardStatsReturnsPlatformWideCounts() {
        when(userRepository.count()).thenReturn(20L);
        when(userRepository.countByRole(Role.ROLE_CUSTOMER)).thenReturn(12L);
        when(userRepository.countByRole(Role.ROLE_OWNER)).thenReturn(6L);

        when(propertyRepository.countByPropertyType(PropertyType.LAND)).thenReturn(8L);
        when(propertyRepository.countByPropertyType(PropertyType.FLAT)).thenReturn(5L);
        when(propertyRepository.countByStatus(PropertyStatus.AVAILABLE)).thenReturn(7L);
        when(propertyRepository.countByStatus(PropertyStatus.BOOKED)).thenReturn(2L);
        when(propertyRepository.countByStatus(PropertyStatus.UNDER_OFFER)).thenReturn(3L);
        when(propertyRepository.countByStatus(PropertyStatus.SOLD)).thenReturn(1L);
        when(propertyRepository.countByApprovalStatus(ApprovalStatus.PENDING)).thenReturn(4L);

        when(bookingRepository.count()).thenReturn(10L);
        when(bookingRepository.countByStatus(BookingStatus.PENDING)).thenReturn(3L);
        when(bookingRepository.countByStatus(BookingStatus.IN_PROGRESS)).thenReturn(2L);
        when(bookingRepository.countByStatus(BookingStatus.COMPLETED)).thenReturn(3L);
        when(bookingRepository.countByStatus(BookingStatus.REJECTED)).thenReturn(1L);
        when(bookingRepository.countByStatus(BookingStatus.CANCELLED)).thenReturn(1L);

        when(visitRepository.count()).thenReturn(9L);
        when(visitRepository.countByStatus(VisitStatus.PENDING)).thenReturn(4L);
        when(activityLogRepository.findTop20ByOrderByCreatedAtDesc()).thenReturn(List.of());

        DashboardStatsDto result = dashboardService.getAdminDashboardStats();
        Map<String, Object> stats = result.getStats();

        assertEquals(20L, stats.get("totalUsers"));
        assertEquals(12L, stats.get("totalCustomers"));
        assertEquals(6L, stats.get("totalOwners"));
        assertEquals(8L, stats.get("totalLandProperties"));
        assertEquals(5L, stats.get("totalFlatProperties"));
        assertEquals(7L, stats.get("availableProperties"));
        assertEquals(2L, stats.get("bookedProperties"));
        assertEquals(3L, stats.get("underOfferProperties"));
        assertEquals(1L, stats.get("soldProperties"));
        assertEquals(4L, stats.get("pendingApprovals"));
        assertEquals(10L, stats.get("totalBookings"));
        assertEquals(3L, stats.get("pendingBookings"));
        assertEquals(2L, stats.get("inProgressDeals"));
        assertEquals(3L, stats.get("completedDeals"));
        assertEquals(1L, stats.get("rejectedBookings"));
        assertEquals(1L, stats.get("cancelledBookings"));
        assertEquals(9L, stats.get("totalVisits"));
        assertEquals(4L, stats.get("pendingVisits"));
        assertEquals(List.of(), stats.get("recentActivities"));

        verify(activityLogRepository).findTop20ByOrderByCreatedAtDesc();
    }

    @Test
    void getOwnerDashboardStatsReturnsOnlyOwnerRelatedCounts() {
        User owner = new User();

        when(propertyRepository.countByOwner(owner)).thenReturn(8L);
        when(propertyRepository.countByOwnerAndStatus(owner, PropertyStatus.AVAILABLE)).thenReturn(4L);
        when(propertyRepository.countByOwnerAndApprovalStatus(owner, ApprovalStatus.PENDING)).thenReturn(2L);
        when(propertyRepository.countByOwnerAndStatus(owner, PropertyStatus.UNDER_OFFER)).thenReturn(1L);
        when(propertyRepository.countByOwnerAndStatus(owner, PropertyStatus.SOLD)).thenReturn(1L);

        when(bookingRepository.countByOwner(owner)).thenReturn(5L);
        when(bookingRepository.countByOwnerAndStatus(owner, BookingStatus.PENDING)).thenReturn(2L);
        when(bookingRepository.countByOwnerAndStatus(owner, BookingStatus.IN_PROGRESS)).thenReturn(1L);
        when(bookingRepository.countByOwnerAndStatus(owner, BookingStatus.COMPLETED)).thenReturn(2L);

        when(visitRepository.countByOwnerAndStatus(owner, VisitStatus.PENDING)).thenReturn(3L);
        when(visitRepository.countByOwnerAndStatus(owner, VisitStatus.ACCEPTED)).thenReturn(2L);

        DashboardStatsDto result = dashboardService.getOwnerDashboardStats(owner);
        Map<String, Object> stats = result.getStats();

        assertEquals(8L, stats.get("totalProperties"));
        assertEquals(4L, stats.get("availableProperties"));
        assertEquals(2L, stats.get("pendingApprovals"));
        assertEquals(1L, stats.get("underOfferProperties"));
        assertEquals(1L, stats.get("soldProperties"));
        assertEquals(5L, stats.get("totalBookings"));
        assertEquals(2L, stats.get("pendingBookings"));
        assertEquals(1L, stats.get("inProgressDeals"));
        assertEquals(2L, stats.get("completedDeals"));
        assertEquals(3L, stats.get("pendingVisits"));
        assertEquals(2L, stats.get("acceptedVisits"));

        verify(propertyRepository).countByOwner(owner);
        verify(bookingRepository).countByOwner(owner);
    }

    @Test
    void getCustomerDashboardStatsCombinesVisitsAndReturnsCustomerCounts() {
        User customer = new User();

        when(bookingRepository.countByCustomer(customer)).thenReturn(6L);
        when(bookingRepository.countByCustomerAndStatus(customer, BookingStatus.PENDING)).thenReturn(2L);
        when(bookingRepository.countByCustomerAndStatus(customer, BookingStatus.IN_PROGRESS)).thenReturn(1L);
        when(bookingRepository.countByCustomerAndStatus(customer, BookingStatus.COMPLETED)).thenReturn(3L);

        when(visitRepository.countByCustomerAndStatus(customer, VisitStatus.PENDING)).thenReturn(2L);
        when(visitRepository.countByCustomerAndStatus(customer, VisitStatus.ACCEPTED)).thenReturn(3L);
        when(visitRepository.findByCustomerAndPreferredDateGreaterThanEqual(customer, LocalDate.now()))
                .thenReturn(List.of(mock(PropertyVisit.class), mock(PropertyVisit.class)));

        when(favouriteRepository.countByUser(customer)).thenReturn(4L);
        when(notificationRepository.countByRecipientAndIsReadFalse(customer)).thenReturn(2L);

        DashboardStatsDto result = dashboardService.getCustomerDashboardStats(customer);
        Map<String, Object> stats = result.getStats();

        assertEquals(6L, stats.get("totalBookings"));
        assertEquals(2L, stats.get("pendingBookings"));
        assertEquals(1L, stats.get("inProgressDeals"));
        assertEquals(3L, stats.get("completedDeals"));
        assertEquals(5L, stats.get("totalVisits"));
        assertEquals(2, stats.get("upcomingVisits"));
        assertEquals(4L, stats.get("favouritesCount"));
        assertEquals(2L, stats.get("unreadNotifications"));

        verify(visitRepository).findByCustomerAndPreferredDateGreaterThanEqual(customer, LocalDate.now());
        verify(favouriteRepository).countByUser(customer);
        verify(notificationRepository).countByRecipientAndIsReadFalse(customer);
    }
}