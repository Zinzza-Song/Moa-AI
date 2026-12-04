package com.songzinzza.moaai.domain.news.service;

import java.net.URI;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.HtmlUtils;
import org.springframework.web.util.UriComponentsBuilder;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.songzinzza.moaai.domain.news.config.YoutubeProperties;
import com.songzinzza.moaai.domain.news.entity.AiVideo;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class YoutubeClient {
  private final RestTemplate restTemplate = new RestTemplate();
  private final ObjectMapper objectMapper = new ObjectMapper();
  private final YoutubeProperties youtubeProperties;

  // 제목에 최소 1개 이상 포함되어야 하는 AI 핵심 키워드
  private static final List<String> REQUIRED_AI_KEYWORDS = List.of(
      "ai", "인공지능", "gpt", "chatgpt", "챗gpt", "openai", "오픈ai",
      "claude", "클로드", "anthropic", "gemini", "제미나이", "llm",
      "deepseek", "딥시크", "perplexity", "퍼플렉시티", "copilot", "cursor", "antigravity", "안티그래비티",
      "프롬프트", "prompt", "에이전트", "agent", "생성형", "mcp", "rag", "머신러닝", "딥러닝");

  // 제목·채널명·설명에 포함되면 제외할 노이즈 키워드
  private static final List<String> BLOCKED_KEYWORDS = List.of(
      "#shorts", "shorts", "정치", "국회", "대통령", "의원", "선거", "지령",
      "민주당", "국민의힘", "탄핵", "쇼핑", "블랙프라이데이", "특가", "할인",
      "급등주", "코인", "리딩방", "politics", "election", "trump", "biden");

  public List<AiVideo> fetchAiVideos() {
    if (!youtubeProperties.isEnabled() || youtubeProperties.getApiKey() == null
        || youtubeProperties.getApiKey().isBlank()) {
      log.warn("YouTube 수집이 비활성화되었거나 API 키가 설정되지 않았습니다.");
      return List.of();
    }

    List<AiVideo> videos = new ArrayList<>();
    int targetCount = youtubeProperties.getMaxResults();
    // 필터링으로 걸러질 물량을 고려해 3배수 요청 (YouTube API 최대 50개)
    int fetchCount = Math.min(Math.max(targetCount * 3, 25), 50);
    String publishedAfter = Instant.now().minus(14, ChronoUnit.DAYS).toString();

    try {
      URI uri = UriComponentsBuilder.fromUriString("https://www.googleapis.com/youtube/v3/search")
          .queryParam("key", youtubeProperties.getApiKey())
          .queryParam("part", "snippet")
          .queryParam("q", youtubeProperties.getKeyword())
          .queryParam("type", "video")
          .queryParam("videoCategoryId", "28") // 과학/기술 카테고리만
          .queryParam("videoDuration", "medium") // 4~20분 영상만 (#Shorts 원천 차단)
          .queryParam("publishedAfter", publishedAfter) // 최근 14일 이내 영상만
          .queryParam("order", "relevance") // 최신 기간 내 관련도순
          .queryParam("safeSearch", "strict")
          .queryParam("maxResults", fetchCount)
          .build()
          .encode()
          .toUri();

      String response = restTemplate.getForObject(uri, String.class);
      JsonNode root = objectMapper.readTree(response);
      JsonNode items = root.get("items");

      if (items != null && items.isArray()) {
        for (JsonNode item : items) {
          if (videos.size() >= targetCount) {
            break;
          }

          String videoId = item.path("id").path("videoId").asText();
          if (videoId.isEmpty()) {
            continue;
          }

          JsonNode snippet = item.path("snippet");
          String title = HtmlUtils.htmlUnescape(snippet.path("title").asText());
          String channelTitle = HtmlUtils.htmlUnescape(snippet.path("channelTitle").asText());
          String description = HtmlUtils.htmlUnescape(snippet.path("description").asText());

          if (!isRelevantAiVideo(title, channelTitle, description)) {
            log.debug("AI 관련성 필터 제외 - title={}, channel={}", title, channelTitle);
            continue;
          }

          String thumbnailUrl = snippet.path("thumbnails").path("medium").path("url").asText();
          String publishedAtStr = snippet.path("publishedAt").asText();
          LocalDateTime publishedAt = LocalDateTime.ofInstant(
              Instant.parse(publishedAtStr), ZoneId.of("Asia/Seoul"));

          videos.add(AiVideo.builder()
              .videoId(videoId)
              .title(title)
              .channelTitle(channelTitle)
              .thumbnailUrl(thumbnailUrl)
              .publishedAt(publishedAt)
              .build());
        }
      }
    } catch (Exception e) {
      log.error("YouTube API 호출 실패 - keyword={}", youtubeProperties.getKeyword(), e);
    }

    return videos;
  }

  private boolean isRelevantAiVideo(String title, String channelTitle, String description) {
    String lowerTitle = title.toLowerCase(Locale.ROOT);
    String combined = (title + " " + channelTitle + " " + description).toLowerCase(Locale.ROOT);

    boolean hasBlocked = BLOCKED_KEYWORDS.stream().anyMatch(combined::contains);
    if (hasBlocked) {
      return false;
    }

    return REQUIRED_AI_KEYWORDS.stream().anyMatch(lowerTitle::contains);
  }
}
