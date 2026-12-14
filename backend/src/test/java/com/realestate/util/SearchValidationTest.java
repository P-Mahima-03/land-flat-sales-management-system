package com.realestate.util;

import com.realestate.enums.PropertyType;
import com.realestate.exception.BadRequestException;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import static org.junit.jupiter.api.Assertions.*;

class SearchValidationTest {
    @Test void acceptsBoundedPages() {
        assertDoesNotThrow(() -> SearchValidation.pagination(0, 100));
        assertThrows(BadRequestException.class, () -> SearchValidation.pagination(-1, 10));
        assertThrows(BadRequestException.class, () -> SearchValidation.pagination(0, 101));
        assertThrows(BadRequestException.class, () -> SearchValidation.pagination(0, 0));
    }
    @Test void checksRanges() {
        assertDoesNotThrow(() -> SearchValidation.range("price", BigDecimal.ZERO, null));
        assertThrows(BadRequestException.class, () -> SearchValidation.range("price", BigDecimal.TEN, BigDecimal.ONE));
        assertThrows(BadRequestException.class, () -> SearchValidation.range("area", null, BigDecimal.valueOf(-1)));
    }
    @Test void checksBedroomFilters() {
        assertDoesNotThrow(() -> SearchValidation.bedrooms(3, PropertyType.FLAT));
        assertThrows(BadRequestException.class, () -> SearchValidation.bedrooms(3, PropertyType.LAND));
        assertThrows(BadRequestException.class, () -> SearchValidation.bedrooms(0, null));
    }
    @Test void escapesWildcards() {
        assertEquals("%a!_b!%!!%", SearchValidation.literalPattern(" A_B%! "));
    }
    @Test void limitsText() {
        assertDoesNotThrow(() -> SearchValidation.text(null, 10));
        assertThrows(BadRequestException.class, () -> SearchValidation.text("12345", 4));
    }
}
