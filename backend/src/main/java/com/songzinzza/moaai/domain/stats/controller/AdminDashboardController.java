package com.songzinzza.moaai.domain.stats.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.songzinzza.moaai.domain.stats.dto.AdminDashboardResponse;
import com.songzinzza.moaai.domain.stats.service.StatsService;
import com.songzinzza.moaai.global.common.ApiResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@Tag(name = "Admin Dashboard", description = "관리자 대시보드 통계 API")
@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {
  private final StatsService statsService;

  @Operation(summary = "[관리자] 대시보드 통계 조회 (Redis 15분 캐싱)")
  @GetMapping
  public ApiResponse<AdminDashboardResponse> getDashboard() {
    return ApiResponse.ok(statsService.getAdminDashboard());
  }

  @Operation(summary = "[관리자] 대시보드 캐시 수동 새로고침")
  @PostMapping("/refresh")
  public ApiResponse<AdminDashboardResponse> refreshDashboard() {
    return ApiResponse.ok(statsService.refreshAdminDashboard());
  }
}
