package com.realestate.service;

import com.realestate.dto.NotificationDto;
import com.realestate.entity.Notification;
import com.realestate.entity.User;
import com.realestate.enums.NotificationType;
import com.realestate.enums.Role;
import com.realestate.exception.ResourceNotFoundException;
import com.realestate.repository.NotificationRepository;
import com.realestate.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public NotificationService(NotificationRepository notificationRepository,
                               UserRepository userRepository,
                               EmailService emailService) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    @Transactional
    public Notification createNotification(User recipient, String title, String message,
                                           NotificationType type, Long relatedEntityId, String relatedEntityType) {
        Notification notification = new Notification(recipient, title, message, type, relatedEntityId, relatedEntityType);
        Notification saved = notificationRepository.save(notification);

        // Send email alert asynchronously / via email service
        if (recipient.getEmail() != null) {
            emailService.sendEmail(recipient.getEmail(), title, message);
        }

        return saved;
    }

    @Transactional
    public void notifyAdmins(String title, String message, NotificationType type, Long relatedEntityId, String relatedEntityType) {
        Page<User> admins = userRepository.findByRole(Role.ROLE_ADMIN, Pageable.unpaged());
        for (User admin : admins.getContent()) {
            createNotification(admin, title, message, type, relatedEntityId, relatedEntityType);
        }
    }

    @Transactional(readOnly = true)
    public Page<NotificationDto> getUserNotifications(User user, Pageable pageable) {
        return notificationRepository.findByRecipientOrderByCreatedAtDesc(user, pageable)
                .map(NotificationDto::fromEntity);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(User user) {
        return notificationRepository.countByRecipientAndIsReadFalse(user);
    }

    @Transactional
    public void markAsRead(Long notificationId, User user) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));

        if (notification.getRecipient().getId().equals(user.getId()) || user.getRole() == Role.ROLE_ADMIN) {
            notification.setRead(true);
            notificationRepository.save(notification);
        }
    }

    @Transactional
    public void markAllAsRead(User user) {
        List<Notification> notifications = notificationRepository.findTop10ByRecipientOrderByCreatedAtDesc(user);
        for (Notification n : notifications) {
            if (!n.isRead()) {
                n.setRead(true);
            }
        }
        notificationRepository.saveAll(notifications);
    }
}
