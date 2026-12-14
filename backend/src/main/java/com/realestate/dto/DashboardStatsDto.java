package com.realestate.dto;

import java.util.HashMap;
import java.util.Map;

public class DashboardStatsDto {
    private Map<String, Object> stats = new HashMap<>();

    public DashboardStatsDto() {}

    public DashboardStatsDto(Map<String, Object> stats) {
        this.stats = stats;
    }

    public void add(String key, Object value) {
        this.stats.put(key, value);
    }

    public Map<String, Object> getStats() {
        return stats;
    }

    public void setStats(Map<String, Object> stats) {
        this.stats = stats;
    }
}
