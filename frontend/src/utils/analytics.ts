const GA_MEASUREMENT_ID = 'G-XZELNNCRSH';
const PRODUCTION_HOSTNAME = 'moaai.duckdns.org';
const GA_SCRIPT_ID = 'ga4-gtag-script';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let lastTrackedPath: string | null = null;

function isProductionAnalyticsEnabled(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.location.hostname === PRODUCTION_HOSTNAME
  );
}

export function initGA(): void {
  if (!isProductionAnalyticsEnabled()) return;

  if (!document.getElementById(GA_SCRIPT_ID)) {
    const script = document.createElement('script');
    script.id = GA_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
  }

  window.dataLayer = window.dataLayer || [];
  if (!window.gtag) {
    window.gtag = function gtag() {
      // gtag.js는 표준 arguments 객체를 dataLayer로 전달해야 이벤트를 정상 처리한다.
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
    });
  }
}

export function trackPageView(path: string): void {
  if (!isProductionAnalyticsEnabled() || typeof window.gtag !== 'function') {
    return;
  }
  if (lastTrackedPath === path) {
    return;
  }
  lastTrackedPath = path;

  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}

export function trackEvent(
  eventName: string,
  params?: Record<string, unknown>,
): void {
  if (!isProductionAnalyticsEnabled() || typeof window.gtag !== 'function') {
    return;
  }

  window.gtag('event', eventName, params);
}
