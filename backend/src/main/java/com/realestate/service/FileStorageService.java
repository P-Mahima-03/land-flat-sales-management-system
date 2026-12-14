package com.realestate.service;

import com.realestate.exception.BadRequestException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Logger logger = LoggerFactory.getLogger(FileStorageService.class);

    @Value("${app.upload.dir:uploads}")
    private String uploadBaseDir;

    private static final List<String> ALLOWED_IMAGE_EXTENSIONS = Arrays.asList("jpg", "jpeg", "png", "webp", "gif");
    private static final List<String> ALLOWED_DOC_EXTENSIONS = Arrays.asList("pdf", "doc", "docx", "jpg", "jpeg", "png");

    public String storeFile(MultipartFile file, String subDirectory) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Failed to store empty file");
        }

        if (!"properties".equals(subDirectory) && !"documents".equals(subDirectory)) {
            throw new BadRequestException("Unsupported upload category");
        }
        if (file.getSize() > 25L * 1024 * 1024) {
            throw new BadRequestException("File exceeds 25 MB");
        }

        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "file");
        String extension = "";
        int dotIndex = originalFilename.lastIndexOf('.');
        if (dotIndex > 0) {
            extension = originalFilename.substring(dotIndex + 1).toLowerCase();
        }

        // Validate extension
        if ("properties".equalsIgnoreCase(subDirectory) && !ALLOWED_IMAGE_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Invalid image file type. Allowed: " + ALLOWED_IMAGE_EXTENSIONS);
        } else if ("documents".equalsIgnoreCase(subDirectory) && !ALLOWED_DOC_EXTENSIONS.contains(extension)) {
            throw new BadRequestException("Invalid document file type. Allowed: " + ALLOWED_DOC_EXTENSIONS);
        }

        String uniqueFilename = UUID.randomUUID().toString() + (extension.isEmpty() ? "" : "." + extension);

        try {
            Path targetLocation = Paths.get(uploadBaseDir, subDirectory).toAbsolutePath().normalize();
            if (!Files.exists(targetLocation)) {
                Files.createDirectories(targetLocation);
            }

            Path destinationPath = targetLocation.resolve(uniqueFilename);
            try (var stream = file.getInputStream()) {
                Files.copy(stream, destinationPath, StandardCopyOption.REPLACE_EXISTING);
            }

            return "/uploads/" + subDirectory + "/" + uniqueFilename;
        } catch (IOException ex) {
            logger.error("Could not store file: {}", ex.getMessage());
            throw new BadRequestException("Could not store file " + originalFilename + ". Please try again!");
        }
    }
}
