package com.songzinzza.moaai.domain.user.dto;

import java.time.LocalDateTime;

import com.songzinzza.moaai.domain.user.entity.Role;
import com.songzinzza.moaai.domain.user.entity.SocialProvider;
import com.songzinzza.moaai.domain.user.entity.User;

public record AdminUserResponse(
    Long id,
    String nickname,
    String email,
    Role role,
    SocialProvider provider,
    LocalDateTime createdAt,
    long promptCount) {
  public static AdminUserResponse of(User user, long promptCount) {
    return new AdminUserResponse(
        user.getId(),
        user.getNickname(),
        user.getEmail(),
        user.getRole(),
        user.getProvider(),
        user.getCreatedAt(),
        promptCount);
  }
}
