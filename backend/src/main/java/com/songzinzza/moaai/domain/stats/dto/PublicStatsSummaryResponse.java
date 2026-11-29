package com.songzinzza.moaai.domain.stats.dto;

import java.time.LocalDateTime;
import java.util.List;

public record PublicStatsSummaryResponse(
    long totalPrompts,
    long last7DaysNewPrompts,
    long totalLikes,
    long totalBookmarks,
    long totalCopies,
    List<TopPromptStatDto> topPopularPrompts,
    LocalDateTime updatedAt) {
}
