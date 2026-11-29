package com.songzinzza.moaai.domain.user.dto;

import com.songzinzza.moaai.domain.user.entity.UserStatus;

import jakarta.validation.constraints.NotNull;

public record AdminUserStatusRequest(
    @NotNull(message = "계정 상태는 필수입니다.") UserStatus status) {
}
