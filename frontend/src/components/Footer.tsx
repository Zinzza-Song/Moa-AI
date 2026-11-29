import { ArrowUp, Cpu } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';

const footerLinkClass = ({ isActive }: { isActive: boolean }) =>
  `transition-colors hover:text-slate-900 ${
    isActive ? 'font-semibold text-slate-900' : ''
  }`;

export function Footer() {
  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-200 bg-white text-xs text-slate-500">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* 상단 바 */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 py-3">
          <nav
            aria-label="푸터 메뉴"
            className="flex flex-wrap items-center gap-y-1"
          >
            <NavLink to="/" end className={footerLinkClass}>
              프롬프트
            </NavLink>
            <span aria-hidden="true" className="mx-2.5 text-slate-200">
              |
            </span>
            <NavLink to="/news" className={footerLinkClass}>
              AI 뉴스
            </NavLink>
            <span aria-hidden="true" className="mx-2.5 text-slate-200">
              |
            </span>
            <NavLink to="/terms" className={footerLinkClass}>
              이용약관
            </NavLink>
            <span aria-hidden="true" className="mx-2.5 text-slate-200">
              |
            </span>
            <NavLink to="/privacy" className={footerLinkClass}>
              개인정보처리방침
            </NavLink>
            <span aria-hidden="true" className="mx-2.5 text-slate-200">
              |
            </span>
            <a
              href="mailto:kjhpro158@gmail.com"
              className="transition-colors hover:text-slate-900"
            >
              문의하기
            </a>
          </nav>

          <button
            type="button"
            onClick={handleScrollTop}
            aria-label="맨 위로 이동"
            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowUp className="h-3 w-3" />
            <span>TOP</span>
          </button>
        </div>

        {/* 하단 메인 영역 */}
        <div className="flex flex-col items-start justify-between gap-5 py-6 md:flex-row md:items-center">
          {/* 좌측: 로고 */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-slate-900"
          >
            <img
              src="/logo.png"
              alt="MoaAI"
              className="h-7 w-7 rounded-lg object-cover"
            />
            <span>MoaAI</span>
          </Link>

          {/* 중앙: 서비스 정보 & 저작권 */}
          <div className="space-y-1 leading-relaxed text-slate-500">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>서비스명: MoaAI</span>
              <span aria-hidden="true" className="text-slate-300">
                |
              </span>
              <span>운영: songzinzza</span>
              <span aria-hidden="true" className="text-slate-300">
                |
              </span>
              <span>
                E-mail:{' '}
                <a
                  href="mailto:kjhpro158@gmail.com"
                  className="hover:text-slate-700 hover:underline"
                >
                  kjhpro158@gmail.com
                </a>
              </span>
            </p>
            <p>
              MoaAI는 AI 프롬프트 공유 및 최신 AI 뉴스 큐레이션 서비스를
              제공합니다.
            </p>
            <p className="pt-1.5 text-[11px] text-slate-400">
              Copyright © 2026 MoaAI. All rights reserved.
            </p>
          </div>

          {/* 우측: 심플 배지 */}
          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] font-medium text-slate-600">
            <Cpu className="h-3.5 w-3.5 text-indigo-600" />
            <span>AI Prompt &amp; News Platform</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
