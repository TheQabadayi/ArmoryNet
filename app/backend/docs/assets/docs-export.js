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

  async function collectInlineCss() {
    let cssText = '';
    try {
      const res = await fetch('/docs-assets/docs.css');
      if (res.ok) {
        cssText += await res.text();
      }
    } catch (_) {
      // fallback: collect accessible rules
    }

    const styleTags = document.querySelectorAll('style');
    styleTags.forEach((tag) => {
      if (tag.textContent && tag.textContent.trim()) {
        cssText += `\n${tag.textContent}`;
      } else if (tag.sheet) {
        try {
          const rules = Array.from(tag.sheet.cssRules || [])
            .map((r) => r.cssText)
            .join('\n');
          if (rules) cssText += `\n${rules}`;
        } catch (_) {
          // ignore cross-origin or inaccessible sheets
        }
      }
    });

    cssText += `
/* Standalone export overflow-safe overrides */
html, body { max-width: 100%; overflow-x: hidden; }
.docs-topbar, .zoom-bar, .step-nav { display: none !important; }
.docs-main { max-width: 100%; padding: 20px 24px 40px; }
.card { overflow: visible; }
.table-wrap { overflow-x: visible; }
table { width: 100%; table-layout: auto; }
th, td, code, pre { overflow-wrap: anywhere; word-break: break-word; }
th { white-space: normal; }
.erd-viewport { overflow: visible; min-height: auto; padding: 12px 0; }
.erd-canvas { transform: none !important; display: block; width: 100% !important; min-width: 0 !important; }
.erd-canvas svg { max-width: 100% !important; width: 100% !important; height: auto !important; }
#redoc-container .menu-content { position: static !important; width: 100% !important; height: auto !important; max-height: none !important; }
#redoc-container .api-content { width: 100% !important; margin-left: 0 !important; }
`;
    return cssText;
  }

  async function exportHtml() {
    if (!htmlBtn) return;
    const pagePath = htmlBtn.getAttribute('data-page') || window.location.pathname;
    const lang = htmlBtn.getAttribute('data-lang') === 'en' ? 'en' : 'tr';
    const originalLabel = htmlBtn.textContent;
    htmlBtn.disabled = true;
    htmlBtn.textContent = lang === 'en' ? 'Preparing...' : 'Hazırlanıyor...';

    try {
      const cssText = await collectInlineCss();

      const cloneTarget =
        document.querySelector('main.docs-main') ||
        document.getElementById('redoc-container') ||
        document.body;

      const cloned = cloneTarget.cloneNode(true);
      cloned.querySelectorAll('.zoom-bar, .step-nav, .docs-topbar').forEach((el) => el.remove());

      const erdCanvas = cloned.querySelector('#erd-canvas');
      if (erdCanvas) {
        erdCanvas.style.transform = 'none';
      }

      const safeTitle = document.title || 'ArmoryNet Docs';
      const wrapperOpen = cloned.tagName === 'BODY' ? '' : '<div class="export-shell">';
      const wrapperClose = cloned.tagName === 'BODY' ? '' : '</div>';

      const standaloneHtml = `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle.replace(/</g, '&lt;')}</title>
  <style>${cssText}</style>
</head>
<body>
  ${wrapperOpen}${cloned.outerHTML}${wrapperClose}
</body>
</html>`;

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
