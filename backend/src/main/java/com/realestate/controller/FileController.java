package com.realestate.controller;

import com.realestate.dto.ApiResponse;
import com.realestate.service.FileStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/files")
public class FileController {

    private final FileStorageService fileStorageService;

    public FileController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Map<String, String>>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "properties") String category
    ) {
        String fileUrl = fileStorageService.storeFile(file, category);
        Map<String, String> data = new HashMap<>();
        data.put("fileUrl", fileUrl);
        return ResponseEntity.ok(ApiResponse.success("File uploaded successfully", data));
    }
}
