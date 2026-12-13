(function initApiDocs() {
  const container = document.getElementById('redoc-container');
  if (!container || typeof window.Redoc === 'undefined') return;

  const lang = container.getAttribute('data-lang') === 'en' ? 'en' : 'tr';
  const specUrl = `/api-docs/openapi.json?lang=${encodeURIComponent(lang)}`;

  window.Redoc.init(
    specUrl,
    {
      scrollYOffset: 58,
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
    },
    container
  );
})();
