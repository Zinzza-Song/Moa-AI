package com.songzinzza.moaai.domain.news.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "app.youtube")
public class YoutubeProperties {
  private boolean enabled = true;
  private String apiKey;
  private String keyword = "(ChatGPT|Claude|Gemini|OpenAI|Anthropic|LLM|AI) (업데이트|출시|뉴스|update|release)";
  private int maxResults = 15;
}
