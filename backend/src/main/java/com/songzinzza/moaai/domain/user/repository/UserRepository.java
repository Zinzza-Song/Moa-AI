package com.songzinzza.moaai.domain.user.repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.songzinzza.moaai.domain.user.entity.SocialProvider;
import com.songzinzza.moaai.domain.user.entity.User;
import com.songzinzza.moaai.domain.user.entity.UserStatus;

public interface UserRepository extends JpaRepository<User, Long> {
  Optional<User> findByProviderAndProviderId(SocialProvider provider, String providerId);

  boolean existsByNicknameAndIdNot(String nickname, Long id);

  long countByCreatedAtGreaterThanEqual(LocalDateTime start);

  @Query("""
      SELECT u FROM User u
      WHERE (:status IS NULL OR u.status = :status)
        AND (:keyword IS NULL OR :keyword = ''
             OR LOWER(u.nickname) LIKE LOWER(CONCAT('%', :keyword, '%'))
             OR LOWER(u.email) LIKE LOWER(CONCAT('%', :keyword, '%')))
      ORDER BY u.createdAt DESC, u.id DESC
      """)
  Page<User> searchAdminUsers(
      @Param("keyword") String keyword,
      @Param("status") UserStatus status,
      Pageable pageable);
}
