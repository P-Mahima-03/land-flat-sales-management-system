package com.realestate.service;

import com.realestate.exception.BadRequestException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import java.nio.file.Path;
import java.nio.file.Files;
import static org.junit.jupiter.api.Assertions.*;

class FileStorageServiceTest {
    @TempDir Path temp;

    @Test void rejectsUnknownCategory() {
        var service = new FileStorageService();
        var file = new MockMultipartFile("file", "a.png", "image/png", new byte[]{1});
        assertThrows(BadRequestException.class, () -> service.storeFile(file, "../outside"));
    }

    @Test void rejectsEmptyFile() {
        var service = new FileStorageService();
        var file = new MockMultipartFile("file", new byte[0]);
        assertThrows(BadRequestException.class, () -> service.storeFile(file, "properties"));
    }

    @Test void savesAllowedImageInConfiguredDirectory() {
        var service = new FileStorageService();
        ReflectionTestUtils.setField(service, "uploadBaseDir", temp.toString());
        var file = new MockMultipartFile("file", "a.png", "image/png", new byte[]{1, 2});
        String url = service.storeFile(file, "properties");
        assertTrue(url.startsWith("/uploads/properties/"));
        assertTrue(Files.exists(temp.resolve(url.substring("/uploads/".length()))));
    }

    @Test
    void rejectsUnsupportedImageExtension() {
        var service = new FileStorageService();
        var file = new MockMultipartFile("file", "malware.exe", "application/octet-stream", new byte[]{1});
        assertThrows(BadRequestException.class, () -> service.storeFile(file, "properties"));
    }

    @Test
    void rejectsUnsupportedDocumentExtension() {
        var service = new FileStorageService();
        var file = new MockMultipartFile("file", "notes.txt", "text/plain", new byte[]{1});
        assertThrows(BadRequestException.class, () -> service.storeFile(file, "documents"));
    }

    @Test
    void rejectsFilesLargerThan25Mb() {
        var service = new FileStorageService();
        var file = new MockMultipartFile(
                "file", "large.png", "image/png", new byte[25 * 1024 * 1024 + 1]
        );
        assertThrows(BadRequestException.class, () -> service.storeFile(file, "properties"));
    }

    @Test
    void savesAllowedPdfDocumentInConfiguredDirectory() {
        var service = new FileStorageService();
        ReflectionTestUtils.setField(service, "uploadBaseDir", temp.toString());
        var file = new MockMultipartFile("file", "agreement.pdf", "application/pdf", new byte[]{1, 2, 3});

        String url = service.storeFile(file, "documents");

        assertTrue(url.startsWith("/uploads/documents/"));
        assertTrue(url.endsWith(".pdf"));
        assertTrue(Files.exists(temp.resolve(url.substring("/uploads/".length()))));
    }

    @Test
    void generatesUniqueFilenameInsteadOfUsingOriginalFilename() {
        var service = new FileStorageService();
        ReflectionTestUtils.setField(service, "uploadBaseDir", temp.toString());
        var file = new MockMultipartFile("file", "my-photo.png", "image/png", new byte[]{1, 2});

        String firstUrl = service.storeFile(file, "properties");
        String secondUrl = service.storeFile(file, "properties");

        assertNotEquals(firstUrl, secondUrl);
        assertFalse(firstUrl.contains("my-photo"));
        assertTrue(firstUrl.endsWith(".png"));
    }}
