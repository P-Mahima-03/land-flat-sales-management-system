package com.realestate.controller;

import com.realestate.dto.BookingResponseDto;
import com.realestate.service.AuthService;
import com.realestate.service.BookingService;
import com.realestate.security.JwtUtils;
import com.realestate.security.CustomUserDetailsService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.data.domain.PageImpl;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import java.util.Collections;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(BookingController.class)
@AutoConfigureMockMvc(addFilters = false)
class BookingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private BookingService bookingService;

    @MockBean
    private AuthService authService;

    @MockBean
    private JwtUtils jwtUtils;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void createBookingRejectsMissingPropertyId() throws Exception {
        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getMyBookingsReturnsSuccessfulResponse() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(new com.realestate.entity.User());
        when(bookingService.getCustomerBookings(any(), any()))
                .thenReturn(new PageImpl<>(Collections.emptyList()));

        mockMvc.perform(get("/api/bookings/my-bookings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void getOwnerBookingsReturnsSuccessfulResponse() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(new com.realestate.entity.User());
        when(bookingService.getOwnerBookings(any(), any()))
                .thenReturn(new PageImpl<>(Collections.emptyList()));

        mockMvc.perform(get("/api/bookings/owner-bookings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void getBookingByIdReturnsSuccessfulResponse() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(new com.realestate.entity.User());
        when(bookingService.getBookingById(eq(1L), any())).thenReturn(null);

        mockMvc.perform(get("/api/bookings/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void updateBookingStatusRejectsMissingStatus() throws Exception {
        mockMvc.perform(put("/api/bookings/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createBookingRejectsUnauthenticatedUser() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(post("/api/bookings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"propertyId\":1}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void getMyBookingsRejectsUnauthenticatedUser() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(get("/api/bookings/my-bookings"))
                .andExpect(status().isForbidden());
    }

    @Test
    void updateBookingStatusRejectsUnauthenticatedUser() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(put("/api/bookings/1/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CONFIRMED\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createBookingRejectsZeroOfferPrice() throws Exception {
        mockMvc.perform(post("/api/bookings")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "propertyId": 1,
                          "offerPrice": 0
                        }
                        """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createBookingRejectsNegativeTokenAmount() throws Exception {
        mockMvc.perform(post("/api/bookings")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "propertyId": 1,
                          "tokenAmount": -100
                        }
                        """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void createBookingRejectsCustomerNoteExceedingLimit() throws Exception {
        String longNote = "a".repeat(501);
        String request = "{\"propertyId\":1,\"customerNote\":\""
                + longNote + "\"}";

        mockMvc.perform(post("/api/bookings")
                .contentType(MediaType.APPLICATION_JSON)
                .content(request))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updateBookingStatusRejectsUnknownStatus() throws Exception {
        mockMvc.perform(put("/api/bookings/1/status")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {
                          "status": "NOT_A_STATUS"
                        }
                        """))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getBookingByIdRejectsUnauthenticatedUser() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(get("/api/bookings/1"))
                .andExpect(status().isForbidden());
    }

    @Test
    void getOwnerBookingsRejectsUnauthenticatedUser() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(get("/api/bookings/owner-bookings"))
                .andExpect(status().isForbidden());
    }
}