(function initDocsExport() {
  const htmlBtn = document.getElementById('export-html-btn');
  const pdfBtn = document.getElementById('export-pdf-btn');

  function getFileBase(pagePath, lang) {
    const map = {
      '/api-docs': 'armorynet-api-docs',
      '/erd-docs': 'armorynet-erd-docs',
      '/normalization-doc': 'armorynet-normalization-doc'
    };
    const base = map[pagePath] || 'armorynet-docs';
    return `${base}-${lang}`;
  }

  function escapeHtmlText(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  async function collectInlineCss(includeStyleSheets) {
    let cssText = '';
    try {
      const res = await fetch('/docs-assets/docs.css');
      if (res.ok) {
        cssText += await res.text();
      }
    } catch (_) {
      // ignore
    }

    if (includeStyleSheets) {
      Array.from(document.styleSheets).forEach((sheet) => {
        try {
          if (sheet.href && sheet.href.includes('/docs-assets/docs.css')) {
            return;
          }
          const rules = Array.from(sheet.cssRules || [])
            .map((r) => r.cssText)
            .join('\n');
          if (rules) {
            cssText += `\n${rules}`;
          }
        } catch (_) {
          if (sheet.ownerNode && sheet.ownerNode.textContent) {
            cssText += `\n${sheet.ownerNode.textContent}`;
          }
        }
      });
    }

    cssText += `
/* Standalone export overflow-safe overrides */
html, body { max-width: 100%; overflow-x: hidden; }
.docs-topbar, .zoom-bar { display: none !important; }
.docs-main { max-width: 1420px; width: 100%; margin: 0 auto; padding: 20px 24px 40px; }
.card { overflow: visible; }
.table-wrap { overflow-x: visible; width: 100%; }
table { width: 100%; table-layout: auto; }
th, td, code, pre { overflow-wrap: anywhere; word-break: break-word; }
th { white-space: normal; }
.erd-viewport { overflow: visible; min-height: auto; padding: 12px 0; }
.erd-canvas { transform: none !important; display: block; width: 100% !important; min-width: 0 !important; }
.erd-canvas svg { max-width: 100% !important; width: 100% !important; height: auto !important; display: block; }
#redoc-container { min-height: 100vh; width: 100%; overflow-x: hidden; }
#redoc-container pre, #redoc-container code { white-space: pre-wrap !important; overflow-wrap: anywhere !important; word-break: break-word !important; }
`;
    return cssText;
  }

  async function buildApiDocsHtml(lang) {
    const [cssText, specRes, redocRes] = await Promise.all([
      collectInlineCss(false),
      fetch(`/api-docs/openapi.json?lang=${encodeURIComponent(lang)}`),
      fetch('/docs-assets/redoc.standalone.js')
    ]);

    if (!specRes.ok || !redocRes.ok) {
      throw new Error('Failed to fetch OpenAPI spec or ReDoc bundle');
    }

    const specJson = await specRes.text();
    const redocBlob = await redocRes.blob();
    const redocDataUrl = await blobToDataUrl(
      new Blob([redocBlob], { type: 'text/javascript;charset=utf-8' })
    );

    const safeSpec = specJson.replace(/<\/script/gi, '<\\/script');
    const safeTitle = escapeHtmlText(document.title || 'ArmoryNet API Docs');

    const initScript = `
(function () {
  var spec = ${safeSpec};
  var container = document.getElementById('redoc-container');
  if (!container || typeof window.Redoc === 'undefined') return;
  window.Redoc.init(spec, {
    scrollYOffset: 0,
    hideDownloadButton: false,
    expandResponses: '200,201',
    jsonSampleExpandLevel: 2,
    sortTagsAlphabetically: false,
    theme: {
      colors: {
        primary: { main: '#146c43' },
        success: { main: '#146c43' },
        warning: { main: '#b86b00' },
        error: { main: '#b42318' },
        text: { primary: '#0f2419', secondary: '#445d4f' }
      },
      typography: {
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif",
        headings: {
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif",
          fontWeight: '700'
        },
        code: {
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
        }
      },
      sidebar: {
        backgroundColor: '#f4f7f5',
        textColor: '#0f2419',
        activeTextColor: '#0f4c31'
      },
      rightPanel: {
        backgroundColor: '#0f2419'
      }
    }
  }, container);
})();`;

    const initDataUrl = await blobToDataUrl(
      new Blob([initScript], { type: 'text/javascript;charset=utf-8' })
    );

    return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>${cssText}</style>
</head>
<body>
  <div id="redoc-container" data-lang="${lang}"></div>
  <script src="${redocDataUrl}"></script>
  <script src="${initDataUrl}"></script>
</body>
</html>`;
  }

  async function buildStaticDocsHtml(lang) {
    const cssText = await collectInlineCss(true);
    const cloneTarget = document.querySelector('main.docs-main') || document.body;
    const cloned = cloneTarget.cloneNode(true);
    cloned.querySelectorAll('.zoom-bar, .docs-topbar').forEach((el) => el.remove());

    const erdCanvas = cloned.querySelector('#erd-canvas');
    if (erdCanvas) {
      erdCanvas.style.transform = 'none';
      erdCanvas.style.width = '100%';
    }

    const erdSvg = cloned.querySelector('#erd-mermaid svg');
    if (erdSvg) {
      erdSvg.style.maxWidth = '100%';
      erdSvg.style.width = '100%';
      erdSvg.style.height = 'auto';
    }

    const safeTitle = escapeHtmlText(document.title || 'ArmoryNet Docs');

    return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <style>${cssText}</style>
</head>
<body>
  ${cloned.outerHTML}
</body>
</html>`;
  }

  async function exportHtml() {
    if (!htmlBtn) return;
    const pagePath = htmlBtn.getAttribute('data-page') || window.location.pathname;
    const lang = htmlBtn.getAttribute('data-lang') === 'en' ? 'en' : 'tr';
    const originalLabel = htmlBtn.textContent;
    htmlBtn.disabled = true;
    htmlBtn.textContent = lang === 'en' ? 'Preparing...' : 'Hazırlanıyor...';

    try {
      const standaloneHtml =
        pagePath === '/api-docs'
          ? await buildApiDocsHtml(lang)
          : await buildStaticDocsHtml(lang);

      const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${getFileBase(pagePath, lang)}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      htmlBtn.disabled = false;
      htmlBtn.textContent = originalLabel;
    }
  }

  function exportPdf() {
    window.print();
  }

  if (htmlBtn) htmlBtn.addEventListener('click', exportHtml);
  if (pdfBtn) pdfBtn.addEventListener('click', exportPdf);
})();
