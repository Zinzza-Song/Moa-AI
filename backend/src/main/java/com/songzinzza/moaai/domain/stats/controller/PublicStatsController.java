package com.songzinzza.moaai.domain.stats.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.songzinzza.moaai.domain.stats.dto.PublicStatsSummaryResponse;
import com.songzinzza.moaai.domain.stats.service.StatsService;
import com.songzinzza.moaai.global.common.ApiResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@Tag(name = "Public Stats", description = "공개 서비스 현황 통계 API")
@RestController
@RequestMapping("/api/stats")
@RequiredArgsConstructor
public class PublicStatsController {
  private final StatsService statsService;

  @Operation(summary = "서비스 공개 현황 요약 조회")
  @GetMapping("/summary")
  public ApiResponse<PublicStatsSummaryResponse> getSummary() {
    return ApiResponse.ok(statsService.getPublicSummary());
  }
}
