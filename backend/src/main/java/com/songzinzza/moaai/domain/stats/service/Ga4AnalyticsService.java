package com.songzinzza.moaai.domain.stats.service;

import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import com.google.analytics.data.v1beta.BetaAnalyticsDataClient;
import com.google.analytics.data.v1beta.BetaAnalyticsDataSettings;
import com.google.analytics.data.v1beta.DateRange;
import com.google.analytics.data.v1beta.Dimension;
import com.google.analytics.data.v1beta.Filter;
import com.google.analytics.data.v1beta.FilterExpression;
import com.google.analytics.data.v1beta.Metric;
import com.google.analytics.data.v1beta.OrderBy;
import com.google.analytics.data.v1beta.Row;
import com.google.analytics.data.v1beta.RunReportRequest;
import com.google.analytics.data.v1beta.RunReportResponse;
import com.google.api.gax.core.FixedCredentialsProvider;
import com.google.auth.oauth2.GoogleCredentials;
import com.songzinzza.moaai.domain.stats.config.GaProperties;
import com.songzinzza.moaai.domain.stats.dto.GaStatsDto;
import com.songzinzza.moaai.domain.stats.dto.GaTopPageDto;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
public class Ga4AnalyticsService {
  private static final String ANALYTICS_READONLY_SCOPE =
      "https://www.googleapis.com/auth/analytics.readonly";
  private static final String RANGE_TODAY = "today";
  private static final String RANGE_LAST_7_DAYS = "last7days";

  private final GaProperties gaProperties;

  public GaStatsDto fetchStats() {
    String propertyId = gaProperties.getPropertyId();
    String credentialsPath = gaProperties.getCredentialsPath();

    if (!StringUtils.hasText(propertyId)) {
      return GaStatsDto.unavailable("GA_PROPERTY_ID가 설정되지 않았습니다.");
    }
    if (!StringUtils.hasText(credentialsPath)) {
      return GaStatsDto.unavailable("GA_CREDENTIALS_PATH가 설정되지 않았습니다.");
    }

    Path keyPath = Path.of(credentialsPath.trim());
    if (Files.notExists(keyPath)) {
      return GaStatsDto.unavailable("GA4 서비스 계정 키 파일을 찾을 수 없습니다.");
    }

    String propertyName = "properties/" + propertyId.trim();

    try (InputStream is = Files.newInputStream(keyPath)) {
      GoogleCredentials credentials = GoogleCredentials.fromStream(is)
          .createScoped(ANALYTICS_READONLY_SCOPE);

      BetaAnalyticsDataSettings settings = BetaAnalyticsDataSettings.newBuilder()
          .setCredentialsProvider(FixedCredentialsProvider.create(credentials))
          .build();

      try (BetaAnalyticsDataClient client = BetaAnalyticsDataClient.create(settings)) {
        return queryGa4Reports(client, propertyName);
      }
    } catch (Exception e) {
      log.warn("GA4 Data API 조회 실패: {}", e.getMessage());
      return GaStatsDto.unavailable("GA4 데이터를 불러오지 못했습니다. (" + e.getMessage() + ")");
    }
  }

