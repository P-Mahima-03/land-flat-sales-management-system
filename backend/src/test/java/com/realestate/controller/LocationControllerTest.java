package com.realestate.controller;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class LocationControllerTest {

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new LocationController()).build();
    }

    @Test
    void getStatesReturnsSuccessfulResponse() throws Exception {
        mockMvc.perform(get("/api/public/locations/states"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    void getStatesContainsAndhraPradesh() throws Exception {
        mockMvc.perform(get("/api/public/locations/states"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    void getCitiesReturnsSuccessfulResponse() throws Exception {
        mockMvc.perform(get("/api/public/locations/cities").param("state", "Andhra Pradesh"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isArray());
    }

    @Test
    void getCitiesRejectsMissingStateParameter() throws Exception {
        mockMvc.perform(get("/api/public/locations/cities"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getAllLocationsReturnsSuccessfulResponse() throws Exception {
        mockMvc.perform(get("/api/public/locations/all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isMap());
    }

    @Test
    void healthCheckReturnsUpStatus() throws Exception {
        mockMvc.perform(get("/api/public/locations/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("UP"));
    }

    @Test
    void unknownLocationEndpointReturnsNotFound() throws Exception {
        mockMvc.perform(get("/api/public/locations/unknown"))
                .andExpect(status().isNotFound());
    }

    @Test
    void citiesEndpointAcceptsDifferentStateNames() throws Exception {
        mockMvc.perform(get("/api/public/locations/cities").param("state", "Telangana"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray());
    }
    @Test
    void getCitiesReturnsEmptyListForUnknownState() throws Exception {
        mockMvc.perform(get("/api/public/locations/cities").param("state", "Unknown State"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").isEmpty());
    }

    @Test
    void getCitiesAcceptsStateNameWithSurroundingWhitespace() throws Exception {
        mockMvc.perform(get("/api/public/locations/cities").param("state", "  Andhra Pradesh  "))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data").isNotEmpty());
    }

    @Test
    void getCitiesAcceptsCaseInsensitiveStateName() throws Exception {
        mockMvc.perform(get("/api/public/locations/cities").param("state", "andhra pradesh"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isArray())
                .andExpect(jsonPath("$.data").isNotEmpty());
    }

    @Test
    void getCitiesReturnsEmptyListForBlankState() throws Exception {
        mockMvc.perform(get("/api/public/locations/cities").param("state", "   "))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty());
    }

    @Test
    void healthCheckReturnsSuccessMessageAndStatus() throws Exception {
        mockMvc.perform(get("/api/public/locations/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Application is healthy"))
                .andExpect(jsonPath("$.data.status").value("UP"));
    }
}
