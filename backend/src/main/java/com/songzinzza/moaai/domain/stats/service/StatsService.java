package com.songzinzza.moaai.domain.stats.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.songzinzza.moaai.domain.prompt.repository.PromptRepository;
import com.songzinzza.moaai.domain.stats.dto.AdminDashboardResponse;
import com.songzinzza.moaai.domain.stats.dto.GaStatsDto;
import com.songzinzza.moaai.domain.stats.dto.PublicStatsSummaryResponse;
import com.songzinzza.moaai.domain.stats.dto.TopPromptStatDto;
import com.songzinzza.moaai.domain.user.repository.UserRepository;
import com.songzinzza.moaai.global.config.RedisCacheConfig;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StatsService {
  private static final ZoneId KST_ZONE = ZoneId.of("Asia/Seoul");

  private final UserRepository userRepository;
  private final PromptRepository promptRepository;
  private final Ga4AnalyticsService ga4AnalyticsService;

  @Cacheable(cacheNames = RedisCacheConfig.ADMIN_DASHBOARD, key = "'summary'")
  public AdminDashboardResponse getAdminDashboard() {
    return buildAdminDashboard();
  }

  @CachePut(cacheNames = RedisCacheConfig.ADMIN_DASHBOARD, key = "'summary'")
  public AdminDashboardResponse refreshAdminDashboard() {
    return buildAdminDashboard();
  }

  @Cacheable(cacheNames = RedisCacheConfig.PUBLIC_STATS_SUMMARY, key = "'summary'")
  public PublicStatsSummaryResponse getPublicSummary() {
    LocalDateTime sevenDaysAgo = LocalDate.now(KST_ZONE).minusDays(7).atStartOfDay();

    long totalPrompts = promptRepository.count();
    long last7DaysNewPrompts = promptRepository.countByCreatedAtGreaterThanEqual(sevenDaysAgo);
    long totalLikes = promptRepository.sumAllLikeCount();
    long totalBookmarks = promptRepository.sumAllBookmarkCount();
    long totalCopies = promptRepository.sumAllCopyCount();

    List<TopPromptStatDto> topPopularPrompts = promptRepository
        .findTopPopular(PageRequest.of(0, 5))
        .stream()
        .map(TopPromptStatDto::from)
        .toList();

    return new PublicStatsSummaryResponse(
        totalPrompts,
        last7DaysNewPrompts,
        totalLikes,
        totalBookmarks,
        totalCopies,
        topPopularPrompts,
        LocalDateTime.now(KST_ZONE));
  }

  private AdminDashboardResponse buildAdminDashboard() {
    LocalDate today = LocalDate.now(KST_ZONE);
    LocalDateTime startOfToday = today.atStartOfDay();
    LocalDateTime sevenDaysAgo = today.minusDays(7).atStartOfDay();

    long totalUsers = userRepository.count();
    long todayNewUsers = userRepository.countByCreatedAtGreaterThanEqual(startOfToday);
    long totalPrompts = promptRepository.count();
    long last7DaysNewPrompts = promptRepository.countByCreatedAtGreaterThanEqual(sevenDaysAgo);

    List<TopPromptStatDto> topLikedPrompts = promptRepository
        .findTop5ByOrderByLikeCountDescCreatedAtDesc()
        .stream()
        .map(TopPromptStatDto::from)
        .toList();

    List<TopPromptStatDto> topBookmarkedPrompts = promptRepository
        .findTop5ByOrderByBookmarkCountDescCreatedAtDesc()
        .stream()
        .map(TopPromptStatDto::from)
        .toList();

    GaStatsDto ga4 = ga4AnalyticsService.fetchStats();

    return new AdminDashboardResponse(
        totalUsers,
        todayNewUsers,
        totalPrompts,
        last7DaysNewPrompts,
        topLikedPrompts,
        topBookmarkedPrompts,
        ga4,
        LocalDateTime.now(KST_ZONE));
  }
}
