package com.realestate.repository;

import com.realestate.entity.Booking;
import com.realestate.entity.RegistrationTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RegistrationTrackingRepository extends JpaRepository<RegistrationTracking, Long> {
    Optional<RegistrationTracking> findByBooking(Booking booking);
    Optional<RegistrationTracking> findByBookingId(Long bookingId);
}
