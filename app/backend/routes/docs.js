const fs = require('fs');
const path = require('path');
const express = require('express');
const router = express.Router();

const { buildOpenApiSpec } = require('../docs/openapiSpec');
const { MERMAID_ERD, RELATIONSHIPS, TABLE_SUMMARIES } = require('../docs/erdData');
const {
  UNF_SAMPLE_ROWS,
  STAGE_TRANSITIONS,
  PER_TABLE_NORMALIZATION,
  DERIVED_VIEWS
} = require('../docs/normalizationData');

const ASSETS_DIR = path.join(__dirname, '..', 'docs', 'assets');
const NODE_MODULES_DIR = path.join(__dirname, '..', 'node_modules');

// Strict static asset allow-list (no user-controlled paths / zero traversal risk)
const ALLOWED_ASSETS = {
  'docs.css': { file: path.join(ASSETS_DIR, 'docs.css'), type: 'text/css; charset=utf-8' },
  'api-docs.js': { file: path.join(ASSETS_DIR, 'api-docs.js'), type: 'application/javascript; charset=utf-8' },
  'erd-docs.js': { file: path.join(ASSETS_DIR, 'erd-docs.js'), type: 'application/javascript; charset=utf-8' },
  'docs-export.js': { file: path.join(ASSETS_DIR, 'docs-export.js'), type: 'application/javascript; charset=utf-8' },
  'redoc.standalone.js': {
    file: path.join(NODE_MODULES_DIR, 'redoc', 'bundles', 'redoc.standalone.js'),
    type: 'application/javascript; charset=utf-8'
  },
  'mermaid.min.js': {
    file: path.join(NODE_MODULES_DIR, 'mermaid', 'dist', 'mermaid.min.js'),
    type: 'application/javascript; charset=utf-8'
  }
};

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getLang(req) {
  return String(req.query.lang || '').toLowerCase() === 'en' ? 'en' : 'tr';
}

function T(lang, tr, en) {
  return lang === 'en' ? en : tr;
}

