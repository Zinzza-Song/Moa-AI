import apiClient from './client';
import type { ApiResponse } from '../types/api';
import type {
  AdminDashboardResponse,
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
