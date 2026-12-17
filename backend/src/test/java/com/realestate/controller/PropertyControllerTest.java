package com.realestate.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.realestate.dto.PropertyResponseDto;
import com.realestate.entity.User;
import com.realestate.service.AuthService;
import com.realestate.service.PropertyService;
import com.realestate.security.JwtUtils;
import com.realestate.security.CustomUserDetailsService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.util.Collections;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(PropertyController.class)
@AutoConfigureMockMvc(addFilters = false)
class PropertyControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private PropertyService propertyService;

    @MockBean
    private AuthService authService;

    @MockBean
    private JwtUtils jwtUtils;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void searchPropertiesReturnsSuccessfulResponse() throws Exception {
        when(propertyService.searchProperties(
                any(), any(), any(), any(), any(), any(),
                any(), any(), any(), any(), anyInt(), any(), any()
        )).thenReturn(new PageImpl<>(Collections.emptyList()));

        mockMvc.perform(get("/api/properties"))
                .andExpect(status().isOk());
    }

    @Test
    void searchPropertiesRejectsInvalidPagination() throws Exception {
        mockMvc.perform(get("/api/properties").param("page", "-1"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void searchPropertiesRejectsInvalidPriceRange() throws Exception {
        mockMvc.perform(get("/api/properties")
                        .param("minPrice", "500000")
                        .param("maxPrice", "100000"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getPropertyByIdReturnsSuccessfulResponse() throws Exception {
        when(propertyService.getPropertyById(eq(1L), any()))
                .thenReturn(null);

        mockMvc.perform(get("/api/properties/1"))
                .andExpect(status().isOk());
    }

    @Test
    void createPropertyRejectsUnauthenticatedUser() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(post("/api/properties")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updatePropertyRejectsUnauthenticatedUser() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(put("/api/properties/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deletePropertyRejectsUnauthenticatedUser() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(delete("/api/properties/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    void toggleFavouriteRejectsUnauthenticatedUser() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(post("/api/properties/1/favourite"))
                .andExpect(status().isForbidden());
    }
    @Test
    void searchPropertiesRejectsInvalidAreaRange() throws Exception {
        mockMvc.perform(get("/api/properties")
                        .param("minArea", "2000")
                        .param("maxArea", "500"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void searchPropertiesRejectsInvalidBedroomCount() throws Exception {
        mockMvc.perform(get("/api/properties")
                        .param("bhk", "0"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void searchPropertiesRejectsOversizedLocation() throws Exception {
        mockMvc.perform(get("/api/properties")
                        .param("location", "A".repeat(151)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void searchPropertiesAppliesAscendingPriceSort() throws Exception {
        when(propertyService.searchProperties(
                any(), any(), any(), any(), any(), any(),
                any(), any(), any(), any(), anyInt(), any(), any()
        )).thenReturn(new PageImpl<>(Collections.emptyList()));

        mockMvc.perform(get("/api/properties")
                        .param("sortBy", "price_asc"))
                .andExpect(status().isOk());

        verify(propertyService).searchProperties(
                isNull(), isNull(), isNull(), isNull(), isNull(), isNull(),
                isNull(), isNull(), isNull(), isNull(), isNull(),
                argThat(pageable ->
                        pageable.getSort().getOrderFor("price") != null
                                && pageable.getSort().getOrderFor("price").isAscending()),
                isNull()
        );
    }
}

