import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Ban,
  BarChart3,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Eye,
  FileText,
  Heart,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  Wand2,
} from 'lucide-react';
import {
  deleteAdminUser,
  getAdminDashboard,
  getAdminUsers,
  refreshAdminDashboard,
  updateAdminUserStatus,
} from '../api/stats';
import {
  AI_MODEL_LABEL_MAP,
  CATEGORY_LABEL_MAP,
  extractApiError,
} from '../constants/promptOptions';
import { useAuth } from '../context/AuthContext';
import type { PageResponse } from '../types/api';
import type { AiModel, PromptCategory } from '../types/prompt';
import type {
  AdminDashboardResponse,
  AdminUserResponse,
  TopPromptStat,
  UserStatus,
} from '../types/stats';

type AdminTab = 'stats' | 'users';
type ConfirmAction = {
  type: 'suspend' | 'activate' | 'delete';
  user: AdminUserResponse;
};

function formatTimestamp(isoString: string): string {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function PromptRankList({
  title,
  icon,
  prompts,
  metricKey,
}: {
  title: string;
  icon: React.ReactNode;
  prompts: TopPromptStat[];
  metricKey: 'likeCount' | 'bookmarkCount';
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3.5">
        {icon}
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
      </div>

      {prompts.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">
          집계된 프롬프트가 없습니다.
        </p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {prompts.map((item, idx) => (
            <li key={item.id} className="py-3 first:pt-3.5 last:pb-0">
              <Link
                to={`/prompts/${item.id}`}
                className="group flex items-start justify-between gap-3"
              >
                <div className="flex min-w-0 items-start gap-2.5">
                  <span
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                      idx < 3
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900 group-hover:text-indigo-600">
                      {item.title}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span>{item.authorNickname}</span>
                      <span>·</span>
                      <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[11px] font-medium text-indigo-700">
                        {CATEGORY_LABEL_MAP[item.category as PromptCategory] ??
                          item.category}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                        {AI_MODEL_LABEL_MAP[item.aiModel as AiModel] ??
                          item.aiModel}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-xs font-semibold text-slate-700">
                  {metricKey === 'likeCount' ? (
                    <span className="inline-flex items-center gap-1 text-rose-600">
                      <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                      {item.likeCount.toLocaleString()}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-600">
                      <Bookmark className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {item.bookmarkCount.toLocaleString()}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Copy className="h-3 w-3" />
                    {item.copyCount.toLocaleString()}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function AdminDashboardPage() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>('stats');

  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [usersPage, setUsersPage] =
    useState<PageResponse<AdminUserResponse> | null>(null);
  const [isUsersLoading, setIsUsersLoading] = useState<boolean>(false);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [userSearchInput, setUserSearchInput] = useState<string>('');
  const [userKeyword, setUserKeyword] = useState<string>('');
  const [userStatusFilter, setUserStatusFilter] = useState<UserStatus | ''>('');
  const [userPageNum, setUserPageNum] = useState<number>(0);

  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(
    null,
  );
  const [isActionSubmitting, setIsActionSubmitting] = useState<boolean>(false);
  const [userActionError, setUserActionError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await getAdminDashboard();
      setDashboard(data);
    } catch (error) {
      const { message } = extractApiError(
        error,
        '대시보드 데이터를 불러오지 못했습니다.',
      );
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const loadUsers = useCallback(async () => {
    setIsUsersLoading(true);
    setUsersError(null);
    try {
      const data = await getAdminUsers({
        keyword: userKeyword || undefined,
        status: userStatusFilter || undefined,
        page: userPageNum,
        size: 10,
      });
      setUsersPage(data);
    } catch (error) {
      const { message } = extractApiError(
        error,
        '회원 목록을 불러오지 못했습니다.',
      );
      setUsersError(message);
    } finally {
      setIsUsersLoading(false);
    }
  }, [userKeyword, userStatusFilter, userPageNum]);

  useEffect(() => {
    if (activeTab === 'users') {
      void loadUsers();
    }
  }, [activeTab, loadUsers]);

  const handleUserSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    setUserPageNum(0);
    setUserKeyword(userSearchInput.trim());
  };

  const handleResetUserSearch = () => {
    setUserSearchInput('');
    setUserKeyword('');
    setUserStatusFilter('');
    setUserPageNum(0);
  };

  const handleConfirmUserAction = async () => {
    if (!confirmAction || isActionSubmitting) return;
    setIsActionSubmitting(true);
    setUserActionError(null);
    try {
      if (confirmAction.type === 'suspend') {
        await updateAdminUserStatus(confirmAction.user.id, 'SUSPENDED');
      } else if (confirmAction.type === 'activate') {
        await updateAdminUserStatus(confirmAction.user.id, 'ACTIVE');
      } else {
        await deleteAdminUser(confirmAction.user.id);
      }
      setConfirmAction(null);
      await Promise.all([loadUsers(), loadDashboard()]);
    } catch (error) {
      const { message } = extractApiError(
        error,
        '회원 상태 변경 또는 삭제 처리에 실패했습니다.',
      );
      setUserActionError(message);
      setConfirmAction(null);
    } finally {
      setIsActionSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setErrorMessage(null);
    try {
      const data = await refreshAdminDashboard();
      setDashboard(data);
    } catch (error) {
      const { message } = extractApiError(
        error,
        '대시보드 캐시 새로고침에 실패했습니다.',
      );
      setErrorMessage(message);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 상단 헤더 */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600">
            <ShieldCheck className="h-4 w-4" />
            <span>Admin Analytics</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
            관리자 대시보드
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            서비스 회원·프롬프트 현황과 Google Analytics 4 지표를 한눈에
            확인합니다.
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={isRefreshing || isLoading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRefreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            <span>{isRefreshing ? '새로고침 중...' : '캐시 새로고침'}</span>
          </button>
          {dashboard?.updatedAt && (
            <span className="text-xs text-slate-400">
              마지막 업데이트: {formatTimestamp(dashboard.updatedAt)}
            </span>
          )}
        </div>
      </section>

      {/* 상단 탭 전환 */}
      <div className="flex items-center justify-between border-b border-slate-200">
        <div className="flex gap-1" role="tablist" aria-label="관리자 메뉴 탭">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'stats'}
            onClick={() => setActiveTab('stats')}
            className={`inline-flex cursor-pointer items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'stats'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>대시보드 통계</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'users'}
            onClick={() => setActiveTab('users')}
            className={`inline-flex cursor-pointer items-center gap-1.5 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'users'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>회원 관리</span>
          </button>
        </div>

        {activeTab === 'users' && !isUsersLoading && !usersError && usersPage && (
          <span className="hidden text-xs text-slate-500 sm:inline">
            총{' '}
            <strong className="font-semibold text-slate-800">
              {usersPage.totalElements.toLocaleString()}
            </strong>
            명의 회원
          </span>
        )}
      </div>

      {activeTab === 'stats' ? (
        <>
          {errorMessage && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
          <p className="font-medium">{errorMessage}</p>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-4 w-24 rounded bg-slate-200" />
              <div className="mt-4 h-7 w-20 rounded bg-slate-200" />
            </div>
          ))}
        </div>
      ) : (
        dashboard && (
          <>
            {/* GA4 상태 안내 배너 (미연동/오류 시에도 MySQL 통계는 정상 표시) */}
            {!dashboard.ga4.available && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <span className="font-semibold">GA4 연동 안내: </span>
                  <span>{dashboard.ga4.statusMessage}</span>
                </div>
              </div>
            )}

            {/* 핵심 KPI 카드 */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>전체 회원 수</span>
                  <Users className="h-4 w-4 text-indigo-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {dashboard.totalUsers.toLocaleString()}명
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  오늘 신규 가입{' '}
                  <strong className="font-semibold text-indigo-600">
                    +{dashboard.todayNewUsers.toLocaleString()}명
                  </strong>
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>오늘 신규 가입</span>
                  <UserPlus className="h-4 w-4 text-emerald-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {dashboard.todayNewUsers.toLocaleString()}명
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  KST 자정 기준 당일 가입자
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>전체 프롬프트</span>
                  <FileText className="h-4 w-4 text-violet-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {dashboard.totalPrompts.toLocaleString()}개
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  최근 7일 신규{' '}
                  <strong className="font-semibold text-violet-600">
                    +{dashboard.last7DaysNewPrompts.toLocaleString()}개
                  </strong>
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>활성 사용자 (GA4)</span>
                  <Activity className="h-4 w-4 text-sky-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {dashboard.ga4.last7DaysActiveUsers.toLocaleString()}명
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  최근 7일 기준 · 오늘{' '}
                  <strong className="font-semibold text-slate-700">
                    {dashboard.ga4.todayActiveUsers.toLocaleString()}명
                  </strong>
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>프롬프트 복사</span>
                  <Copy className="h-4 w-4 text-amber-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {dashboard.ga4.last7DaysPromptCopyCount.toLocaleString()}회
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  최근 7일 · 오늘{' '}
                  <strong className="font-semibold text-slate-700">
                    {dashboard.ga4.todayPromptCopyCount.toLocaleString()}회
                  </strong>
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>AI 개선 성공</span>
                  <Wand2 className="h-4 w-4 text-indigo-600" />
                </div>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {dashboard.ga4.last7DaysPromptImproveCount.toLocaleString()}회
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  최근 7일 · 오늘{' '}
                  <strong className="font-semibold text-slate-700">
                    {dashboard.ga4.todayPromptImproveCount.toLocaleString()}회
                  </strong>
                </p>
              </div>
            </section>

            {/* 페이지 조회수 요약 */}
            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Eye className="h-5 w-5 text-indigo-600" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    페이지 조회수
                  </p>
                  <p className="text-xs text-slate-500">
                    Google Analytics 4 기준
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-6 text-sm">
                <div>
                  <span className="text-xs text-slate-500">오늘 </span>
                  <strong className="font-bold text-slate-900">
                    {dashboard.ga4.todayPageViews.toLocaleString()}회
                  </strong>
                </div>
                <div>
                  <span className="text-xs text-slate-500">최근 7일 </span>
                  <strong className="font-bold text-indigo-600">
                    {dashboard.ga4.last7DaysPageViews.toLocaleString()}회
                  </strong>
                </div>
              </div>
            </section>

            {/* 인기 프롬프트 TOP 5 */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <PromptRankList
                title="좋아요 TOP 5 프롬프트"
                icon={<Heart className="h-4 w-4 text-rose-500" />}
                prompts={dashboard.topLikedPrompts}
                metricKey="likeCount"
              />
              <PromptRankList
                title="북마크 TOP 5 프롬프트"
                icon={<Bookmark className="h-4 w-4 text-amber-500" />}
                prompts={dashboard.topBookmarkedPrompts}
                metricKey="bookmarkCount"
              />
            </div>

            {/* 인기 페이지 경로 TOP 5 */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3.5">
                <BarChart3 className="h-4 w-4 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">
                  인기 페이지 경로 TOP 5 (최근 7일)
                </h2>
              </div>

              {dashboard.ga4.topPages.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-400">
                  {dashboard.ga4.available
                    ? '집계된 페이지 조회 데이터가 없습니다.'
                    : 'GA4 연동 후 인기 페이지 경로가 표시됩니다.'}
                </p>
              ) : (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs text-slate-500">
                        <th className="py-2 pr-4 font-semibold">순위</th>
                        <th className="py-2 pr-4 font-semibold">페이지 경로</th>
                        <th className="py-2 pr-4 font-semibold">페이지 제목</th>
                        <th className="py-2 pr-4 text-right font-semibold">
                          조회수
                        </th>
                        <th className="py-2 text-right font-semibold">
                          활성 사용자
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dashboard.ga4.topPages.map((pageItem, idx) => (
                        <tr key={`${pageItem.pagePath}-${idx}`}>
                          <td className="py-2.5 pr-4 font-semibold text-slate-700">
                            {idx + 1}
                          </td>
                          <td className="py-2.5 pr-4 font-mono text-xs text-indigo-600">
                            {pageItem.pagePath}
                          </td>
                          <td className="max-w-xs truncate py-2.5 pr-4 text-slate-600">
                            {pageItem.pageTitle || '-'}
                          </td>
                          <td className="py-2.5 pr-4 text-right font-semibold text-slate-900">
                            {pageItem.screenPageViews.toLocaleString()}
                          </td>
                          <td className="py-2.5 text-right text-slate-600">
                            {pageItem.activeUsers.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )
      )}
        </>
      ) : (
        /* 회원 관리 탭 */
        <div className="space-y-5">
          {/* 닉네임·이메일 검색창 + 상태 필터 */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
            <form
              onSubmit={handleUserSearchSubmit}
              className="flex flex-wrap gap-2"
            >
              <div className="relative min-w-56 flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={userSearchInput}
                  onChange={(e) => setUserSearchInput(e.target.value)}
                  placeholder="닉네임 또는 이메일로 검색..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>

              <select
                value={userStatusFilter}
                onChange={(e) => {
                  setUserStatusFilter(e.target.value as UserStatus | '');
                  setUserPageNum(0);
                }}
                aria-label="계정 상태 필터"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                <option value="">전체 상태</option>
                <option value="ACTIVE">정상</option>
                <option value="SUSPENDED">정지됨</option>
              </select>

              <button
                type="submit"
                className="cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
              >
                검색
              </button>
              {(userKeyword || userStatusFilter) && (
                <button
                  type="button"
                  onClick={handleResetUserSearch}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  초기화
                </button>
              )}
            </form>
          </section>

          {userActionError && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {userActionError}
            </div>
          )}

          {usersError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
              <p className="text-sm font-medium text-red-700">{usersError}</p>
              <button
                type="button"
                onClick={() => void loadUsers()}
                className="mt-4 cursor-pointer rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                다시 시도
              </button>
            </div>
          ) : isUsersLoading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-12 animate-pulse rounded-xl bg-slate-100"
                  />
                ))}
              </div>
            </div>
          ) : !usersPage || usersPage.content.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Users className="mx-auto h-10 w-10 text-slate-300" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">
                {userKeyword || userStatusFilter
                  ? '검색 조건에 맞는 회원이 없습니다'
                  : '등록된 회원이 없습니다'}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {userKeyword || userStatusFilter
                  ? '다른 검색어나 상태 필터로 다시 조회해 보세요.'
                  : '아직 가입한 회원이 없습니다.'}
              </p>
            </div>
          ) : (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[960px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">닉네임</th>
                      <th className="px-4 py-3">이메일</th>
                      <th className="px-4 py-3">가입 방식</th>
                      <th className="px-4 py-3">권한</th>
                      <th className="px-4 py-3">상태</th>
                      <th className="px-4 py-3 text-right">작성 프롬프트</th>
                      <th className="px-4 py-3">가입일시</th>
                      <th className="px-4 py-3 text-right">관리</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {usersPage.content.map((member) => {
                      const isProtectedAccount =
                        member.id === currentUser?.id ||
                        member.role === 'ADMIN';
                      const isSuspended = member.status === 'SUSPENDED';

                      return (
                        <tr
                          key={member.id}
                          className="transition-colors hover:bg-slate-50/70"
                        >
                          <td className="px-4 py-3 font-mono text-xs text-slate-500">
                            #{member.id}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-900">
                            {member.nickname}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {member.email}
                          </td>
                          <td className="px-4 py-3">
                            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                              {member.provider}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                member.role === 'ADMIN'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {member.role}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                isSuspended
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-emerald-50 text-emerald-700'
                              }`}
                            >
                              {isSuspended ? '정지됨' : '정상'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-800">
                            {member.promptCount.toLocaleString()}개
                          </td>
                          <td className="px-4 py-3 text-xs whitespace-nowrap text-slate-500">
                            {formatTimestamp(member.createdAt)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={isProtectedAccount || isActionSubmitting}
                                onClick={() =>
                                  setConfirmAction({
                                    type: isSuspended ? 'activate' : 'suspend',
                                    user: member,
                                  })
                                }
                                title={
                                  isProtectedAccount
                                    ? '관리자 계정은 정지할 수 없습니다.'
                                    : isSuspended
                                      ? '정지 해제'
                                      : '계정 정지'
                                }
                                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                  isSuspended
                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                                }`}
                              >
                                {isSuspended ? (
                                  <>
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>정지 해제</span>
                                  </>
                                ) : (
                                  <>
                                    <Ban className="h-3.5 w-3.5" />
                                    <span>정지</span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                disabled={isProtectedAccount || isActionSubmitting}
                                onClick={() =>
                                  setConfirmAction({
                                    type: 'delete',
                                    user: member,
                                  })
                                }
                                title={
                                  isProtectedAccount
                                    ? '관리자 계정은 삭제할 수 없습니다.'
                                    : '계정 삭제'
                                }
                                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>삭제</span>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 페이지네이션 */}
          {usersPage && usersPage.totalPages > 1 && (
            <nav
              aria-label="회원 목록 페이지네이션"
              className="flex items-center justify-center gap-1.5 pt-1"
            >
              <button
                type="button"
                disabled={userPageNum === 0}
                onClick={() =>
                  setUserPageNum((prev) => Math.max(0, prev - 1))
                }
                className="inline-flex cursor-pointer items-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="이전 페이지"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              {Array.from({ length: usersPage.totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setUserPageNum(idx)}
                  className={`h-9 min-w-9 cursor-pointer rounded-lg px-3 text-sm font-medium transition-colors ${
                    userPageNum === idx
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}

              <button
                type="button"
                disabled={
                  usersPage.last || userPageNum >= usersPage.totalPages - 1
                }
                onClick={() => setUserPageNum((prev) => prev + 1)}
                className="inline-flex cursor-pointer items-center rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="다음 페이지"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </div>
      )}

      {/* 정지 / 정지 해제 / 삭제 확인 모달 */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-user-confirm-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2
              id="admin-user-confirm-title"
              className="text-lg font-bold text-slate-900"
            >
              {confirmAction.type === 'suspend'
                ? '계정을 정지하시겠습니까?'
                : confirmAction.type === 'activate'
                  ? '계정 정지를 해제하시겠습니까?'
                  : '회원을 영구 삭제하시겠습니까?'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              대상 회원:{' '}
              <strong className="font-semibold text-slate-900">
                {confirmAction.user.nickname}
              </strong>{' '}
              ({confirmAction.user.email})
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              {confirmAction.type === 'suspend'
                ? '정지된 계정은 즉시 로그인 및 API 접근이 차단되며, 기존 리프레시 토큰이 만료됩니다.'
                : confirmAction.type === 'activate'
                  ? '정상 상태로 복구되면 다시 로그인 및 서비스 이용이 가능해집니다.'
                  : '삭제 시 해당 회원이 작성한 모든 프롬프트, 좋아요, 북마크 데이터가 함께 삭제되며 복구할 수 없습니다.'}
            </p>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={isActionSubmitting}
                onClick={() => setConfirmAction(null)}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                취소
              </button>
              <button
                type="button"
                disabled={isActionSubmitting}
                onClick={() => void handleConfirmUserAction()}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  confirmAction.type === 'delete'
                    ? 'bg-red-600 hover:bg-red-700'
                    : confirmAction.type === 'suspend'
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                }`}
              >
                {isActionSubmitting && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>
                  {confirmAction.type === 'suspend'
                    ? '정지하기'
                    : confirmAction.type === 'activate'
                      ? '정지 해제'
                      : '영구 삭제'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
