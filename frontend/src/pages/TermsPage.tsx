import { ArrowLeft, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';

export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="border-b border-slate-100 pb-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <FileText className="h-3.5 w-3.5" />
            <span>Terms of Service</span>
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            서비스 이용약관
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            시행일:{' '}
            <span className="font-medium text-slate-700">2026년 11월 29일</span>
          </p>
        </div>

        <div className="mt-6 space-y-7 text-sm leading-relaxed text-slate-700">
          <p>
            본 약관은 MoaAI(이하 &ldquo;서비스&rdquo;)가 제공하는 모든 웹 서비스의
            이용 조건 및 절차, 이용자와 운영자 간의 권리·의무 및 책임 사항을
            규정함을 목적으로 합니다.
          </p>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. 목적</h2>
            <p className="text-slate-600">
              이 약관은 MoaAI가 제공하는 AI 프롬프트 공유, AI 프롬프트 자동 개선,
              AI 뉴스 및 유튜브 영상 큐레이션 서비스의 이용과 관련하여 필요한
              기본적인 사항을 정하는 것을 목적으로 합니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              2. 회원가입 및 계정
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-slate-600">
              <li>
                서비스는 Google, 카카오, 네이버 소셜 로그인(OAuth 2.0)을 통해
                회원가입 및 로그인이 이루어집니다.
              </li>
              <li>
                이용자는 본인의 계정을 선량한 관리자의 주의로 관리해야 하며,
                타인의 계정을 도용하거나 부정하게 이용해서는 안 됩니다.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              3. 게시물 및 저작권
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-slate-600">
              <li>
                이용자가 서비스 내에 작성·등록한 프롬프트 등 게시물의 저작권은
                해당 작성자에게 귀속됩니다.
              </li>
              <li>
                작성자는 서비스 내 게시물 노출, 검색, 공유 및 서비스 운영에 필요한
                범위 내에서 MoaAI가 게시물을 이용하는 것을 허락합니다.
              </li>
              <li>
                관련 법령에 위반되거나 불법·유해한 내용, 타인의 권리(저작권,
                명예 등)를 침해하는 게시물은 사전 통보 없이 삭제될 수 있습니다.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              4. AI 기능 면책
            </h2>
            <p className="text-slate-600">
              서비스에서 제공하는 AI 프롬프트 개선 결과 및 AI 뉴스·영상 큐레이션
              요약은 참고용 정보이며, 그 정확성·완전성·특정 목적에의 적합성을
              보장하지 않습니다. AI 결과물의 활용에 대한 판단과 책임은 이용자
              본인에게 있습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              5. 서비스 변경 및 중단
            </h2>
            <p className="text-slate-600">
              운영자는 운영상 또는 기술상의 필요에 따라 제공하고 있는 서비스의
              일부 또는 전부를 변경하거나 중단할 수 있으며, 시스템 점검이나
              불가피한 사유로 서비스 제공이 일시 중단될 수 있습니다.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">6. 문의처</h2>
            <p className="text-slate-600">
              서비스 이용약관 또는 서비스 이용과 관련한 문의 사항은 아래 이메일로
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
