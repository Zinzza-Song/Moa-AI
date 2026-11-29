package com.songzinzza.moaai.domain.stats.dto;

import java.time.LocalDateTime;
import java.util.List;

public record AdminDashboardResponse(
    long totalUsers,
    long todayNewUsers,
    long totalPrompts,
    long last7DaysNewPrompts,
    List<TopPromptStatDto> topLikedPrompts,
    List<TopPromptStatDto> topBookmarkedPrompts,
    GaStatsDto ga4,
    LocalDateTime updatedAt) {
}
