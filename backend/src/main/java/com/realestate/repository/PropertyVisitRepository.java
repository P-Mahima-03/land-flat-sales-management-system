package com.realestate.repository;

import com.realestate.entity.Property;
import com.realestate.entity.PropertyVisit;
import com.realestate.entity.User;
import com.realestate.enums.VisitStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface PropertyVisitRepository extends JpaRepository<PropertyVisit, Long> {

    Page<PropertyVisit> findByCustomer(User customer, Pageable pageable);

    Page<PropertyVisit> findByOwner(User owner, Pageable pageable);

    Page<PropertyVisit> findByProperty(Property property, Pageable pageable);

    List<PropertyVisit> findByCustomerAndStatus(User customer, VisitStatus status);

    List<PropertyVisit> findByCustomerAndPreferredDateGreaterThanEqual(User customer, LocalDate date);

    long countByOwnerAndStatus(User owner, VisitStatus status);

    long countByCustomerAndStatus(User customer, VisitStatus status);

    long countByStatus(VisitStatus status);
}
