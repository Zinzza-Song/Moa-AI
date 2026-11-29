import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bookmark,
  Copy,
  Eye,
  FileText,
  Heart,
  Loader2,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  Users,
  Wand2,
} from 'lucide-react';
import { getAdminDashboard, refreshAdminDashboard } from '../api/stats';
import {
  AI_MODEL_LABEL_MAP,
  CATEGORY_LABEL_MAP,
  extractApiError,
} from '../constants/promptOptions';
import type { AiModel, PromptCategory } from '../types/prompt';
import type { AdminDashboardResponse, TopPromptStat } from '../types/stats';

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
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
                  <span>프롬프트 복사 (`prompt_copy`)</span>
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
                  <span>AI 개선 성공 (`prompt_improve`)</span>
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
                    페이지 조회수 (`page_view`)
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
    </div>
  );
}
