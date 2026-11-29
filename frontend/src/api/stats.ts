import apiClient from './client';
import type { ApiResponse, PageResponse } from '../types/api';
import type {
  AdminDashboardResponse,
  AdminUserListParams,
  AdminUserResponse,
  PublicStatsSummaryResponse,
} from '../types/stats';

export async function getAdminDashboard(): Promise<AdminDashboardResponse> {
  const { data } = await apiClient.get<ApiResponse<AdminDashboardResponse>>(
    '/admin/dashboard',
  );
  return data.data;
}

export async function refreshAdminDashboard(): Promise<AdminDashboardResponse> {
  const { data } = await apiClient.post<ApiResponse<AdminDashboardResponse>>(
    '/admin/dashboard/refresh',
  );
  return data.data;
}

export async function getPublicStatsSummary(): Promise<PublicStatsSummaryResponse> {
  const { data } = await apiClient.get<
    ApiResponse<PublicStatsSummaryResponse>
  >('/stats/summary');
  return data.data;
}

export async function getAdminUsers(
  params: AdminUserListParams = {},
): Promise<PageResponse<AdminUserResponse>> {
  const { data } = await apiClient.get<
    ApiResponse<PageResponse<AdminUserResponse>>
  >('/admin/users', {
    params: {
      ...(params.keyword?.trim() ? { keyword: params.keyword.trim() } : {}),
      page: params.page ?? 0,
      size: params.size ?? 10,
    },
  });
  return data.data;
}
