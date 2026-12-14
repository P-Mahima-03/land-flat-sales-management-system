# ==============================================================================
# Production Dockerfile for Land & Flat Sales Management System - Spring Boot API
# ==============================================================================

# Stage 1: Build Application
FROM maven:3.9.9-eclipse-temurin-21-alpine AS build
WORKDIR /workspace

# Cache maven dependencies
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Build production JAR without running tests during image build
COPY src ./src
RUN mvn clean package -DskipTests

# Stage 2: Lightweight Production Runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Security: Run as dedicated non-root user
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Prepare persistent uploads directory
RUN mkdir -p /app/uploads/properties /app/uploads/documents && \
    chown -R appuser:appgroup /app

# Copy compiled JAR from build stage
COPY --from=build /workspace/target/*.jar app.jar
RUN chown appuser:appgroup app.jar

# Switch to non-root user
USER appuser

# Default Environment Variables
ENV PORT=8080 \
    APP_UPLOAD_DIR=/app/uploads \
    SPRING_PROFILES_ACTIVE=prod

EXPOSE 8080

# Volume mount point for uploaded files (property images and ownership documents)
VOLUME ["/app/uploads"]

# Container Healthcheck using public health/properties API
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:8080/api/properties || exit 1

# Launch with container-aware memory limits
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]
