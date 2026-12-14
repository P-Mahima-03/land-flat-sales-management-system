package com.realestate.service;

import com.realestate.dto.DashboardStatsDto;
import com.realestate.entity.User;
import com.realestate.enums.*;
import com.realestate.repository.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@Service
public class DashboardService {

    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final BookingRepository bookingRepository;
    private final PropertyVisitRepository visitRepository;
    private final FavouriteRepository favouriteRepository;
    private final NotificationRepository notificationRepository;
    private final ActivityLogRepository activityLogRepository;

    public DashboardService(UserRepository userRepository,
                            PropertyRepository propertyRepository,
                            BookingRepository bookingRepository,
                            PropertyVisitRepository visitRepository,
                            FavouriteRepository favouriteRepository,
                            NotificationRepository notificationRepository,
                            ActivityLogRepository activityLogRepository) {
        this.userRepository = userRepository;
        this.propertyRepository = propertyRepository;
        this.bookingRepository = bookingRepository;
        this.visitRepository = visitRepository;
        this.favouriteRepository = favouriteRepository;
        this.notificationRepository = notificationRepository;
        this.activityLogRepository = activityLogRepository;
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getAdminDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalUsers", userRepository.count());
        stats.put("totalCustomers", userRepository.countByRole(Role.ROLE_CUSTOMER));
        stats.put("totalOwners", userRepository.countByRole(Role.ROLE_OWNER));
        stats.put("totalLandProperties", propertyRepository.countByPropertyType(PropertyType.LAND));
        stats.put("totalFlatProperties", propertyRepository.countByPropertyType(PropertyType.FLAT));
        stats.put("availableProperties", propertyRepository.countByStatus(PropertyStatus.AVAILABLE));
        stats.put("bookedProperties", propertyRepository.countByStatus(PropertyStatus.BOOKED));
        stats.put("underOfferProperties", propertyRepository.countByStatus(PropertyStatus.UNDER_OFFER));
        stats.put("soldProperties", propertyRepository.countByStatus(PropertyStatus.SOLD));
        stats.put("pendingApprovals", propertyRepository.countByApprovalStatus(ApprovalStatus.PENDING));

        stats.put("totalBookings", bookingRepository.count());
        stats.put("pendingBookings", bookingRepository.countByStatus(BookingStatus.PENDING));
        stats.put("inProgressDeals", bookingRepository.countByStatus(BookingStatus.IN_PROGRESS));
        stats.put("completedDeals", bookingRepository.countByStatus(BookingStatus.COMPLETED));
        stats.put("rejectedBookings", bookingRepository.countByStatus(BookingStatus.REJECTED));
        stats.put("cancelledBookings", bookingRepository.countByStatus(BookingStatus.CANCELLED));

        stats.put("totalVisits", visitRepository.count());
        stats.put("pendingVisits", visitRepository.countByStatus(VisitStatus.PENDING));

        stats.put("recentActivities", activityLogRepository.findTop20ByOrderByCreatedAtDesc()
                .stream().map(com.realestate.dto.ActivityLogDto::fromEntity).toList());

        return new DashboardStatsDto(stats);
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getOwnerDashboardStats(User owner) {
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalProperties", propertyRepository.countByOwner(owner));
        stats.put("availableProperties", propertyRepository.countByOwnerAndStatus(owner, PropertyStatus.AVAILABLE));
        stats.put("pendingApprovals", propertyRepository.countByOwnerAndApprovalStatus(owner, ApprovalStatus.PENDING));
        stats.put("underOfferProperties", propertyRepository.countByOwnerAndStatus(owner, PropertyStatus.UNDER_OFFER));
        stats.put("soldProperties", propertyRepository.countByOwnerAndStatus(owner, PropertyStatus.SOLD));

        stats.put("totalBookings", bookingRepository.countByOwner(owner));
        stats.put("pendingBookings", bookingRepository.countByOwnerAndStatus(owner, BookingStatus.PENDING));
        stats.put("inProgressDeals", bookingRepository.countByOwnerAndStatus(owner, BookingStatus.IN_PROGRESS));
        stats.put("completedDeals", bookingRepository.countByOwnerAndStatus(owner, BookingStatus.COMPLETED));

        stats.put("pendingVisits", visitRepository.countByOwnerAndStatus(owner, VisitStatus.PENDING));
        stats.put("acceptedVisits", visitRepository.countByOwnerAndStatus(owner, VisitStatus.ACCEPTED));

        return new DashboardStatsDto(stats);
    }

    @Transactional(readOnly = true)
    public DashboardStatsDto getCustomerDashboardStats(User customer) {
        Map<String, Object> stats = new HashMap<>();

        stats.put("totalBookings", bookingRepository.countByCustomer(customer));
        stats.put("pendingBookings", bookingRepository.countByCustomerAndStatus(customer, BookingStatus.PENDING));
        stats.put("inProgressDeals", bookingRepository.countByCustomerAndStatus(customer, BookingStatus.IN_PROGRESS));
        stats.put("completedDeals", bookingRepository.countByCustomerAndStatus(customer, BookingStatus.COMPLETED));

        stats.put("totalVisits", visitRepository.countByCustomerAndStatus(customer, VisitStatus.PENDING) +
                visitRepository.countByCustomerAndStatus(customer, VisitStatus.ACCEPTED));
        stats.put("upcomingVisits", visitRepository.findByCustomerAndPreferredDateGreaterThanEqual(customer, LocalDate.now()).size());

        stats.put("favouritesCount", favouriteRepository.countByUser(customer));
        stats.put("unreadNotifications", notificationRepository.countByRecipientAndIsReadFalse(customer));

        return new DashboardStatsDto(stats);
    }
}
