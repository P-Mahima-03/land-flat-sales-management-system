package com.realestate.dto;

import com.realestate.entity.ActivityLog;
import java.time.LocalDateTime;

public class ActivityLogDto {
    private Long id;
    private Long userId;
    private String userEmail;
    private String userName;
    private String action;
    private String details;
    private String ipAddress;
    private LocalDateTime createdAt;

    public ActivityLogDto() {}

    public static ActivityLogDto fromEntity(ActivityLog a) {
        if (a == null) return null;
        ActivityLogDto dto = new ActivityLogDto();
        dto.setId(a.getId());
        if (a.getUser() != null) {
            try {
                dto.setUserId(a.getUser().getId());
                dto.setUserEmail(a.getUser().getEmail());
                dto.setUserName(a.getUser().getFullName());
            } catch (Exception ignored) {}
        }
        dto.setAction(a.getAction());
        dto.setDetails(a.getDetails());
        dto.setIpAddress(a.getIpAddress());
        dto.setCreatedAt(a.getCreatedAt());
        return dto;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }
    public String getDetails() { return details; }
    public void setDetails(String details) { this.details = details; }
    public String getIpAddress() { return ipAddress; }
    public void setIpAddress(String ipAddress) { this.ipAddress = ipAddress; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
