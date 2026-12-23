type GoneLocale = 'en' | 'uk';

const GONE_COPY: Record<GoneLocale, { readonly message: string; readonly link: string }> = {
  en: { message: 'This project is no longer available', link: 'See our projects' },
  uk: { message: 'Цей проєкт більше недоступний', link: 'Переглянути наші проєкти' },
};

const GONE_STYLE =
  ':root{color-scheme:light dark}' +
  'body{margin:0;min-height:100vh;display:grid;place-items:center;text-align:center;padding:1.5rem;' +
  'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:Canvas;color:CanvasText}' +
  'h1{font-size:1.5rem;margin:0 0 1rem}' +
  'a{color:#5B4FD2;font-weight:600}' +
  '@media (prefers-color-scheme:dark){a{color:#A99FF5}}';

export function goneLocale(pathname: string): GoneLocale {
  return /^\/uk(?:\/|$)/.test(pathname) ? 'uk' : 'en';
}

export function goneResponse(pathname: string): Response {
  const locale = goneLocale(pathname);
  const { message, link } = GONE_COPY[locale];
  const html =
    `<!doctype html><html lang="${locale}"><head><meta charset="utf-8">` +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    `<meta name="robots" content="noindex"><title>${message}</title>` +
    `<style>${GONE_STYLE}</style></head>` +
    `<body><main><h1>${message}</h1><a href="/${locale}/projects">${link}</a></main></body></html>`;

  return new Response(html, {
    status: 410,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  });
}
