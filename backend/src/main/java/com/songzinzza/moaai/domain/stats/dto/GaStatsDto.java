package com.songzinzza.moaai.domain.stats.dto;

import java.util.List;

public record GaStatsDto(
    boolean available,
    String statusMessage,
    long todayActiveUsers,
    long last7DaysActiveUsers,
    long todayPageViews,
    long last7DaysPageViews,
    long todayPromptCopyCount,
    long last7DaysPromptCopyCount,
    long todayPromptImproveCount,
    long last7DaysPromptImproveCount,
    List<GaTopPageDto> topPages) {
  public static GaStatsDto unavailable(String statusMessage) {
    return new GaStatsDto(
        false,
        statusMessage,
        0L,
        0L,
        0L,
        0L,
        0L,
        0L,
        0L,
        0L,
        List.of());
  }
}
