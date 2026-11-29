import type { Role, SocialProvider } from './auth';

export interface TopPromptStat {
  id: number;
  title: string;
  authorNickname: string;
  category: string;
  aiModel: string;
  likeCount: number;
  bookmarkCount: number;
  copyCount: number;
}

export interface GaTopPage {
  pagePath: string;
  pageTitle: string;
  screenPageViews: number;
  activeUsers: number;
}

export interface GaStats {
  available: boolean;
  statusMessage: string;
  todayActiveUsers: number;
  last7DaysActiveUsers: number;
  todayPageViews: number;
  last7DaysPageViews: number;
  todayPromptCopyCount: number;
  last7DaysPromptCopyCount: number;
  todayPromptImproveCount: number;
  last7DaysPromptImproveCount: number;
  topPages: GaTopPage[];
}

export interface AdminDashboardResponse {
  totalUsers: number;
  todayNewUsers: number;
  totalPrompts: number;
  last7DaysNewPrompts: number;
  topLikedPrompts: TopPromptStat[];
  topBookmarkedPrompts: TopPromptStat[];
  ga4: GaStats;
  updatedAt: string;
}

export interface PublicStatsSummaryResponse {
  totalPrompts: number;
  last7DaysNewPrompts: number;
  totalLikes: number;
  totalBookmarks: number;
  totalCopies: number;
  topPopularPrompts: TopPromptStat[];
  updatedAt: string;
}

export type UserStatus = 'ACTIVE' | 'SUSPENDED';

export interface AdminUserResponse {
  id: number;
  nickname: string;
  email: string;
  role: Role;
  provider: SocialProvider;
  status: UserStatus;
  createdAt: string;
  promptCount: number;
}

export interface AdminUserListParams {
  page?: number;
  size?: number;
  keyword?: string;
  status?: UserStatus;
}
