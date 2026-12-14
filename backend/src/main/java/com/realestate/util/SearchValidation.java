package com.realestate.util;

import com.realestate.exception.BadRequestException;
import com.realestate.enums.PropertyType;
import java.math.BigDecimal;
import java.util.Locale;

public final class SearchValidation {
    private SearchValidation() {}

    public static void pagination(int page, int size) {
        if (page < 0 || page > 100000 || size < 1 || size > 100) {
            throw new BadRequestException("Page must be between 0 and 100000 and size between 1 and 100");
        }
    }

    public static void range(String label, BigDecimal min, BigDecimal max) {
        if ((min != null && min.signum() < 0) || (max != null && max.signum() < 0)) {
            throw new BadRequestException(label + " must not be negative");
        }
        if (min != null && max != null && min.compareTo(max) > 0) {
            throw new BadRequestException("Minimum " + label + " must not exceed maximum " + label);
        }
    }

    public static void bedrooms(Integer bhk, PropertyType type) {
        if (bhk != null && (bhk < 1 || bhk > 30 || type == PropertyType.LAND)) {
            throw new BadRequestException("Bedrooms must be between 1 and 30 and apply only to flats");
        }
    }

    public static void text(String value, int maxLength) {
        if (value != null && value.length() > maxLength) {
            throw new BadRequestException("Search text exceeds " + maxLength + " characters");
        }
    }

    public static String literalPattern(String value) {
        return "%" + value.trim().toLowerCase(Locale.ROOT)
                .replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
    }
}
