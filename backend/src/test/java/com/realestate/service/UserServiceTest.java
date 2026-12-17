package com.realestate.service;

import com.realestate.dto.ActivityLogDto;
import com.realestate.dto.UserDto;
import com.realestate.entity.ActivityLog;
import com.realestate.entity.User;
import com.realestate.enums.NotificationType;
import com.realestate.enums.Role;
import com.realestate.enums.UserStatus;
import com.realestate.exception.BadRequestException;
import com.realestate.exception.ResourceNotFoundException;
import com.realestate.repository.ActivityLogRepository;
import com.realestate.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock private UserRepository userRepository;
    @Mock private ActivityLogRepository activityLogRepository;
    @Mock private NotificationService notificationService;

    @InjectMocks
    private UserService userService;

    private User createUser(Long id, Role role, String email) {
        User user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setFullName("Test User");
        user.setPhone("9876543210");
        user.setRole(role);
        user.setStatus(UserStatus.ACTIVE);
        return user;
    }

    @Test
    void getByEmailReturnsMatchingUser() {
        User user = createUser(1L, Role.ROLE_CUSTOMER, "customer@test.com");
        when(userRepository.findByEmail(user.getEmail())).thenReturn(Optional.of(user));

        assertSame(user, userService.getByEmail(user.getEmail()));
    }

    @Test
    void getByEmailRejectsUnknownEmail() {
        when(userRepository.findByEmail("missing@test.com")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                () -> userService.getByEmail("missing@test.com"));
    }

    @Test
    void getByIdReturnsMatchingUser() {
        User user = createUser(2L, Role.ROLE_OWNER, "owner@test.com");
        when(userRepository.findById(2L)).thenReturn(Optional.of(user));

        assertSame(user, userService.getById(2L));
    }

    @Test
    void getByIdRejectsUnknownId() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> userService.getById(99L));
    }

    @Test
    void getAllUsersMapsEntitiesToDtos() {
        User user = createUser(3L, Role.ROLE_CUSTOMER, "customer@test.com");
        Pageable pageable = PageRequest.of(0, 10);
        Page<User> users = new PageImpl<>(List.of(user));

        when(userRepository.findAll(pageable)).thenReturn(users);

        Page<UserDto> result = userService.getAllUsers(pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals("customer@test.com", result.getContent().get(0).getEmail());
        assertEquals(Role.ROLE_CUSTOMER, result.getContent().get(0).getRole());
    }

    @Test
    void getUsersByRoleFiltersAndMapsUsers() {
        User user = createUser(4L, Role.ROLE_OWNER, "owner@test.com");
        Pageable pageable = PageRequest.of(0, 5);

        when(userRepository.findByRole(Role.ROLE_OWNER, pageable))
                .thenReturn(new PageImpl<>(List.of(user)));

        Page<UserDto> result = userService.getUsersByRole(Role.ROLE_OWNER, pageable);

        assertEquals(1, result.getTotalElements());
        assertEquals(Role.ROLE_OWNER, result.getContent().get(0).getRole());
    }

    @Test
    void updateUserStatusUpdatesLogsAndNotifiesUser() {
        User user = createUser(5L, Role.ROLE_CUSTOMER, "customer@test.com");
        User admin = createUser(1L, Role.ROLE_ADMIN, "admin@test.com");

        when(userRepository.findById(5L)).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(user);

        UserDto result = userService.updateUserStatus(5L, UserStatus.SUSPENDED, admin);

        assertEquals(UserStatus.SUSPENDED, user.getStatus());
        assertEquals(UserStatus.SUSPENDED, result.getStatus());

        verify(activityLogRepository).save(argThat(log ->
                log.getUser() == admin &&
                log.getAction().equals("UPDATE_USER_STATUS") &&
                log.getDetails().contains("SUSPENDED")
        ));

        verify(notificationService).createNotification(
                user,
                "Account Status Updated",
                "Your account status has been changed to: SUSPENDED",
                NotificationType.ACCOUNT,
                user.getId(),
                "USER"
        );
    }

    @Test
    void updateUserStatusRejectsAdminChangingOwnStatus() {
        User admin = createUser(1L, Role.ROLE_ADMIN, "admin@test.com");
        when(userRepository.findById(1L)).thenReturn(Optional.of(admin));

        assertThrows(BadRequestException.class,
                () -> userService.updateUserStatus(1L, UserStatus.SUSPENDED, admin));

        verify(userRepository, never()).save(any());
        verify(notificationService, never()).createNotification(
                any(), anyString(), anyString(), any(), any(), anyString()
        );
    }

    @Test
    void updateProfileChangesOnlyProvidedFieldsAndLogsActivity() {
        User user = createUser(6L, Role.ROLE_CUSTOMER, "customer@test.com");

        UserDto update = new UserDto();
        update.setFullName("Updated Name");
        update.setPhone("9123456780");
        update.setAddress("Guntur");
        update.setProfileImageUrl("https://example.com/profile.png");

        when(userRepository.findById(6L)).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(user);

        UserDto result = userService.updateProfile(6L, update);

        assertEquals("Updated Name", user.getFullName());
        assertEquals("9123456780", user.getPhone());
        assertEquals("Guntur", user.getAddress());
        assertEquals("https://example.com/profile.png", user.getProfileImageUrl());
        assertEquals("Updated Name", result.getFullName());

        verify(activityLogRepository).save(argThat(log ->
                log.getUser() == user && log.getAction().equals("UPDATE_PROFILE")
        ));
    }

    @Test
    void updateProfilePreservesFieldsWhenUpdateValuesAreNull() {
        User user = createUser(7L, Role.ROLE_CUSTOMER, "customer@test.com");
        user.setAddress("Existing Address");

        when(userRepository.findById(7L)).thenReturn(Optional.of(user));
        when(userRepository.save(user)).thenReturn(user);

        UserDto result = userService.updateProfile(7L, new UserDto());

        assertEquals("Test User", result.getFullName());
        assertEquals("9876543210", result.getPhone());
        assertEquals("Existing Address", result.getAddress());
        verify(activityLogRepository).save(any(ActivityLog.class));
    }

    @Test
    void logActivityPersistsActivityDetails() {
        User user = createUser(8L, Role.ROLE_CUSTOMER, "customer@test.com");

        userService.logActivity(user, "LOGIN", "User logged in", "127.0.0.1");

        verify(activityLogRepository).save(argThat(log ->
                log.getUser() == user &&
                log.getAction().equals("LOGIN") &&
                log.getDetails().equals("User logged in") &&
                log.getIpAddress().equals("127.0.0.1")
        ));
    }

    @Test
    void getRecentActivitiesMapsActivityEntitiesToDtos() {
        User user = createUser(9L, Role.ROLE_CUSTOMER, "customer@test.com");
        ActivityLog log = new ActivityLog(user, "LOGIN", "Signed in", "127.0.0.1");
        log.setId(100L);

        when(activityLogRepository.findTop20ByOrderByCreatedAtDesc())
                .thenReturn(List.of(log));

        List<ActivityLogDto> result = userService.getRecentActivities();

        assertEquals(1, result.size());
        assertEquals(100L, result.get(0).getId());
        assertEquals("LOGIN", result.get(0).getAction());
        assertEquals("customer@test.com", result.get(0).getUserEmail());
        assertEquals("Test User", result.get(0).getUserName());
    }
}