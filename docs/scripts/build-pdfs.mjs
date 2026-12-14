import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';

const FE_DOCS = '/Volumes/Personal/PhysioSphere-AHCI/PhysioSphere/docs';
const OUT_PDF_DIR = path.join(FE_DOCS, 'exports/pdf');
const TMP_HTML_DIR = '/Users/akshay/.gemini/antigravity/brain/a58b31a2-aa0e-48ee-a6f8-deecf56c86f1/scratch/pdf_html';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

fs.mkdirSync(OUT_PDF_DIR, { recursive: true });
fs.mkdirSync(TMP_HTML_DIR, { recursive: true });

const LOGO_B64 = fs.readFileSync(path.join(FE_DOCS, 'assets/physiosphere-logo.png')).toString('base64');

const VOLUMES = [
  { num: '01', dir: '01-platform-overview', slug: 'Volume-01-Platform-Overview', title: 'Volume 01 — PhysioSphere Platform Overview' },
  { num: '02', dir: '02-admin-handbook', slug: 'Volume-02-Admin-Dashboard-Handbook', title: 'Volume 02 — Super Admin & Admin Dashboard Handbook' },
  { num: '03', dir: '03-student-handbook', slug: 'Volume-03-Student-Portal-Handbook', title: 'Volume 03 — Student Portal User Handbook' },
  { num: '04', dir: '04-services-and-packages', slug: 'Volume-04-Services-Packages-Pricing', title: 'Volume 04 — Services, Packages, Pricing & Promotions' },
  { num: '05', dir: '05-mock-tests-and-exams', slug: 'Volume-05-Mock-Tests-Examinations', title: 'Volume 05 — Mock Tests, Examination & Learning Management' },
  { num: '06', dir: '06-leads-and-crm', slug: 'Volume-06-Leads-CRM-Pathways', title: 'Volume 06 — Lead Management, Student CRM & Pathways' },
  { num: '07', dir: '07-finance', slug: 'Volume-07-Finance-Payments-Refunds', title: 'Volume 07 — Finance, Payments, Invoices & Refunds' },
  { num: '08', dir: '08-professors-and-mentorship', slug: 'Volume-08-Professors-Mentorship-Consultations', title: 'Volume 08 — Professors, Mentorship & Consultations' },
  { num: '09', dir: '09-technical-architecture', slug: 'Volume-09-Technical-Architecture-Security', title: 'Volume 09 — Technical Architecture, Security & Integrations' },
  { num: '10', dir: '10-sop-and-troubleshooting', slug: 'Volume-10-SOPs-Troubleshooting-FAQ', title: 'Volume 10 — Standard Operating Procedures & Troubleshooting' },
  { num: '11', dir: '11-testing-and-verification', slug: 'Volume-11-Testing-Verification-Report', title: 'Volume 11 — System Testing & Functional Verification Report' },
  { num: '12', dir: '12-quick-start', slug: 'Volume-12-Quick-Start-Guide', title: 'Volume 12 — PhysioSphere 5-Minute Quick Start Guide' },
];

const imageCache = new Map();
function embedImage(absPath) {
  if (imageCache.has(absPath)) return imageCache.get(absPath);
  if (!fs.existsSync(absPath)) return null;
  const b64 = `data:image/png;base64,${fs.readFileSync(absPath).toString('base64')}`;
  imageCache.set(absPath, b64);
  return b64;
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-');
}

function formatInline(raw) {
  let s = escapeHtml(raw);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<span class="doc-link">$1</span>');
  return s;
}

