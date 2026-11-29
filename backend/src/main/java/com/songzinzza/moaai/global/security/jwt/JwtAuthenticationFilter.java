package com.songzinzza.moaai.global.security.jwt;

import java.io.IOException;
import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import com.songzinzza.moaai.domain.user.entity.User;
import com.songzinzza.moaai.domain.user.repository.UserRepository;
import com.songzinzza.moaai.global.common.ApiResponse;
import com.songzinzza.moaai.global.exception.ErrorCode;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import tools.jackson.databind.ObjectMapper;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {
  private final JwtProvider jwtProvider;
  private final UserRepository userRepository;
  private final ObjectMapper objectMapper;

  @Override
  protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res,
      FilterChain filterChain) throws ServletException, IOException {
    String token = resolveToken(req);

    if (StringUtils.hasText(token) && jwtProvider.validateToken(token)) {
      Long userId = jwtProvider.getUserId(token);
      String role = jwtProvider.getRole(token);

      User user = userRepository.findById(userId).orElse(null);
      if (user == null) {
        writeErrorResponse(res, ErrorCode.INVALID_TOKEN);
        return;
      }
      if (user.isSuspended()) {
        writeErrorResponse(res, ErrorCode.USER_SUSPENDED);
        return;
      }

      UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(userId, null,
          List.of(new SimpleGrantedAuthority(role)));

      SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    filterChain.doFilter(req, res);
  }

  private void writeErrorResponse(HttpServletResponse res, ErrorCode errorCode) throws IOException {
    res.setStatus(errorCode.getStatus().value());
    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
    res.setCharacterEncoding("UTF-8");
    res.getWriter().write(objectMapper.writeValueAsString(
        ApiResponse.fail(errorCode.getCode(), errorCode.getMessage())));
  }

  private String resolveToken(HttpServletRequest req) {
    String bearer = req.getHeader("Authorization");

    if (StringUtils.hasText(bearer) && bearer.startsWith("Bearer "))
      return bearer.substring(7);

    return null;
  }
}