  private GaStatsDto queryGa4Reports(BetaAnalyticsDataClient client, String propertyName) {
    DateRange todayRange = DateRange.newBuilder()
        .setName(RANGE_TODAY)
        .setStartDate("today")
        .setEndDate("today")
        .build();
    DateRange last7DaysRange = DateRange.newBuilder()
        .setName(RANGE_LAST_7_DAYS)
        .setStartDate("7daysAgo")
        .setEndDate("today")
        .build();

    // 1. 활성 사용자 & 페이지 조회수 (오늘 / 최근 7일)
    RunReportResponse overviewResponse = client.runReport(
        RunReportRequest.newBuilder()
            .setProperty(propertyName)
            .addDateRanges(todayRange)
            .addDateRanges(last7DaysRange)
            .addMetrics(Metric.newBuilder().setName("activeUsers").build())
            .addMetrics(Metric.newBuilder().setName("screenPageViews").build())
            .build());

    long todayActiveUsers = 0L;
    long last7DaysActiveUsers = 0L;
    long todayPageViews = 0L;
    long last7DaysPageViews = 0L;

    for (Row row : overviewResponse.getRowsList()) {
      String rangeName = row.getDimensionValuesCount() > 0
          ? row.getDimensionValues(0).getValue()
          : RANGE_TODAY;
      long activeUsers = parseLongMetric(row, 0);
      long pageViews = parseLongMetric(row, 1);

      if (RANGE_TODAY.equals(rangeName)) {
        todayActiveUsers = activeUsers;
        todayPageViews = pageViews;
      } else if (RANGE_LAST_7_DAYS.equals(rangeName)) {
        last7DaysActiveUsers = activeUsers;
        last7DaysPageViews = pageViews;
      }
    }

    // 2. 커스텀 이벤트 수 (prompt_copy, prompt_improve)
    FilterExpression eventFilter = FilterExpression.newBuilder()
        .setFilter(Filter.newBuilder()
            .setFieldName("eventName")
            .setInListFilter(Filter.InListFilter.newBuilder()
                .addValues("prompt_copy")
                .addValues("prompt_improve")
                .build())
            .build())
        .build();

    RunReportResponse eventsResponse = client.runReport(
        RunReportRequest.newBuilder()
            .setProperty(propertyName)
            .addDateRanges(todayRange)
            .addDateRanges(last7DaysRange)
            .addDimensions(Dimension.newBuilder().setName("eventName").build())
            .addMetrics(Metric.newBuilder().setName("eventCount").build())
            .setDimensionFilter(eventFilter)
            .build());

    long todayPromptCopyCount = 0L;
    long last7DaysPromptCopyCount = 0L;
    long todayPromptImproveCount = 0L;
    long last7DaysPromptImproveCount = 0L;

    for (Row row : eventsResponse.getRowsList()) {
      String eventName = row.getDimensionValuesCount() > 0
          ? row.getDimensionValues(0).getValue()
          : "";
      String rangeName = row.getDimensionValuesCount() > 1
          ? row.getDimensionValues(1).getValue()
          : RANGE_TODAY;
      long count = parseLongMetric(row, 0);

      if ("prompt_copy".equals(eventName)) {
        if (RANGE_TODAY.equals(rangeName)) {
          todayPromptCopyCount = count;
        } else if (RANGE_LAST_7_DAYS.equals(rangeName)) {
          last7DaysPromptCopyCount = count;
        }
      } else if ("prompt_improve".equals(eventName)) {
        if (RANGE_TODAY.equals(rangeName)) {
          todayPromptImproveCount = count;
        } else if (RANGE_LAST_7_DAYS.equals(rangeName)) {
          last7DaysPromptImproveCount = count;
        }
      }
    }

    // 3. 인기 페이지 경로 TOP 5 (최근 7일)
    RunReportResponse topPagesResponse = client.runReport(
        RunReportRequest.newBuilder()
            .setProperty(propertyName)
            .addDateRanges(last7DaysRange)
            .addDimensions(Dimension.newBuilder().setName("pagePath").build())
            .addDimensions(Dimension.newBuilder().setName("pageTitle").build())
            .addMetrics(Metric.newBuilder().setName("screenPageViews").build())
            .addMetrics(Metric.newBuilder().setName("activeUsers").build())
            .addOrderBys(OrderBy.newBuilder()
                .setMetric(OrderBy.MetricOrderBy.newBuilder()
                    .setMetricName("screenPageViews")
                    .build())
                .setDesc(true)
                .build())
            .setLimit(5)
            .build());

    List<GaTopPageDto> topPages = new ArrayList<>();
    for (Row row : topPagesResponse.getRowsList()) {
      String pagePath = row.getDimensionValuesCount() > 0
          ? row.getDimensionValues(0).getValue()
          : "/";
      String pageTitle = row.getDimensionValuesCount() > 1
          ? row.getDimensionValues(1).getValue()
          : "";
      long views = parseLongMetric(row, 0);
      long users = parseLongMetric(row, 1);
      topPages.add(new GaTopPageDto(pagePath, pageTitle, views, users));
    }

    return new GaStatsDto(
        true,
        "정상 연동",
        todayActiveUsers,
        last7DaysActiveUsers,
        todayPageViews,
        last7DaysPageViews,
        todayPromptCopyCount,
        last7DaysPromptCopyCount,
        todayPromptImproveCount,
        last7DaysPromptImproveCount,
        topPages);
  }

  private long parseLongMetric(Row row, int index) {
    if (row.getMetricValuesCount() <= index) {
      return 0L;
    }
    String raw = row.getMetricValues(index).getValue();
    try {
      return Long.parseLong(raw);
    } catch (NumberFormatException e) {
      return 0L;
    }
  }
}
