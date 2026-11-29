package com.songzinzza.moaai.domain.stats.dto;

import com.songzinzza.moaai.domain.prompt.entity.Prompt;

public record TopPromptStatDto(
    Long id,
    String title,
    String authorNickname,
    String category,
    String aiModel,
    long likeCount,
    long bookmarkCount,
    long copyCount) {
  public static TopPromptStatDto from(Prompt prompt) {
    return new TopPromptStatDto(
        prompt.getId(),
        prompt.getTitle(),
        prompt.getUser().getNickname(),
        prompt.getCategory().name(),
        prompt.getAiModel().name(),
        prompt.getLikeCount(),
        prompt.getBookmarkCount(),
        prompt.getCopyCount());
  }
}
