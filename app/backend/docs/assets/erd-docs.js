(function initErdDocs() {
  const canvas = document.getElementById('erd-canvas');
  const diagramEl = document.getElementById('erd-mermaid');
  const zoomLabel = document.getElementById('zoom-label');
  const zoomInBtn = document.getElementById('zoom-in');
  const zoomOutBtn = document.getElementById('zoom-out');
  const zoomResetBtn = document.getElementById('zoom-reset');

  let scale = 1;

  function applyZoom(nextScale) {
    scale = Math.min(Math.max(nextScale, 0.5), 2.5);
    if (canvas) {
      canvas.style.transform = `scale(${scale})`;
    }
    if (zoomLabel) {
      zoomLabel.textContent = `${Math.round(scale * 100)}%`;
    }
  }

  if (zoomInBtn) zoomInBtn.addEventListener('click', () => applyZoom(scale + 0.15));
  if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => applyZoom(scale - 0.15));
  if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => applyZoom(1));

  if (typeof window.mermaid !== 'undefined' && diagramEl) {
    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      themeVariables: {
        primaryColor: '#e6f4ec',
        primaryTextColor: '#0f2419',
        primaryBorderColor: '#146c43',
        lineColor: '#0f4c31',
        secondaryColor: '#f4f7f5',
        tertiaryColor: '#ffffff',
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Inter, sans-serif",
        fontSize: '13px'
      },
      er: {
        useMaxWidth: false,
        layoutDirection: 'TB',
        minEntityWidth: 150,
        entityPadding: 12
      }
    });
    window.mermaid.run({ nodes: [diagramEl] });
  }
})();
