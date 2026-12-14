package com.realestate.repository;

import com.realestate.entity.RegistrationStageHistory;
import com.realestate.entity.RegistrationTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RegistrationStageHistoryRepository extends JpaRepository<RegistrationStageHistory, Long> {
    List<RegistrationStageHistory> findByRegistrationTrackingOrderByTimestampAsc(RegistrationTracking registrationTracking);
}
