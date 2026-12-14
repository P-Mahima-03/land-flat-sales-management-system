package com.realestate.service;

import com.realestate.dto.AuthRequest;
import com.realestate.dto.AuthResponse;
import com.realestate.dto.RegisterRequest;
import com.realestate.entity.User;
import com.realestate.enums.NotificationType;
import com.realestate.enums.Role;
import com.realestate.enums.UserStatus;
import com.realestate.exception.BadRequestException;
import com.realestate.repository.UserRepository;
import com.realestate.security.JwtUtils;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final NotificationService notificationService;
    private final UserService userService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       AuthenticationManager authenticationManager,
                       JwtUtils jwtUtils,
                       NotificationService notificationService,
                       UserService userService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtils = jwtUtils;
        this.notificationService = notificationService;
        this.userService = userService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BadRequestException("Email is already registered: " + normalizedEmail);
        }

        Role userRole = request.getRole();
        if (userRole == null || userRole == Role.ROLE_ADMIN) {
            // Default to customer if not specified, don't allow public self-registration as admin
            userRole = (userRole == Role.ROLE_OWNER) ? Role.ROLE_OWNER : Role.ROLE_CUSTOMER;
        }

        User user = new User();
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone());
        user.setAddress(request.getAddress());
        user.setRole(userRole);
        user.setStatus(UserStatus.ACTIVE);

        User savedUser = userRepository.save(user);

        // Notify Admins
        notificationService.notifyAdmins(
                "New User Registered",
                "New " + userRole.name().replace("ROLE_", "") + " registered: " + savedUser.getFullName() + " (" + savedUser.getEmail() + ")",
                NotificationType.ACCOUNT,
                savedUser.getId(),
                "USER"
        );

        // Welcome notification to user
        notificationService.createNotification(
                savedUser,
                "Welcome to Land & Flat Sales Portal!",
                "Your account has been created successfully. Start exploring or listing properties.",
                NotificationType.ACCOUNT,
                savedUser.getId(),
                "USER"
        );

        userService.logActivity(savedUser, "USER_REGISTER", "User registered with role " + userRole, null);

        String token = jwtUtils.generateToken(savedUser.getEmail(), savedUser.getRole().name(), savedUser.getId(), savedUser.getFullName());
        return new AuthResponse(token, savedUser.getId(), savedUser.getEmail(), savedUser.getFullName(), savedUser.getPhone(), savedUser.getRole());
    }

    public AuthResponse login(AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail().trim().toLowerCase(), request.getPassword())
        );

        SecurityContextHolder.getContext().setAuthentication(authentication);

        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new BadRequestException("User not found"));

        if (user.getStatus() == UserStatus.SUSPENDED) {
            throw new BadRequestException("Your account has been suspended. Please contact the administrator.");
        }

        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new BadRequestException("Your account is deactivated. Please contact support.");
        }

        userService.logActivity(user, "USER_LOGIN", "User logged in", null);

        String token = jwtUtils.generateToken(user.getEmail(), user.getRole().name(), user.getId(), user.getFullName());
        return new AuthResponse(token, user.getId(), user.getEmail(), user.getFullName(), user.getPhone(), user.getRole());
    }

    public User getCurrentAuthenticatedUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }
        return userRepository.findByEmail(authentication.getName()).orElse(null);
    }
}
