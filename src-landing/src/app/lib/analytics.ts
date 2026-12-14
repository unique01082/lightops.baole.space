const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
  }
}

function trackEvent(name: string, params?: Record<string, unknown>) {
  if (typeof window.gtag === 'function') window.gtag('event', name, params);
}

function onClick(e: MouseEvent) {
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a) return;
  let u: URL;
  try {
    u = new URL(a.href, window.location.href);
  } catch {
    return;
  }
  if (u.hostname !== 'github.com') return;
  const path = u.pathname.replace(/\/+$/, '');
  if (path.includes('/releases/download/')) {
    const ext = (path.split('.').pop() ?? '').toLowerCase();
    trackEvent('download_click', { file_ext: ext });
  } else if (path === '/unique01082/lightops.baole.space') {
    trackEvent('github_star_click');
  } else if (/\/releases(\/latest|\/tag\/[^/]+)?$/.test(path)) {
    trackEvent('release_notes_click');
  }
}

// The landing has a single route, so every hit reports '/' as page path and the static document.title, and only the referrer's origin:
// document.location and document.referrer could otherwise carry a query
// (UTM, OAuth code/state, emails) to Google.
function analyticsPage() {
  return {
    page_path: '/',
    page_location: `${window.location.origin}/`,
    page_title: document.title,
  };
}

function analyticsReferrer() {
  return document.referrer ? `${new URL(document.referrer).origin}/` : '';
}

export function initAnalytics() {
  if (!GA_ID) return;
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  // gtag.js only reads the `arguments` object; an array pushed here is silently ignored.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer.push(arguments);
  };
  // Order matters: the Google tag self-configures on 'js' and sends its own page_view built from the raw
  // document.location (query included), document.referrer and document.title, ignoring send_page_view on
  // 'config'. Setting send_page_view:false and the normalized page before 'js' suppresses that hit.
  window.gtag('set', { ...analyticsPage(), page_referrer: analyticsReferrer(), send_page_view: false });
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { send_page_view: false });
  // SPA with a single route "/", no router: one manual, normalized page_view on load
  window.gtag('event', 'page_view', analyticsPage());
  document.addEventListener('click', onClick, { capture: true });
}