function renderTopbar(activePath, lang) {
  const links = [
    { href: `/api-docs?lang=${lang}`, path: '/api-docs', label: T(lang, 'API Docs (ReDoc)', 'API Docs (ReDoc)') },
    { href: `/erd-docs?lang=${lang}`, path: '/erd-docs', label: T(lang, 'ERD Diyagramı', 'ERD Diagram') },
    { href: `/normalization-doc?lang=${lang}`, path: '/normalization-doc', label: T(lang, 'Normalizasyon', 'Normalization') }
  ];

  const navHtml = links
    .map(
      (item) =>
        `<a class="docs-nav-link${item.path === activePath ? ' active' : ''}" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
    )
    .join('');

  return `
  <header class="docs-topbar">
    <a class="docs-brand" href="/api-docs?lang=${lang}">
      <span>ArmoryNet</span>
      <span class="docs-brand-badge">${escapeHtml(T(lang, 'Teknik Dokümantasyon', 'Technical Docs'))}</span>
    </a>
    <nav class="docs-nav">${navHtml}</nav>
    <div class="docs-controls">
      <button type="button" class="export-btn" id="export-html-btn" data-page="${escapeHtml(activePath)}" data-lang="${escapeHtml(lang)}">${escapeHtml(T(lang, 'HTML İndir', 'Download HTML'))}</button>
      <button type="button" class="export-btn export-btn-pdf" id="export-pdf-btn" data-page="${escapeHtml(activePath)}" data-lang="${escapeHtml(lang)}">${escapeHtml(T(lang, 'PDF İndir', 'Download PDF'))}</button>
      <div class="lang-switch" role="group" aria-label="Language">
        <a class="lang-btn${lang === 'tr' ? ' active' : ''}" href="${escapeHtml(activePath)}?lang=tr">TR</a>
        <a class="lang-btn${lang === 'en' ? ' active' : ''}" href="${escapeHtml(activePath)}?lang=en">EN</a>
      </div>
      <a class="portal-btn" href="/">${escapeHtml(T(lang, '← ArmoryNet Portal', '← ArmoryNet Portal'))}</a>
    </div>
  </header>`;
}

function renderShell({ title, lang, activePath, bodyHtml, scripts = [] }) {
  const allScripts = [...scripts, '/docs-assets/docs-export.js'];
  const scriptTags = allScripts
    .map((src) => `<script src="${escapeHtml(src)}" defer></script>`)
    .join('\n  ');

  return `<!doctype html>
<html lang="${escapeHtml(lang)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — ArmoryNet</title>
  <link rel="stylesheet" href="/docs-assets/docs.css" />
</head>
<body>
  ${renderTopbar(activePath, lang)}
  ${bodyHtml}
  ${scriptTags}
</body>
</html>`;
}

// Strict static asset endpoint
router.get('/docs-assets/:name', (req, res) => {
  const entry = ALLOWED_ASSETS[req.params.name];
  if (!entry || !fs.existsSync(entry.file)) {
    return res.status(404).json({ error: 'Asset not found.' });
  }
  res.setHeader('Content-Type', entry.type);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.sendFile(entry.file);
});

// OpenAPI 3.0.3 JSON specification (TR & EN)
router.get('/api-docs/openapi.json', (req, res) => {
  const lang = getLang(req);
  res.setHeader('Cache-Control', 'no-store');
  return res.json(buildOpenApiSpec(lang));
});

// 1. /api-docs — ReDoc API Documentation
router.get('/api-docs', (req, res) => {
  const lang = getLang(req);
  const html = renderShell({
    title: T(lang, 'API Dokümantasyonu (ReDoc)', 'API Documentation (ReDoc)'),
    lang,
    activePath: '/api-docs',
    bodyHtml: `<div id="redoc-container" data-lang="${escapeHtml(lang)}"></div>`,
    scripts: ['/docs-assets/redoc.standalone.js', '/docs-assets/api-docs.js']
  });
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(html);
});

// 2. /erd-docs — Mermaid.js ER Diagram + All Relationships & Tables
router.get('/erd-docs', (req, res) => {
  const lang = getLang(req);

  const relRows = RELATIONSHIPS.map(
    (r) => `
      <tr>
        <td><strong>${r.id}</strong></td>
        <td><strong>${escapeHtml(r.parent)}</strong> → <strong>${escapeHtml(r.child)}</strong></td>
        <td><span class="badge badge-green">${escapeHtml(r.cardinality)}</span> <code title="Crow's Foot">${escapeHtml(r.notation)}</code></td>
        <td><code>${escapeHtml(r.constraint)}</code></td>
        <td><code>${escapeHtml(r.columns)}</code></td>
        <td><span class="badge badge-warn">${escapeHtml(r.rule)}</span></td>
        <td>${escapeHtml(lang === 'en' ? r.en : r.tr)}</td>
      </tr>`
  ).join('');

  const tableRows = TABLE_SUMMARIES.map(
    (tb, i) => `
      <tr>
        <td><strong>${i + 1}</strong></td>
        <td><strong><code>${escapeHtml(tb.name)}</code></strong></td>
        <td><code>${escapeHtml(tb.pk)}</code></td>
        <td>${escapeHtml(tb.unique)}</td>
        <td>${escapeHtml(tb.checks)}</td>
        <td>${escapeHtml(lang === 'en' ? tb.en : tb.tr)}</td>
      </tr>`
  ).join('');

  const bodyHtml = `
  <main class="docs-main">
    <section class="hero">
      <h1>${escapeHtml(T(lang, 'ArmoryNet Veritabanı ER Diyagramı ve İlişki Haritası', 'ArmoryNet Database ER Diagram & Relationships Reference'))}</h1>
      <p>${escapeHtml(
        T(
          lang,
          'MySQL 8.0 (InnoDB · utf8mb4) şemasındaki tüm 12 tablonun Crow’s Foot notasyonu ile Mermaid.js ER diyagramı, 27 yabancı anahtar ilişkisi (bileşik FK’lar dahil), kısıt kuralları ve tablo referansları.',
          'Interactive Mermaid.js Crow’s Foot ER diagram covering all 12 MySQL 8.0 (InnoDB · utf8mb4) tables, followed by the complete catalog of all 27 foreign key relationships (including composite FKs), referential rules, and table summaries.'
        )
      )}</p>
    </section>

    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">${escapeHtml(T(lang, 'Toplam Tablo', 'Total Tables'))}</div>
        <div class="kpi-value">12</div>
        <div class="kpi-sub">${escapeHtml(T(lang, 'InnoDB · utf8mb4_0900_ai_ci', 'InnoDB · utf8mb4_0900_ai_ci'))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${escapeHtml(T(lang, 'Yabancı Anahtar (FK)', 'Foreign Keys'))}</div>
        <div class="kpi-value">27</div>
        <div class="kpi-sub">${escapeHtml(T(lang, '4 bileşik FK · Tümü RESTRICT', '4 composite FKs · All RESTRICT'))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${escapeHtml(T(lang, 'Türetilmiş Görünüm', 'Derived Views'))}</div>
        <div class="kpi-value">5</div>
        <div class="kpi-sub">${escapeHtml(T(lang, 'Anlık stok, SLA ve ağırlık', 'Live stock, SLA & cargo weight'))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${escapeHtml(T(lang, 'Tetikleyici & Prosedür', 'Triggers & Procedures'))}</div>
        <div class="kpi-value">12 + 2</div>
        <div class="kpi-sub">${escapeHtml(T(lang, 'FEFO kilitleme + Soft Lifecycle', 'FEFO locking + Soft Lifecycle'))}</div>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2>${escapeHtml(T(lang, '1. Mermaid.js ER Diyagramı (Crow’s Foot Notasyonu — 12 Tablo)', '1. Mermaid.js ER Diagram (Crow’s Foot Notation — 12 Tables)'))}</h2>
        <div class="zoom-bar">
          <button type="button" class="zoom-btn" id="zoom-out">−</button>
          <span class="badge badge-gray" id="zoom-label">100%</span>
          <button type="button" class="zoom-btn" id="zoom-in">+</button>
          <button type="button" class="zoom-btn" id="zoom-reset">${escapeHtml(T(lang, 'Sıfırla', 'Reset'))}</button>
        </div>
      </div>
      <div class="erd-viewport">
        <div id="erd-canvas" class="erd-canvas">
          <pre id="erd-mermaid" class="mermaid">${escapeHtml(MERMAID_ERD)}</pre>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2>${escapeHtml(T(lang, '2. Tüm Tablo İlişkileri ve Yabancı Anahtar Matrisi (27 İlişki)', '2. Complete Entity Relationships & Foreign Key Matrix (27 Relationships)'))}</h2>
        <span class="badge badge-green">${escapeHtml(T(lang, 'Tamamında ON DELETE / UPDATE RESTRICT', 'All ON DELETE / UPDATE RESTRICT'))}</span>
      </div>
      <div class="card-body">
        <div class="callout">
          ${escapeHtml(
            T(
              lang,
              'Not: DocumentSequences (12. tablo) bağımsız bir kilitli sayaç tablosudur; uygulama katmanında SELECT ... FOR UPDATE ile SupplyTickets (TCK-YYYY-NNNN) ve Dispatches (DSP-YYYY-NNNN) belge numaralarını boşluksuz üretir. Diğer 11 tablo aşağıdaki 27 yabancı anahtar ile sıkı biçimde birbirine bağlıdır.',
              'Note: DocumentSequences (table #12) is a standalone row-locked sequence table used with SELECT ... FOR UPDATE to allocate gapless SupplyTickets (TCK-YYYY-NNNN) and Dispatches (DSP-YYYY-NNNN) numbers. The other 11 tables are strictly linked through the 27 foreign keys below.'
            )
          )}
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>${escapeHtml(T(lang, 'Üst → Alt Tablo', 'Parent → Child'))}</th>
              <th>${escapeHtml(T(lang, 'Kardinalite', 'Cardinality'))}</th>
              <th>${escapeHtml(T(lang, 'FK Kısıt Adı', 'FK Constraint'))}</th>
              <th>${escapeHtml(T(lang, 'Anahtar Eşleşmesi', 'Key Mapping'))}</th>
              <th>${escapeHtml(T(lang, 'Bütünlük Kuralı', 'Referential Action'))}</th>
              <th>${escapeHtml(T(lang, 'İş Kuralı & Açıklama', 'Business Rule & Meaning'))}</th>
            </tr>
          </thead>
          <tbody>${relRows}</tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2>${escapeHtml(T(lang, '3. Tüm 12 Tablonun Anahtar & Kısıt Özeti', '3. Primary Key, Unique & Constraint Summary (All 12 Tables)'))}</h2>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>${escapeHtml(T(lang, 'Tablo', 'Table'))}</th>
              <th>PK</th>
              <th>${escapeHtml(T(lang, 'Tekil / Aday Anahtarlar', 'Unique / Candidate Keys'))}</th>
              <th>${escapeHtml(T(lang, 'CHECK & Tetikleyiciler', 'CHECK & Triggers'))}</th>
              <th>${escapeHtml(T(lang, 'Amaç', 'Purpose'))}</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    </section>
  </main>`;

  const html = renderShell({
    title: T(lang, 'ER Diyagramı & İlişkiler', 'ER Diagram & Relationships'),
    lang,
    activePath: '/erd-docs',
    bodyHtml,
    scripts: ['/docs-assets/mermaid.min.js', '/docs-assets/erd-docs.js']
  });
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(html);
});

// 3. /normalization-doc — Full UNF -> 1NF -> 2NF -> 3NF -> BCNF & Per-Table Breakdown
router.get('/normalization-doc', (req, res) => {
  const lang = getLang(req);

  const unfRows = UNF_SAMPLE_ROWS.map(
    (r) => `
      <tr>
        <td><code>${escapeHtml(r.ticketNo)}</code></td>
        <td>${escapeHtml(r.unitInfo)}</td>
        <td>${escapeHtml(r.itemsList)}</td>
        <td>${escapeHtml(r.lotsList)}</td>
        <td>${escapeHtml(r.dispatchesList)}</td>
        <td>${escapeHtml(r.soldiersList)}</td>
      </tr>`
  ).join('');

  const stagesHtml = STAGE_TRANSITIONS.map((st) => {
    const rows = st.decompositions
      .map(
        (d) => `
        <tr>
          <td><code>${escapeHtml(d.source)}</code></td>
          <td><code>${escapeHtml(d.target)}</code></td>
          <td>${escapeHtml(lang === 'en' ? d.enWhy : d.trWhy)}</td>
        </tr>`
      )
      .join('');

    return `
    <section class="card" id="stage-${escapeHtml(st.stage.toLowerCase())}">
      <div class="card-header">
        <h2>${escapeHtml(lang === 'en' ? st.enTitle : st.trTitle)}</h2>
        <span class="badge ${escapeHtml(st.badge)}">${escapeHtml(st.stage)}</span>
      </div>
      <div class="card-body">
        <div class="callout">${escapeHtml(lang === 'en' ? st.enRule : st.trRule)}</div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${escapeHtml(T(lang, 'Kaynak Yapı / Sorun', 'Source Structure / Issue'))}</th>
              <th>${escapeHtml(T(lang, 'Normalize Edilmiş Hedef', 'Normalized Target'))}</th>
              <th>${escapeHtml(T(lang, 'Giderilen Anomali & Gerekçe', 'Anomaly Eliminated & Rationale'))}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
  }).join('');

  const perTableHtml = PER_TABLE_NORMALIZATION.map((tb, idx) => {
    const fdsHtml = tb.fds
      .map((fd) => `<div class="fd-item"><code>${escapeHtml(fd)}</code></div>`)
      .join('');

    const colRows = tb.columns
      .map(
        (c) => `
        <tr>
          <td><code>${escapeHtml(c.col)}</code></td>
          <td><span class="badge ${c.key.includes('PK') ? 'badge-green' : c.key.includes('FK') ? 'badge-info' : 'badge-gray'}">${escapeHtml(c.key)}</span></td>
          <td><code>${escapeHtml(c.det)}</code></td>
          <td><span class="badge ${c.status === 'Controlled FK' ? 'badge-warn' : 'badge-green'}">${escapeHtml(c.status)}</span></td>
        </tr>`
      )
      .join('');

    return `
    <section class="card" id="table-${escapeHtml(tb.table.toLowerCase())}">
      <div class="card-header">
        <h3>${idx + 1}. <code>${escapeHtml(tb.table)}</code></h3>
        <span class="badge ${tb.level === 'BCNF' ? 'badge-green' : 'badge-warn'}">${escapeHtml(tb.level)}</span>
      </div>
      <div class="card-body">
        <div class="meta-strip">
          <div class="meta-box">
            <span>${escapeHtml(T(lang, 'Birincil Anahtar (PK)', 'Primary Key (PK)'))}</span>
            <strong><code>${escapeHtml(tb.pk)}</code></strong>
          </div>
          <div class="meta-box">
            <span>${escapeHtml(T(lang, 'Aday / Tekil Anahtarlar', 'Candidate / Unique Keys'))}</span>
            <strong>${escapeHtml(tb.candidateKeys)}</strong>
          </div>
          <div class="meta-box">
            <span>${escapeHtml(T(lang, 'Yabancı Anahtarlar (FK)', 'Foreign Keys (FK)'))}</span>
            <strong>${escapeHtml(tb.fks)}</strong>
          </div>
        </div>

        <div class="fd-heading">${escapeHtml(T(lang, 'Fonksiyonel Bağımlılıklar (Functional Dependencies):', 'Functional Dependencies:'))}</div>
        <div class="fd-list">${fdsHtml}</div>

        <div class="callout${tb.level !== 'BCNF' ? ' callout-warn' : ''}">${escapeHtml(lang === 'en' ? tb.enProof : tb.trProof)}</div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${escapeHtml(T(lang, 'Sütun / Sütun Grubu', 'Column(s)'))}</th>
              <th>${escapeHtml(T(lang, 'Anahtar Rolü', 'Key Role'))}</th>
              <th>${escapeHtml(T(lang, 'Belirleyici (Determinant)', 'Determinant'))}</th>
              <th>${escapeHtml(T(lang, 'Normal Form', 'Normal Form'))}</th>
            </tr>
          </thead>
          <tbody>${colRows}</tbody>
        </table>
      </div>
    </section>`;
  }).join('');

  const viewRows = DERIVED_VIEWS.map(
    (v) => `
      <tr>
        <td><strong><code>${escapeHtml(v.view)}</code></strong></td>
        <td><code>${escapeHtml(v.derivedCols)}</code></td>
        <td>${escapeHtml(lang === 'en' ? v.en : v.tr)}</td>
      </tr>`
  ).join('');

  const tablePills = PER_TABLE_NORMALIZATION.map(
    (tb, i) => `<a class="step-pill" href="#table-${escapeHtml(tb.table.toLowerCase())}">${i + 1}. ${escapeHtml(tb.table)}</a>`
  ).join('');

  const bodyHtml = `
  <main class="docs-main">
    <section class="hero">
      <h1>${escapeHtml(T(lang, 'ArmoryNet Veritabanı Normalizasyon Dokümantasyonu (UNF → 1NF → 2NF → 3NF → BCNF)', 'ArmoryNet Database Normalization Reference (UNF → 1NF → 2NF → 3NF → BCNF)'))}</h1>
      <p>${escapeHtml(
        T(
          lang,
          'Ham askeri lojistik ikmal formunun (0NF/UNF) adım adım 1NF, 2NF, 3NF ve BCNF’ye dönüştürülme süreci, giderilen ekleme/güncelleme/silme anomalileri, 12 tablonun tek tek fonksiyonel bağımlılık tabloları ve türetilmiş View mimarisi.',
          'Complete step-by-step normalization of the raw military supply manifest from 0NF (UNF) through 1NF, 2NF, 3NF, and BCNF—including anomaly analysis, per-table functional dependency matrices for all 12 tables, and the 5 derived Views.'
        )
      )}</p>
    </section>

    <section class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-label">${escapeHtml(T(lang, 'Normalizasyon Seviyesi', 'Target Normal Form'))}</div>
        <div class="kpi-value">3NF / BCNF</div>
        <div class="kpi-sub">${escapeHtml(T(lang, '11 tablo BCNF · Allocations kontrollü FK', '11 tables BCNF · Allocations controlled FK'))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${escapeHtml(T(lang, 'Normalize Tablo', 'Normalized Tables'))}</div>
        <div class="kpi-value">12</div>
        <div class="kpi-sub">${escapeHtml(T(lang, 'Tekrarlayan grup: 0', 'Repeating groups: 0'))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${escapeHtml(T(lang, 'Türetilmiş Görünüm', 'Derived Views'))}</div>
        <div class="kpi-value">5</div>
        <div class="kpi-sub">${escapeHtml(T(lang, 'Saklanan hesaplanmış alan: 0', 'Persisted derived columns: 0'))}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">${escapeHtml(T(lang, 'Anomali Koruması', 'Anomaly Prevention'))}</div>
        <div class="kpi-value">100%</div>
        <div class="kpi-sub">${escapeHtml(T(lang, 'Insert / Update / Delete anomalisiz', 'Free of Insert/Update/Delete anomalies'))}</div>
      </div>
    </section>

    <div class="step-nav">
      <a class="step-pill" href="#stage-unf">0NF (UNF)</a>
      <a class="step-pill" href="#stage-1nf">1NF</a>
      <a class="step-pill" href="#stage-2nf">2NF</a>
      <a class="step-pill" href="#stage-3nf">3NF</a>
      <a class="step-pill" href="#stage-bcnf">BCNF</a>
      <a class="step-pill" href="#per-table">${escapeHtml(T(lang, '12 Tablo Analizi', 'All 12 Tables'))}</a>
      <a class="step-pill" href="#derived-views">${escapeHtml(T(lang, '5 Türetilmiş View', '5 Derived Views'))}</a>
    </div>

    <h2 class="section-title">${escapeHtml(T(lang, 'Bölüm 1: Aşama Aşama Normalizasyon Adımları (0NF → BCNF)', 'Part 1: Step-by-Step Normalization Process (0NF → BCNF)'))}</h2>

    <section class="card" id="stage-unf">
      <div class="card-header">
        <h2>${escapeHtml(T(lang, '0NF (UNF) — Normalize Edilmemiş Ham İkmal Manifestosu', '0NF (UNF) — Unnormalized Raw Supply Manifest'))}</h2>
        <span class="badge badge-danger">UNF / 0NF</span>
      </div>
      <div class="card-body">
        <div class="callout callout-warn">
          ${escapeHtml(
            T(
              lang,
              'Başlangıçta tüm operasyonel bilgi tek bir tabloda toplandığında: (1) Çoklu tekrarlayan gruplar (ItemsList, LotsList, DispatchesList, SoldiersList) atomikliği bozar; (2) Ekleme anomalisi — talep açılmadan yeni birlik, tank veya asker kaydedilemez; (3) Güncelleme anomalisi — bir birliğin komutanı veya şehri değiştiğinde yüzlerce satır güncellenmek zorunda kalır; (4) Silme anomalisi — tek bir talep kaydı iptal/silinirse ürün veya depo bilgisi de kaybolur.',
              'If stored in a single flat manifest table: (1) Repeating multi-valued lists violate atomicity; (2) Insert anomaly — new units, tanks, or soldiers cannot be recorded without a ticket; (3) Update anomaly — changing a unit’s commander or city requires updating hundreds of rows; (4) Delete anomaly — removing a ticket could lose item or depot metadata.'
            )
          )}
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>TicketNo</th>
              <th>Unit + Commander (Composite Text)</th>
              <th>ItemsList[] (Repeating)</th>
              <th>LotsList[] (Repeating)</th>
              <th>DispatchesList[] (Repeating)</th>
              <th>SoldiersList[] (Repeating)</th>
            </tr>
          </thead>
          <tbody>${unfRows}</tbody>
        </table>
      </div>
    </section>

    ${stagesHtml}

    <h2 class="section-title" id="per-table">${escapeHtml(T(lang, 'Bölüm 2: Tüm 12 Tablo İçin Tek Tek Normalizasyon Tabloları', 'Part 2: Individual Normalization Matrices for All 12 Tables'))}</h2>
    <div class="step-nav">${tablePills}</div>
    ${perTableHtml}

    <h2 class="section-title" id="derived-views">${escapeHtml(T(lang, 'Bölüm 3: 3NF Gereği Tablolarda Saklanmayan Türetilmiş Alanlar (5 SQL View)', 'Part 3: Derived Attributes Excluded for Strict 3NF (5 SQL Views)'))}</h2>
    <section class="card">
      <div class="card-header">
        <h3>${escapeHtml(T(lang, 'Dinamik Hesaplanan Görünümler', 'Dynamically Computed Views'))}</h3>
        <span class="badge badge-green">5 Views</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>${escapeHtml(T(lang, 'View Adı', 'View Name'))}</th>
              <th>${escapeHtml(T(lang, 'Türetilmiş / Hesaplanan Sütunlar', 'Derived / Computed Columns'))}</th>
              <th>${escapeHtml(T(lang, 'Neden Temel Tabloda Saklanmıyor?', 'Why Excluded from Base Tables?'))}</th>
            </tr>
          </thead>
          <tbody>${viewRows}</tbody>
        </table>
      </div>
    </section>
  </main>`;

  const html = renderShell({
    title: T(lang, 'Normalizasyon Dokümantasyonu', 'Normalization Documentation'),
    lang,
    activePath: '/normalization-doc',
    bodyHtml,
    scripts: []
  });
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.send(html);
});

module.exports = router;