function mdToHtml(md, baseDir) {
  const lines = md.split('\n');
  const out = [];
  const headings = [];
  let inCode = false;
  let codeBuf = [];
  let inTable = false;
  let tableRows = [];
  let listType = null;

  const flushList = () => {
    if (listType) { out.push(`</${listType}>`); listType = null; }
  };
  const flushTable = () => {
    if (!inTable || tableRows.length === 0) { inTable = false; tableRows = []; return; }
    out.push('<table><thead><tr>');
    const hdrs = tableRows[0];
    hdrs.forEach(c => out.push(`<th>${formatInline(c)}</th>`));
    out.push('</tr></thead><tbody>');
    for (let i = 1; i < tableRows.length; i++) {
      if (tableRows[i].every(c => /^[:\-\s]+$/.test(c))) continue;
      out.push('<tr>');
      hdrs.forEach((_, idx) => out.push(`<td>${formatInline(tableRows[i][idx] ?? '')}</td>`));
      out.push('</tr>');
    }
    out.push('</tbody></table>');
    inTable = false;
    tableRows = [];
  };

  for (const line of lines) {
    if (line.startsWith('```')) {
      flushList();
      flushTable();
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        out.push(`<pre><code>${escapeHtml(codeBuf.join('\n'))}</code></pre>`);
        inCode = false;
      }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }

    // Image ![alt](relpath)
    const imgM = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgM) {
      flushList();
      flushTable();
      const absImg = path.resolve(baseDir, imgM[2]);
      const dataUri = embedImage(absImg);
      if (dataUri) {
        out.push(`<figure class="fig"><img src="${dataUri}" alt="${escapeHtml(imgM[1])}"/><figcaption>${escapeHtml(imgM[1])}</figcaption></figure>`);
      }
      continue;
    }

    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      flushList();
      inTable = true;
      const cells = line.trim().slice(1, -1).split('|').map(c => c.trim());
      tableRows.push(cells);
      continue;
    } else if (inTable) {
      flushTable();
    }

    const hm = line.match(/^(#{1,4})\s+(.+)$/);
    if (hm) {
      flushList();
      const lvl = hm[1].length;
      const text = hm[2].trim();
      const id = slugify(text);
      if (lvl <= 2) headings.push({ lvl, text, id });
      out.push(`<h${lvl} id="${id}">${formatInline(text)}</h${lvl}>`);
      continue;
    }

    if (line.trim() === '---') {
      flushList();
      out.push('<hr/>');
      continue;
    }

    if (line.trim().startsWith('> ')) {
      flushList();
      out.push(`<blockquote>${formatInline(line.trim().slice(2))}</blockquote>`);
      continue;
    }

    const ulM = line.match(/^\s*[-*]\s+(.+)$/);
    if (ulM) {
      if (listType !== 'ul') { flushList(); out.push('<ul>'); listType = 'ul'; }
      out.push(`<li>${formatInline(ulM[1])}</li>`);
      continue;
    }

    const olM = line.match(/^\s*\d+\.\s+(.+)$/);
    if (olM) {
      if (listType !== 'ol') { flushList(); out.push('<ol>'); listType = 'ol'; }
      out.push(`<li>${formatInline(olM[1])}</li>`);
      continue;
    }

    if (!line.trim()) {
      flushList();
      continue;
    }

    flushList();
    out.push(`<p>${formatInline(line)}</p>`);
  }
  flushList();
  flushTable();
  return { html: out.join('\n'), headings };
}

