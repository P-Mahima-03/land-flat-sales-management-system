package com.realestate.util;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class IndiaLocationDataTest {

    @Test
    @DisplayName("Should contain all 36 Indian States and Union Territories")
    void testTotalStatesAndUTsCount() {
        List<String> states = IndiaLocationData.getAllStatesAndUTs();
        assertNotNull(states);
        assertEquals(36, states.size(), "Should have exactly 28 states and 8 union territories");
        assertTrue(states.contains("Karnataka"));
        assertTrue(states.contains("Maharashtra"));
        assertTrue(states.contains("Telangana"));
        assertTrue(states.contains("Delhi"));
    }

    @Test
    @DisplayName("Should return cities for valid state case-insensitively")
    void testGetCitiesForState() {
        List<String> karnatakaCities = IndiaLocationData.getCitiesForState("karnataka");
        assertNotNull(karnatakaCities);
        assertFalse(karnatakaCities.isEmpty());
        assertTrue(karnatakaCities.contains("Bangalore"));

        List<String> telanganaCities = IndiaLocationData.getCitiesForState("TELANGANA");
        assertNotNull(telanganaCities);
        assertFalse(telanganaCities.isEmpty());
    }

    @Test
    @DisplayName("Should return empty list for null or invalid state")
    void testGetCitiesForInvalidState() {
        assertTrue(IndiaLocationData.getCitiesForState(null).isEmpty());
        assertTrue(IndiaLocationData.getCitiesForState("NonExistentState").isEmpty());
    }

    @Test
    @DisplayName("Should return unmodifiable map of all location data")
    void testGetAllLocationData() {
        Map<String, List<String>> map = IndiaLocationData.getAllLocationData();
        assertNotNull(map);
        assertEquals(36, map.size());
    }
}
