package com.realestate.repository;

import com.realestate.entity.Favourite;
import com.realestate.entity.Property;
import com.realestate.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FavouriteRepository extends JpaRepository<Favourite, Long> {
    Page<Favourite> findByUser(User user, Pageable pageable);
    Optional<Favourite> findByUserAndProperty(User user, Property property);
    boolean existsByUserAndProperty(User user, Property property);
    void deleteByUserAndProperty(User user, Property property);
    long countByUser(User user);
}
