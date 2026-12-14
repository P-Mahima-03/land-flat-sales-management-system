package com.realestate.service;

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
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ActivityLogRepository activityLogRepository;
    private final NotificationService notificationService;

    public UserService(UserRepository userRepository,
                       ActivityLogRepository activityLogRepository,
                       NotificationService notificationService) {
        this.userRepository = userRepository;
        this.activityLogRepository = activityLogRepository;
        this.notificationService = notificationService;
    }

    public User getByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
    }

    public User getById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + id));
    }

    @Transactional(readOnly = true)
    public Page<UserDto> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(UserDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public Page<UserDto> getUsersByRole(Role role, Pageable pageable) {
        return userRepository.findByRole(role, pageable).map(UserDto::fromEntity);
    }

    @Transactional
    public UserDto updateUserStatus(Long userId, UserStatus status, User adminUser) {
        User user = getById(userId);

        if (user.getRole() == Role.ROLE_ADMIN && user.getId().equals(adminUser.getId())) {
            throw new BadRequestException("Admin cannot change their own account status");
        }

        user.setStatus(status);
        User saved = userRepository.save(user);

        logActivity(adminUser, "UPDATE_USER_STATUS", "Updated status of user " + user.getEmail() + " to " + status, null);

        notificationService.createNotification(
                user,
                "Account Status Updated",
                "Your account status has been changed to: " + status,
                NotificationType.ACCOUNT,
                user.getId(),
                "USER"
        );

        return UserDto.fromEntity(saved);
    }

    @Transactional
    public UserDto updateProfile(Long userId, UserDto updateDto) {
        User user = getById(userId);
        if (updateDto.getFullName() != null) user.setFullName(updateDto.getFullName());
        if (updateDto.getPhone() != null) user.setPhone(updateDto.getPhone());
        if (updateDto.getAddress() != null) user.setAddress(updateDto.getAddress());
        if (updateDto.getProfileImageUrl() != null) user.setProfileImageUrl(updateDto.getProfileImageUrl());

        User saved = userRepository.save(user);
        logActivity(user, "UPDATE_PROFILE", "User updated profile details", null);
        return UserDto.fromEntity(saved);
    }

    @Transactional
    public void logActivity(User user, String action, String details, String ipAddress) {
        ActivityLog log = new ActivityLog(user, action, details, ipAddress);
        activityLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<com.realestate.dto.ActivityLogDto> getRecentActivities() {
        return activityLogRepository.findTop20ByOrderByCreatedAtDesc()
                .stream().map(com.realestate.dto.ActivityLogDto::fromEntity).toList();
    }
}
