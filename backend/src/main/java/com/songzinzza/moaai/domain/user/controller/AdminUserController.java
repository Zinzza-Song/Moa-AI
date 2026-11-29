package com.songzinzza.moaai.domain.user.controller;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.songzinzza.moaai.domain.user.dto.AdminUserResponse;
import com.songzinzza.moaai.domain.user.dto.AdminUserStatusRequest;
import com.songzinzza.moaai.domain.user.entity.UserStatus;
import com.songzinzza.moaai.domain.user.service.UserService;
import com.songzinzza.moaai.global.common.ApiResponse;
import com.songzinzza.moaai.global.common.PageResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@Tag(name = "Admin User", description = "관리자 회원 관리 API")
@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {
  private final UserService userService;

  @Operation(summary = "[관리자] 회원 목록 조회 (최신 가입순, 닉네임·이메일 검색, 상태 필터)")
  @GetMapping
  public ApiResponse<PageResponse<AdminUserResponse>> getUsers(
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "10") int size,
      @RequestParam(required = false) String keyword,
      @RequestParam(required = false) UserStatus status) {
    int safePage = Math.max(page, 0);
    int safeSize = Math.min(Math.max(size, 1), 100);
    Pageable pageable = PageRequest.of(safePage, safeSize);

    return ApiResponse.ok(userService.getAdminUsers(keyword, status, pageable));
  }

  @Operation(summary = "[관리자] 회원 계정 정지/해제")
  @PatchMapping("/{userId}/status")
  public ApiResponse<AdminUserResponse> updateUserStatus(
      @AuthenticationPrincipal Long adminId,
      @PathVariable Long userId,
      @Valid @RequestBody AdminUserStatusRequest req) {
    return ApiResponse.ok(userService.updateAdminUserStatus(adminId, userId, req.status()));
  }

  @Operation(summary = "[관리자] 회원 계정 삭제")
  @DeleteMapping("/{userId}")
  public ApiResponse<Void> deleteUser(
      @AuthenticationPrincipal Long adminId,
      @PathVariable Long userId) {
    userService.deleteAdminUser(adminId, userId);
    return ApiResponse.ok();
  }
}
