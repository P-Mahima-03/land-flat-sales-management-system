package com.realestate.repository;

import com.realestate.entity.FlatDetails;
import com.realestate.entity.LandDetails;
import com.realestate.entity.Property;
import com.realestate.enums.ApprovalStatus;
import com.realestate.enums.PropertyStatus;
import com.realestate.enums.PropertyType;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

import com.realestate.util.SearchValidation;
import java.util.Locale;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

public class PropertySpecification {

    public static Specification<Property> filter(
            PropertyType type,
            String location,
            String state,
            String city,
            String district,
            String pinCode,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            BigDecimal minArea,
            BigDecimal maxArea,
            Integer bhk,
            PropertyStatus status,
            ApprovalStatus approvalStatus
    ) {
        return (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            // Status filter (default to AVAILABLE for public search)
            if (status != null) {
                predicates.add(cb.equal(root.get("status"), status));
            }

            // Approval status filter (default to APPROVED for public search)
            if (approvalStatus != null) {
                predicates.add(cb.equal(root.get("approvalStatus"), approvalStatus));
            }

            // Property type filter (LAND or FLAT)
            if (type != null) {
                predicates.add(cb.equal(root.get("propertyType"), type));
            }

            // Free-text location keyword search: matches locality, city, district, state, pinCode, or title
            if (location != null && !location.trim().isEmpty()) {
                String rawTerm = location.trim().toLowerCase(Locale.ROOT);
                String term = SearchValidation.literalPattern(location);

                List<Predicate> orMatches = new ArrayList<>();
                orMatches.add(cb.like(cb.lower(root.get("location")), term, '!'));
                orMatches.add(cb.like(cb.lower(cb.coalesce(root.get("city"), "")), term, '!'));
                orMatches.add(cb.like(cb.lower(cb.coalesce(root.get("district"), "")), term, '!'));
                orMatches.add(cb.like(cb.lower(cb.coalesce(root.get("state"), "")), term, '!'));
                orMatches.add(cb.like(cb.lower(cb.coalesce(root.get("pinCode"), "")), term, '!'));
                orMatches.add(cb.like(cb.lower(root.get("title")), term, '!'));

                // Support popular Indian city aliases (e.g. Bengaluru <-> Bangalore, Gurugram <-> Gurgaon, etc.)
                if (rawTerm.contains("bengaluru")) {
                    orMatches.add(cb.like(cb.lower(cb.coalesce(root.get("city"), "")), "%bangalore%"));
                    orMatches.add(cb.like(cb.lower(root.get("location")), "%bangalore%"));
                } else if (rawTerm.contains("bangalore")) {
                    orMatches.add(cb.like(cb.lower(cb.coalesce(root.get("city"), "")), "%bengaluru%"));
                    orMatches.add(cb.like(cb.lower(root.get("location")), "%bengaluru%"));
                } else if (rawTerm.contains("gurugram")) {
                    orMatches.add(cb.like(cb.lower(cb.coalesce(root.get("city"), "")), "%gurgaon%"));
                } else if (rawTerm.contains("gurgaon")) {
                    orMatches.add(cb.like(cb.lower(cb.coalesce(root.get("city"), "")), "%gurugram%"));
                }

                predicates.add(cb.or(orMatches.toArray(new Predicate[0])));
            }

            // Explicit state filter
            if (state != null && !state.trim().isEmpty()) {
                predicates.add(cb.like(cb.lower(root.get("state")), SearchValidation.literalPattern(state), '!'));
            }

            // Explicit city filter
            if (city != null && !city.trim().isEmpty()) {
                String term = SearchValidation.literalPattern(city);
                predicates.add(cb.or(
                        cb.like(cb.lower(cb.coalesce(root.get("city"), "")), term, '!'),
                        cb.like(cb.lower(root.get("location")), term, '!')
                ));
            }

            // Explicit district filter
            if (district != null && !district.trim().isEmpty()) {
                predicates.add(cb.like(cb.lower(cb.coalesce(root.get("district"), "")), SearchValidation.literalPattern(district), '!'));
            }

            // Explicit PIN code filter
            if (pinCode != null && !pinCode.trim().isEmpty()) {
                predicates.add(cb.like(root.get("pinCode"), SearchValidation.literalPattern(pinCode), '!'));
            }

            // Price range filter
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("price"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("price"), maxPrice));
            }

            // Area and BHK filters (joins handled specifically by property type)
            if (type == PropertyType.LAND) {
                if (minArea != null || maxArea != null) {
                    Join<Property, LandDetails> landJoin = root.join("landDetails", JoinType.LEFT);
                    if (minArea != null) {
                        predicates.add(cb.greaterThanOrEqualTo(landJoin.get("landArea"), minArea));
                    }
                    if (maxArea != null) {
                        predicates.add(cb.lessThanOrEqualTo(landJoin.get("landArea"), maxArea));
                    }
                }
            } else if (type == PropertyType.FLAT) {
                if (minArea != null || maxArea != null || bhk != null) {
                    Join<Property, FlatDetails> flatJoin = root.join("flatDetails", JoinType.LEFT);
                    if (minArea != null) {
                        predicates.add(cb.greaterThanOrEqualTo(flatJoin.get("totalAreaSqFt"), minArea));
                    }
                    if (maxArea != null) {
                        predicates.add(cb.lessThanOrEqualTo(flatJoin.get("totalAreaSqFt"), maxArea));
                    }
                    if (bhk != null) {
                        predicates.add(bhk == 4 ? cb.greaterThanOrEqualTo(flatJoin.<Integer>get("bhk"), 4) : cb.equal(flatJoin.get("bhk"), bhk));
                    }
                }
            } else {
                if (minArea != null || maxArea != null || bhk != null) {
                    Join<Property, LandDetails> landJoin = root.join("landDetails", JoinType.LEFT);
                    Join<Property, FlatDetails> flatJoin = root.join("flatDetails", JoinType.LEFT);

                    if (minArea != null) {
                        predicates.add(cb.or(
                                cb.greaterThanOrEqualTo(landJoin.get("landArea"), minArea),
                                cb.greaterThanOrEqualTo(flatJoin.get("totalAreaSqFt"), minArea)
                        ));
                    }
                    if (maxArea != null) {
                        predicates.add(cb.or(
                                cb.lessThanOrEqualTo(landJoin.get("landArea"), maxArea),
                                cb.lessThanOrEqualTo(flatJoin.get("totalAreaSqFt"), maxArea)
                        ));
                    }
                    if (bhk != null) {
                        predicates.add(bhk == 4 ? cb.greaterThanOrEqualTo(flatJoin.<Integer>get("bhk"), 4) : cb.equal(flatJoin.get("bhk"), bhk));
                    }
                }
            }

            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
}
