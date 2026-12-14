package com.realestate.repository;

import com.realestate.entity.ActivityLog;
import com.realestate.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    Page<ActivityLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
    List<ActivityLog> findTop20ByOrderByCreatedAtDesc();
    Page<ActivityLog> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
}
