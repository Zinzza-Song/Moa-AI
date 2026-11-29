package com.songzinzza.moaai.domain.stats.dto;

public record GaTopPageDto(
    String pagePath,
    String pageTitle,
    long screenPageViews,
    long activeUsers) {
}
