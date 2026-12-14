package com.realestate.repository;

import com.realestate.entity.LandDetails;
import com.realestate.entity.Property;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LandDetailsRepository extends JpaRepository<LandDetails, Long> {
    Optional<LandDetails> findByProperty(Property property);
}
