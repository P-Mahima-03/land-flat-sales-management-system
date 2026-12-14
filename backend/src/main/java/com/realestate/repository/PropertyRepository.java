package com.realestate.repository;

import com.realestate.entity.Property;
import com.realestate.entity.User;
import com.realestate.enums.ApprovalStatus;
import com.realestate.enums.PropertyStatus;
import com.realestate.enums.PropertyType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long>, JpaSpecificationExecutor<Property> {

    Page<Property> findByApprovalStatus(ApprovalStatus approvalStatus, Pageable pageable);

    Page<Property> findByOwner(User owner, Pageable pageable);

    Page<Property> findByOwnerAndApprovalStatus(User owner, ApprovalStatus approvalStatus, Pageable pageable);

    Page<Property> findByApprovalStatusAndStatus(ApprovalStatus approvalStatus, PropertyStatus status, Pageable pageable);

    Page<Property> findByPropertyTypeAndApprovalStatusAndStatus(PropertyType propertyType, ApprovalStatus approvalStatus, PropertyStatus status, Pageable pageable);

    List<Property> findTop6ByApprovalStatusAndStatusOrderByCreatedAtDesc(ApprovalStatus approvalStatus, PropertyStatus status);

    List<Property> findByFeaturedTrueAndApprovalStatusAndStatus(ApprovalStatus approvalStatus, PropertyStatus status);

    long countByPropertyType(PropertyType propertyType);

    long countByStatus(PropertyStatus status);

    long countByApprovalStatus(ApprovalStatus approvalStatus);

    long countByOwner(User owner);

    long countByOwnerAndStatus(User owner, PropertyStatus status);

    long countByOwnerAndApprovalStatus(User owner, ApprovalStatus approvalStatus);

    @Query("SELECT p FROM Property p WHERE p.approvalStatus = 'APPROVED' AND p.status = 'AVAILABLE' " +
           "AND (:type IS NULL OR p.propertyType = :type) " +
           "AND (:location IS NULL OR LOWER(p.location) LIKE LOWER(CONCAT('%', :location, '%')) OR LOWER(p.address) LIKE LOWER(CONCAT('%', :location, '%'))) " +
           "AND (:minPrice IS NULL OR p.price >= :minPrice) " +
           "AND (:maxPrice IS NULL OR p.price <= :maxPrice)")
    Page<Property> searchProperties(
            @Param("type") PropertyType type,
            @Param("location") String location,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            Pageable pageable
    );
}
