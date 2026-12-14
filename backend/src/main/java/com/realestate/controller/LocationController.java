package com.realestate.controller;

import com.realestate.dto.ApiResponse;
import com.realestate.util.IndiaLocationData;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public/locations")
public class LocationController {

    @GetMapping("/states")
    public ResponseEntity<ApiResponse<List<String>>> getStates() {
        return ResponseEntity.ok(ApiResponse.success("All Indian states and union territories retrieved", IndiaLocationData.getAllStatesAndUTs()));
    }

    @GetMapping("/cities")
    public ResponseEntity<ApiResponse<List<String>>> getCities(@RequestParam String state) {
        return ResponseEntity.ok(ApiResponse.success("Cities and districts for " + state + " retrieved", IndiaLocationData.getCitiesForState(state)));
    }

    @GetMapping("/all")
    public ResponseEntity<ApiResponse<Map<String, List<String>>>> getAllLocations() {
        return ResponseEntity.ok(ApiResponse.success("Comprehensive Indian location hierarchy retrieved", IndiaLocationData.getAllLocationData()));
    }

    @GetMapping("/health")
    public ResponseEntity<ApiResponse<Map<String, String>>> healthCheck() {
        return ResponseEntity.ok(ApiResponse.success("Application is healthy", Map.of("status", "UP")));
    }
}
