package com.realestate.repository;

import com.realestate.entity.FlatDetails;
import com.realestate.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FlatDetailsRepository extends JpaRepository<FlatDetails, Long> {
    Optional<FlatDetails> findByProperty(Property property);
}
