import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="border-b border-slate-100 pb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Privacy Policy</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            개인정보 처리방침
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            시행일: <span className="font-medium text-slate-700">2026년 11월 29일</span>
          </p>
        </div>

        <div className="mt-6 space-y-7 text-sm leading-relaxed text-slate-700">
          <p>
            MoaAI(이하 &ldquo;서비스&rdquo;)는 이용자의 개인정보를 소중히 다루며,
            관련 법령을 준수하여 아래와 같이 개인정보 처리방침을 안내합니다.
          </p>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              1. 수집하는 개인정보 항목
            </h2>
            <p className="text-slate-600">
              서비스는 Google, 카카오, 네이버 소셜 로그인(OAuth 2.0)을 통해 회원가입
              및 로그인을 진행하며, 아래의 정보를 수집합니다.
            </p>
            <ul className="list-disc space-y-1 pl-5 text-slate-600">
              <li>
                <span className="font-semibold text-slate-800">필수 항목:</span>{' '}
                이메일, 닉네임, 소셜 식별자
              </li>
              <li>
                <span className="font-semibold text-slate-800">선택 항목:</span>{' '}
                프로필 이미지
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              2. 개인정보의 이용 목적
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-slate-600">
              <li>회원 식별 및 JWT 기반 로그인 인증 유지</li>
              <li>
                프롬프트 작성, 좋아요, 북마크, AI 프롬프트 개선 등 커뮤니티 및 AI
                기능 제공
              </li>
              <li>이용자 문의 대응 및 서비스 운영 관리</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              3. 개인정보의 보유 및 이용 기간
            </h2>
            <p className="text-slate-600">
              수집된 개인정보는 서비스 이용 기간 동안 보유하며, 회원이 탈퇴하거나
              개인정보 삭제를 요청하는 경우 지체 없이 파기합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              4. 개인정보의 제3자 제공
            </h2>
            <p className="text-slate-600">
              서비스는 이용자의 사전 동의 없이 개인정보를 외부에 제공하지 않습니다.
              다만, 간편 로그인을 위해 Google, 카카오, 네이버의 OAuth 2.0 인증
              절차를 사용합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              5. 개인정보 관련 문의처
            </h2>
            <p className="text-slate-600">
              개인정보 처리와 관련한 문의, 열람, 정정 또는 삭제 요청은 아래 이메일로
              연락해 주시기 바랍니다.
            </p>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700">
              문의 이메일:{' '}
              <a
                href="mailto:kjhpro158@gmail.com"
                className="font-semibold text-indigo-600 underline underline-offset-2 hover:text-indigo-700"
              >
                kjhpro158@gmail.com
              </a>
            </div>
          </section>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>홈으로 돌아가기</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