function wrapBrandedDocument(docTitle, docSubtitle, docId, bodyHtml, tocHeadings) {
  const tocList = tocHeadings.filter(h => h.lvl === 1 || h.lvl === 2).map(h =>
    `<li class="toc-l${h.lvl}"><a href="#${h.id}">${escapeHtml(h.text)}</a></li>`
  ).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<title>${escapeHtml(docTitle)}</title>
<style>
  @page {
    size: A4;
    margin: 18mm 14mm 18mm 14mm;
    @top-left { content: "PHYSIOSPHERE · ${escapeHtml(docId)}"; font-family: -apple-system, sans-serif; font-size: 8pt; color: #66758A; }
    @top-right { content: "CONFIDENTIAL — INTERNAL & OPERATIONAL REFERENCE"; font-family: -apple-system, sans-serif; font-size: 8pt; color: #B89A58; }
    @bottom-left { content: "Version 1.0 · Baseline 105566f / cb4875d"; font-family: -apple-system, sans-serif; font-size: 8pt; color: #66758A; }
    @bottom-right { content: "Page " counter(page) " of " counter(pages); font-family: -apple-system, sans-serif; font-size: 8pt; color: #142D4C; font-weight: 600; }
  }
  @page :first {
    margin: 0;
    @top-left { content: none; }
    @top-right { content: none; }
    @bottom-left { content: none; }
    @bottom-right { content: none; }
  }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #182638; background: #FFFFFF; line-height: 1.48; font-size: 9.5pt; margin: 0; }
  .cover {
    width: 100%; height: 297mm; padding: 28mm 22mm;
    background: linear-gradient(145deg, #0D1B2E 0%, #142D4C 58%, #1E406D 100%);
    color: #F8FAFC; display: flex; flex-direction: column; justify-content: space-between;
    page-break-after: always;
  }
  .cover-logo { height: 48px; margin-bottom: 18px; }
  .cover-kicker { color: #C7AA68; font-size: 10pt; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; margin-bottom: 12px; }
  .cover-title { font-size: 27pt; font-weight: 700; line-height: 1.18; margin: 0 0 14px 0; color: #FFFFFF; }
  .cover-sub { font-size: 12.5pt; color: #CBD5E1; max-width: 150mm; margin: 0; }
  .cover-bar { width: 72px; height: 4px; background: #C7AA68; margin: 24px 0; border-radius: 2px; }
  .cover-meta {
    border-top: 1px solid rgba(199,170,104,0.45); padding-top: 16px;
    display: grid; grid-template-columns: 1fr 1fr; gap: 10px 24px; font-size: 9pt; color: #E2E8F0;
  }
  .cover-meta b { color: #C7AA68; display: block; font-size: 7.5pt; text-transform: uppercase; letter-spacing: 0.08em; }
  .toc-page { page-break-after: always; padding: 4mm 0; }
  .toc-page h2 { color: #142D4C; border-bottom: 2px solid #B89A58; padding-bottom: 6px; margin-top: 0; }
  .toc-list { list-style: none; padding: 0; margin: 12px 0; columns: 1; }
  .toc-list li { padding: 4px 0; border-bottom: 1px dotted #E2E8F0; }
  .toc-list a { color: #142D4C; text-decoration: none; }
  .toc-l1 { font-weight: 700; font-size: 10.5pt; margin-top: 8px; color: #142D4C; }
  .toc-l2 { padding-left: 16px !important; font-size: 9.2pt; }
  .chapter-divider { page-break-before: always; border-left: 5px solid #B89A58; padding: 10px 14px; background: #F4F6FA; margin-bottom: 14px; }
  h1 { font-size: 17pt; color: #142D4C; border-bottom: 2px solid #B89A58; padding-bottom: 6px; margin: 16px 0 10px; page-break-after: avoid; }
  h2 { font-size: 12.5pt; color: #1E406D; border-bottom: 1px solid #E2E8F0; padding-bottom: 4px; margin: 16px 0 8px; page-break-after: avoid; }
  h3 { font-size: 10.5pt; color: #142D4C; margin: 12px 0 6px; page-break-after: avoid; }
  h4 { font-size: 9.8pt; color: #334155; margin: 10px 0 4px; page-break-after: avoid; }
  p { margin: 5px 0 8px; }
  ul, ol { margin: 4px 0 8px; padding-left: 20px; }
  li { margin: 2px 0; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 8.2pt; background: #EEF2F7; color: #142D4C; padding: 1px 4px; border-radius: 3px; }
  pre { background: #0F172A; color: #E2E8F0; padding: 10px 12px; border-radius: 6px; font-size: 8pt; overflow-x: hidden; white-space: pre-wrap; word-break: break-word; page-break-inside: avoid; }
  pre code { background: transparent; color: inherit; padding: 0; }
  blockquote { border-left: 4px solid #B89A58; background: #FAF7EE; padding: 8px 12px; margin: 8px 0; color: #182638; border-radius: 0 4px 4px 0; page-break-inside: avoid; }
  table { width: 100%; border-collapse: collapse; margin: 8px 0 12px; font-size: 8pt; page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  th { background: #142D4C; color: #FFFFFF; text-align: left; padding: 5px 6px; font-weight: 600; border: 1px solid #142D4C; }
  td { padding: 4px 6px; border: 1px solid #CBD5E1; vertical-align: top; word-break: break-word; }
  tbody tr:nth-child(even) { background: #F8FAFC; }
  figure.fig { margin: 10px 0 14px; text-align: center; page-break-inside: avoid; }
  figure.fig img { max-width: 100%; max-height: 185mm; border: 1px solid #CBD5E1; border-radius: 6px; box-shadow: 0 2px 6px rgba(20,45,76,0.08); }
  figure.fig figcaption { font-size: 8pt; color: #66758A; font-style: italic; margin-top: 4px; }
  hr { border: 0; border-top: 1px solid #E2E8F0; margin: 12px 0; }
  .doc-link { color: #1E406D; text-decoration: underline; }
</style>
</head>
<body>
  <section class="cover">
    <div>
      <img class="cover-logo" src="data:image/png;base64,${LOGO_B64}" alt="PhysioSphere Logo"/>
      <div class="cover-kicker">PHYSIOSPHERE · INTERNATIONAL PHYSIOTHERAPY CAREER PLATFORM</div>
      <h1 class="cover-title" style="border:none;padding:0;">${escapeHtml(docTitle)}</h1>
      <p class="cover-sub">${escapeHtml(docSubtitle)}</p>
      <div class="cover-bar"></div>
    </div>
    <div class="cover-meta">
      <div><b>Document Identifier</b>${escapeHtml(docId)}</div>
      <div><b>Document Version & Date</b>Version 1.0.0 · 2026-12-14</div>
      <div><b>Frontend Repository Baseline</b>PhysioSphere @ 105566fa</div>
      <div><b>Backend Repository Baseline</b>PhysioSphere-Backend @ cb4875dc</div>
      <div><b>Document Owner</b>PhysioSphere Engineering & Operations</div>
      <div><b>Classification</b>Confidential — Operational Reference</div>
    </div>
  </section>

  <section class="toc-page">
    <h2>Document Control & Navigation</h2>
    <table>
      <tbody>
        <tr><th>Property</th><td>Value</td></tr>
        <tr><th>Platform</th><td>PhysioSphere (https://www.physiosphere.in)</td></tr>
        <tr><th>Document ID</th><td>${escapeHtml(docId)} · Version 1.0.0</td></tr>
        <tr><th>Verified Baseline</th><td>Frontend 105566f · Backend cb4875d · 173/173 Vitest Automated Tests Passed</td></tr>
        <tr><th>Publication Date</th><td>2026-12-14</td></tr>
      </tbody>
    </table>
    <h2>Table of Contents</h2>
    <ul class="toc-list">${tocList}</ul>
  </section>

  <main>${bodyHtml}</main>
</body>
</html>`;
}

function renderPdf(htmlPath, pdfPath) {
  execFileSync(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--print-to-pdf=' + pdfPath,
    '--no-pdf-header-footer',
    'file://' + htmlPath,
  ], { stdio: 'pipe', timeout: 120000 });
}

const masterParts = [];
const masterHeadings = [];

for (const v of VOLUMES) {
  const mdPath = path.join(FE_DOCS, v.dir, 'README.md');
  const md = fs.readFileSync(mdPath, 'utf8');
  const { html, headings } = mdToHtml(md, path.join(FE_DOCS, v.dir));
  const fullHtml = wrapBrandedDocument(
    v.title,
    'Complete Operational Handbook & Verified Technical Documentation',
    `PS-HB-VOL${v.num}`,
    html,
    headings
  );
  const htmlOut = path.join(TMP_HTML_DIR, `${v.slug}.html`);
  const pdfOut = path.join(OUT_PDF_DIR, `${v.slug}.pdf`);
  fs.writeFileSync(htmlOut, fullHtml);
  renderPdf(htmlOut, pdfOut);
  const sz = fs.statSync(pdfOut).size;
  console.log(`PDF OK: ${v.slug}.pdf (${Math.round(sz / 1024)} KB)`);

  masterParts.push(`<div class="chapter-divider"><strong>PART ${v.num}</strong> · ${escapeHtml(v.title)}</div>` + html);
  headings.forEach(h => { if (h.lvl === 1) masterHeadings.push(h); });
}

// Add Glossary/Rules/Gap/Screenshot summary section to Master Handbook PDF
for (const extra of [
  { rel: 'business-rules/BUSINESS_RULES_MATRIX.md', label: 'Appendix A — Central Business Rules Verification Matrix' },
  { rel: '11-testing-and-verification/FUNCTIONALITY_GAP_REGISTER.md', label: 'Appendix B — Functionality Gap & Defect Register' },
  { rel: 'screenshots/SCREENSHOT_INDEX.md', label: 'Appendix C — Verified Visual Evidence Index (130 Figures)' },
]) {
  const p = path.join(FE_DOCS, extra.rel);
  const { html, headings } = mdToHtml(fs.readFileSync(p, 'utf8'), path.dirname(p));
  masterParts.push(`<div class="chapter-divider"><strong>${escapeHtml(extra.label)}</strong></div>` + html);
  headings.forEach(h => { if (h.lvl === 1) masterHeadings.push(h); });
}

const masterHtml = wrapBrandedDocument(
  'PHYSIOSPHERE — Complete Master Operational Handbook',
  'International Physiotherapy Career Platform · Volumes 01–12 & Operational Appendices',
  'PS-HB-MASTER-v1.0',
  masterParts.join('\n'),
  masterHeadings
);
const masterHtmlPath = path.join(TMP_HTML_DIR, 'PhysioSphere-Master-Operational-Handbook-v1.0.html');
const masterPdfPath = path.join(OUT_PDF_DIR, 'PhysioSphere-Master-Operational-Handbook-v1.0.pdf');
fs.writeFileSync(masterHtmlPath, masterHtml);
renderPdf(masterHtmlPath, masterPdfPath);
console.log(`MASTER PDF OK: PhysioSphere-Master-Operational-Handbook-v1.0.pdf (${Math.round(fs.statSync(masterPdfPath).size / 1024)} KB)`);
