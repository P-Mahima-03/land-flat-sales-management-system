package com.realestate.controller;

import com.realestate.entity.User;
import com.realestate.service.AuthService;
import com.realestate.service.NotificationService;
import com.realestate.security.JwtUtils;
import com.realestate.security.CustomUserDetailsService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(NotificationController.class)
@AutoConfigureMockMvc(addFilters = false)
class NotificationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private NotificationService notificationService;

    @MockBean
    private AuthService authService;

    @MockBean
    private JwtUtils jwtUtils;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

    @Test
    void getNotificationsReturnsSuccessfulResponse() throws Exception {
        User user = new User();
        when(authService.getCurrentAuthenticatedUser()).thenReturn(user);
        when(notificationService.getUserNotifications(eq(user), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 15), 0));

        mockMvc.perform(get("/api/notifications"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.message").value("Notifications retrieved"));
    }

    @Test
    void getNotificationsSupportsPagination() throws Exception {
        User user = new User();
        when(authService.getCurrentAuthenticatedUser()).thenReturn(user);
        when(notificationService.getUserNotifications(eq(user), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(2, 5), 0));

        mockMvc.perform(get("/api/notifications?page=2&size=5"))
                .andExpect(status().isOk());

        verify(notificationService).getUserNotifications(eq(user), eq(PageRequest.of(2, 5)));
    }

    @Test
    void getUnreadCountReturnsSuccessfulResponse() throws Exception {
        User user = new User();
        when(authService.getCurrentAuthenticatedUser()).thenReturn(user);
        when(notificationService.getUnreadCount(user)).thenReturn(3L);

        mockMvc.perform(get("/api/notifications/unread-count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").value(3));
    }

    @Test
    void markAsReadReturnsSuccessfulResponse() throws Exception {
        User user = new User();
        when(authService.getCurrentAuthenticatedUser()).thenReturn(user);

        mockMvc.perform(put("/api/notifications/10/read"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(notificationService).markAsRead(10L, user);
    }

    @Test
    void markAllAsReadReturnsSuccessfulResponse() throws Exception {
        User user = new User();
        when(authService.getCurrentAuthenticatedUser()).thenReturn(user);

        mockMvc.perform(put("/api/notifications/read-all"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(notificationService).markAllAsRead(user);
    }

    @Test
    void getNotificationsReturnsUnauthorizedWhenUserIsMissing() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(get("/api/notifications"))
                .andExpect(status().isForbidden());
    }

    @Test
    void getUnreadCountReturnsUnauthorizedWhenUserIsMissing() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(get("/api/notifications/unread-count"))
                .andExpect(status().isForbidden());
    }

    @Test
    void markAsReadReturnsUnauthorizedWhenUserIsMissing() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(put("/api/notifications/10/read"))
                .andExpect(status().isForbidden());
    }

    @Test
    void markAllAsReadReturnsUnauthorizedWhenUserIsMissing() throws Exception {
        when(authService.getCurrentAuthenticatedUser()).thenReturn(null);

        mockMvc.perform(put("/api/notifications/read-all"))
                .andExpect(status().isForbidden());
    }
    @Test
    void getNotificationsUsesDefaultPaginationWhenParametersAreMissing() throws Exception {
        User user = new User();
        when(authService.getCurrentAuthenticatedUser()).thenReturn(user);
        when(notificationService.getUserNotifications(eq(user), any(PageRequest.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 15), 0));

        mockMvc.perform(get("/api/notifications"))
                .andExpect(status().isOk());

        verify(notificationService).getUserNotifications(eq(user), eq(PageRequest.of(0, 15)));
    }

    @Test
    void getUnreadCountReturnsZeroWhenThereAreNoUnreadNotifications() throws Exception {
        User user = new User();
        when(authService.getCurrentAuthenticatedUser()).thenReturn(user);
        when(notificationService.getUnreadCount(user)).thenReturn(0L);

        mockMvc.perform(get("/api/notifications/unread-count"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data").value(0));
    }

    @Test
    void markAsReadPassesRequestedNotificationIdAndAuthenticatedUser() throws Exception {
        User user = new User();
        when(authService.getCurrentAuthenticatedUser()).thenReturn(user);

        mockMvc.perform(put("/api/notifications/42/read"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Notification marked as read"));

        verify(notificationService).markAsRead(42L, user);
    }
}

