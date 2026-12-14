package com.realestate.repository;

import com.realestate.entity.Booking;
import com.realestate.entity.Property;
import com.realestate.entity.User;
import com.realestate.enums.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingReference(String bookingReference);

    Page<Booking> findByCustomer(User customer, Pageable pageable);

    Page<Booking> findByOwner(User owner, Pageable pageable);

    Page<Booking> findByProperty(Property property, Pageable pageable);

    List<Booking> findByPropertyAndStatusIn(Property property, Collection<BookingStatus> statuses);

    boolean existsByPropertyAndStatusIn(Property property, Collection<BookingStatus> statuses);

    boolean existsByPropertyAndCustomerAndStatusIn(Property property, User customer, Collection<BookingStatus> statuses);

    long countByStatus(BookingStatus status);

    long countByOwner(User owner);

    long countByOwnerAndStatus(User owner, BookingStatus status);

    long countByCustomer(User customer);

    long countByCustomerAndStatus(User customer, BookingStatus status);

    List<Booking> findByPropertyAndStatus(Property property, BookingStatus status);
}
