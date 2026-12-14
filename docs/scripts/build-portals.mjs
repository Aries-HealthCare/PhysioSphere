import fs from 'fs';
import path from 'path';

const FE_DOCS = '/Volumes/Personal/PhysioSphere-AHCI/PhysioSphere/docs';
const STUDENT_PORTAL_DIR = path.join(FE_DOCS, 'portal/student-help');
const INTERNAL_PORTAL_DIR = path.join(FE_DOCS, 'portal/internal-handbook');
fs.mkdirSync(STUDENT_PORTAL_DIR, { recursive: true });
fs.mkdirSync(INTERNAL_PORTAL_DIR, { recursive: true });

const LOGO_B64 = fs.readFileSync(path.join(FE_DOCS, 'assets/physiosphere-logo.png')).toString('base64');

function embedImg(absPath, portalSubDir) {
  if (!fs.existsSync(absPath)) return null;
  return path.relative(portalSubDir, absPath).split(path.sep).join('/');
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function formatInline(raw) {
  let s = escapeHtml(raw);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<span class="ref-link" title="$2">$1</span>');
  return s;
}

function mdToHtml(md, baseDir, portalSubDir) {
  const lines = md.split('\n');
  const out = [];
  let inCode = false;
  let codeBuf = [];
  let inTable = false;
  let tableRows = [];
  let listType = null;

  const flushList = () => { if (listType) { out.push(`</${listType}>`); listType = null; } };
  const flushTable = () => {
    if (!inTable || tableRows.length === 0) { inTable = false; tableRows = []; return; }
    out.push('<div class="tbl-wrap"><table><thead><tr>');
    tableRows[0].forEach(c => out.push(`<th>${formatInline(c)}</th>`));
    out.push('</tr></thead><tbody>');
    for (let i = 1; i < tableRows.length; i++) {
      if (tableRows[i].every(c => /^[:\-\s]+$/.test(c))) continue;
      out.push('<tr>');
      tableRows[0].forEach((_, idx) => out.push(`<td>${formatInline(tableRows[i][idx] ?? '')}</td>`));
      out.push('</tr>');
    }
    out.push('</tbody></table></div>');
    inTable = false;
    tableRows = [];
  };

  for (const line of lines) {
    if (line.startsWith('```')) {
      flushList(); flushTable();
      if (!inCode) { inCode = true; codeBuf = []; }
      else { out.push(`<pre><code>${escapeHtml(codeBuf.join('\n'))}</code></pre>`); inCode = false; }
      continue;
    }
    if (inCode) { codeBuf.push(line); continue; }

    const imgM = line.trim().match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgM) {
      flushList(); flushTable();
      const absImg = path.resolve(baseDir, imgM[2]);
      const dataUri = embedImg(absImg, portalSubDir);
      if (dataUri) {
        out.push(`<figure class="fig"><img loading="lazy" src="${dataUri}" alt="${escapeHtml(imgM[1])}" onclick="openLightbox(this.src, this.alt)"/><figcaption>${escapeHtml(imgM[1])}</figcaption></figure>`);
      }
      continue;
    }

    if (line.trim().startsWith('|') && line.trim().endsWith('|')) {
      flushList(); inTable = true;
      tableRows.push(line.trim().slice(1, -1).split('|').map(c => c.trim()));
      continue;
    } else if (inTable) { flushTable(); }

    const hm = line.match(/^(#{1,4})\s+(.+)$/);
    if (hm) { flushList(); out.push(`<h${hm[1].length}>${formatInline(hm[2])}</h${hm[1].length}>`); continue; }
    if (line.trim() === '---') { flushList(); out.push('<hr/>'); continue; }
    if (line.trim().startsWith('> ')) { flushList(); out.push(`<blockquote>${formatInline(line.trim().slice(2))}</blockquote>`); continue; }
    const ulM = line.match(/^\s*[-*]\s+(.+)$/);
    if (ulM) { if (listType !== 'ul') { flushList(); out.push('<ul>'); listType = 'ul'; } out.push(`<li>${formatInline(ulM[1])}</li>`); continue; }
    const olM = line.match(/^\s*\d+\.\s+(.+)$/);
    if (olM) { if (listType !== 'ol') { flushList(); out.push('<ol>'); listType = 'ol'; } out.push(`<li>${formatInline(olM[1])}</li>`); continue; }
    if (!line.trim()) { flushList(); continue; }
    flushList();
    out.push(`<p>${formatInline(line)}</p>`);
  }
  flushList(); flushTable();
  return out.join('\n');
}

function buildPortalHtml({ portalTitle, portalSubtitle, classificationBadge, articles }) {
  const categories = [...new Set(articles.map(a => a.category))];
  const roles = [...new Set(articles.map(a => a.role))];
  const serialized = JSON.stringify(articles).replace(/<\/script>/gi, '<\\/script>');

  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${escapeHtml(portalTitle)}</title>
<link rel="icon" type="image/png" href="data:image/png;base64,${LOGO_B64}"/>
<style>
  :root[data-theme="light"] {
    --bg: #F4F6FA; --surface: #FFFFFF; --muted: #EEF2F7; --sidebar: #142D4C;
    --sidebar-text: #CBD5E1; --text: #182638; --text-2: #66758A; --border: #E2E8F0;
    --accent: #B89A58; --blue: #1E406D; --code-bg: #EEF2F7;
  }
  :root[data-theme="dark"] {
    --bg: #0D1421; --surface: #172334; --muted: #1E2C40; --sidebar: #101B2B;
    --sidebar-text: #A3B2C5; --text: #E6EDF5; --text-2: #A3B2C5; --border: #2A394D;
    --accent: #C7AA68; --blue: #6C9BCB; --code-bg: #1E2C40;
  }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); color: var(--text); display: flex; min-height: 100vh; }
  aside { width: 290px; background: var(--sidebar); color: var(--sidebar-text); padding: 20px 14px; display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; overflow-y: auto; flex-shrink: 0; border-right: 1px solid rgba(255,255,255,0.08); }
  .logo-wrap img { height: 32px; margin-bottom: 10px; }
  .badge { display: inline-block; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: rgba(184,154,88,0.2); color: #F5D78E; margin-bottom: 14px; }
  .cat-lbl { font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #8FA3BC; margin: 14px 8px 6px; }
  .nav-btn { width: 100%; text-align: left; background: transparent; border: 0; color: var(--sidebar-text); padding: 8px 10px; border-radius: 8px; cursor: pointer; font-size: 13px; margin-bottom: 2px; transition: 0.15s; }
  .nav-btn:hover { background: rgba(255,255,255,0.08); color: #fff; }
  .nav-btn.active { background: var(--accent); color: #101B2B; font-weight: 600; }
  main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  header { background: var(--surface); border-bottom: 1px solid var(--border); padding: 14px 28px; display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: space-between; position: sticky; top: 0; z-index: 10; }
  .controls { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
  input, select, button.btn { padding: 8px 12px; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--text); font-size: 13px; }
  input { min-width: 240px; }
  button.btn { cursor: pointer; background: var(--surface); font-weight: 600; }
  article { max-width: 1020px; width: 100%; margin: 24px auto; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 32px; box-shadow: 0 2px 10px rgba(0,0,0,0.04); }
  h1 { color: var(--blue); border-bottom: 2px solid var(--accent); padding-bottom: 8px; margin-top: 0; }
  h2 { color: var(--blue); margin-top: 26px; border-bottom: 1px solid var(--border); padding-bottom: 6px; }
  code { background: var(--code-bg); padding: 2px 5px; border-radius: 4px; font-size: 0.88em; }
  pre { background: #0D1421; color: #E6EDF5; padding: 14px; border-radius: 8px; overflow-x: auto; font-size: 12.5px; }
  pre code { background: transparent; padding: 0; }
  .tbl-wrap { overflow-x: auto; margin: 14px 0; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { background: #142D4C; color: #fff; text-align: left; padding: 8px 10px; }
  td { padding: 8px 10px; border: 1px solid var(--border); vertical-align: top; }
  tbody tr:nth-child(even) { background: var(--muted); }
  blockquote { border-left: 4px solid var(--accent); background: var(--muted); padding: 10px 14px; margin: 12px 0; border-radius: 0 8px 8px 0; }
  figure.fig { margin: 18px 0; text-align: center; }
  figure.fig img { max-width: 100%; border-radius: 10px; border: 1px solid var(--border); cursor: zoom-in; }
  figure.fig figcaption { font-size: 12px; color: var(--text-2); margin-top: 6px; }
  .lightbox { position: fixed; inset: 0; background: rgba(0,0,0,0.85); display: none; align-items: center; justify-content: center; z-index: 99; padding: 24px; }
  .lightbox.open { display: flex; }
  .lightbox img { max-width: 95%; max-height: 90vh; border-radius: 8px; }
  @media (max-width: 860px) { aside { display: none; } header { padding: 12px 16px; } article { margin: 12px; padding: 18px; } input { min-width: 150px; } }
</style>
</head>
<body>
<aside>
  <div class="logo-wrap"><img src="data:image/png;base64,${LOGO_B64}" alt="PhysioSphere"/></div>
  <span class="badge">${escapeHtml(classificationBadge)}</span>
  <div style="font-size:12px;opacity:0.85;margin-bottom:8px;">Version 1.0 · Baseline 105566f</div>
  <div id="sidebar-nav"></div>
</aside>
<main>
  <header>
    <div>
      <div style="font-weight:700;font-size:16px;">${escapeHtml(portalTitle)}</div>
      <div style="font-size:12px;color:var(--text-2);">${escapeHtml(portalSubtitle)}</div>
    </div>
    <div class="controls">
      <input id="searchInput" type="search" placeholder="Search documentation..." oninput="renderNav()"/>
      <select id="roleFilter" onchange="renderNav()">
        <option value="ALL">All Audiences (${roles.length})</option>
        ${roles.map(r => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('')}
      </select>
      <button class="btn" id="themeBtn" onclick="toggleTheme()">Dark Mode</button>
    </div>
  </header>
  <article id="articleBody"></article>
</main>
<div class="lightbox" id="lightbox" onclick="this.classList.remove('open')"><img id="lbImg" alt=""/></div>
<script>
const ARTICLES = ${serialized};
const CATEGORIES = ${JSON.stringify(categories)};
let activeId = ARTICLES[0].id;

function toggleTheme() {
  const html = document.documentElement;
  const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  html.setAttribute('data-theme', next);
  document.getElementById('themeBtn').textContent = next === 'light' ? 'Dark Mode' : 'Light Mode';
}

function openLightbox(src, alt) {
  document.getElementById('lbImg').src = src;
  document.getElementById('lbImg').alt = alt || '';
  document.getElementById('lightbox').classList.add('open');
}

function selectArticle(id) {
  activeId = id;
  const art = ARTICLES.find(a => a.id === id) || ARTICLES[0];
  document.getElementById('articleBody').innerHTML = art.html;
  renderNav();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderNav() {
  const q = (document.getElementById('searchInput').value || '').toLowerCase().trim();
  const rf = document.getElementById('roleFilter').value;
  const filtered = ARTICLES.filter(a => {
    if (rf !== 'ALL' && a.role !== rf) return false;
    if (!q) return true;
    return a.title.toLowerCase().includes(q) || a.plain.includes(q);
  });
  let html = '';
  for (const cat of CATEGORIES) {
    const items = filtered.filter(a => a.category === cat);
    if (!items.length) continue;
    html += '<div class="cat-lbl">' + cat + '</div>';
    for (const item of items) {
      const cls = item.id === activeId ? 'nav-btn active' : 'nav-btn';
      html += '<button class="' + cls + '" onclick="selectArticle(\\'' + item.id + '\\')">' + item.title + '</button>';
    }
  }
  if (!html) html = '<div style="padding:12px;font-size:12px;">No matching articles.</div>';
  document.getElementById('sidebar-nav').innerHTML = html;
}

selectArticle(activeId);
</script>
</body>
</html>`;
}

// 1. Build Public Student Help Portal (Strictly Public Student Content Only!)
const studentDir = path.join(FE_DOCS, 'help-centre/public-student-help');
const studentFiles = fs.readdirSync(studentDir).filter(f => f.endsWith('.md') && f !== 'README.md').sort();
const studentArticles = studentFiles.map((f, idx) => {
  const md = fs.readFileSync(path.join(studentDir, f), 'utf8');
  const title = (md.match(/^#\s+(.+)$/m) || [null, f])[1].trim();
  return {
    id: `stu_${idx}`,
    category: idx < 4 ? 'Getting Started' : idx < 8 ? 'Packages & Offers' : idx < 11 ? 'Exams & Validity' : 'Billing, Profile & Support',
    role: 'Student',
    title,
    plain: md.toLowerCase(),
    html: mdToHtml(md, studentDir, STUDENT_PORTAL_DIR),
  };
});
// Append safe student FAQ snippet & Student Portal screenshots without any admin info
const stuScreenshots = `
<h1>Visual Walkthroughs for Students</h1>
<p>Explore annotated Student Portal screens illustrating your personalised Dashboard, Luxury Digital Student ID, Timed Mock Examination layout, and Custom Package Builder.</p>
<figure class="fig"><img src="${embedImg(path.join(FE_DOCS, 'screenshots/annotated/fig-07-student-dashboard-annotated.png'), STUDENT_PORTAL_DIR)}" alt="Student Portal Dashboard" onclick="openLightbox(this.src, this.alt)"/><figcaption>Figure — Personalised Student Dashboard</figcaption></figure>
<figure class="fig"><img src="${embedImg(path.join(FE_DOCS, 'screenshots/annotated/fig-08-student-digital-id-annotated.png'), STUDENT_PORTAL_DIR)}" alt="Luxury Digital Student ID Card" onclick="openLightbox(this.src, this.alt)"/><figcaption>Figure — 3D Digital Student Membership ID Card</figcaption></figure>
<figure class="fig"><img src="${embedImg(path.join(FE_DOCS, 'screenshots/annotated/fig-06-student-custom-package-5pct-annotated.png'), STUDENT_PORTAL_DIR)}" alt="Student Custom Package Builder" onclick="openLightbox(this.src, this.alt)"/><figcaption>Figure — Custom Package Builder & Automatic 5% Discount Tier</figcaption></figure>
`;
studentArticles.push({
  id: 'stu_visuals',
  category: 'Visual Guides',
  role: 'Student',
  title: 'Student Portal Visual Walkthroughs',
  plain: 'dashboard digital student id custom package builder 5% discount screenshots',
  html: stuScreenshots,
});

const studentPortalHtml = buildPortalHtml({
  portalTitle: 'PhysioSphere Student Help Centre',
  portalSubtitle: 'Public Self-Service Documentation · Free Registration, Packages, Exams & Support',
  classificationBadge: 'PUBLIC STUDENT HELP',
  articles: studentArticles,
});
fs.writeFileSync(path.join(STUDENT_PORTAL_DIR, 'index.html'), studentPortalHtml);

// 2. Build Restricted Internal Operational & Technical Portal
const internalSources = [
  { id: 'v01', cat: 'Handbook Volumes (01–12)', role: 'Executive & All Staff', file: '01-platform-overview/README.md', title: 'Vol 01 · Platform Overview' },
  { id: 'v02', cat: 'Handbook Volumes (01–12)', role: 'Super Admin & Admin', file: '02-admin-handbook/README.md', title: 'Vol 02 · Admin & RBAC Workspaces' },
  { id: 'v03', cat: 'Handbook Volumes (01–12)', role: 'Student & Support', file: '03-student-handbook/README.md', title: 'Vol 03 · Student Portal Handbook' },
  { id: 'v04', cat: 'Handbook Volumes (01–12)', role: 'Super Admin & Commerce', file: '04-services-and-packages/README.md', title: 'Vol 04 · Services, Packages & Discounts' },
  { id: 'v05', cat: 'Handbook Volumes (01–12)', role: 'Exam Manager & Faculty', file: '05-mock-tests-and-exams/README.md', title: 'Vol 05 · Mock Tests & Exam Engine' },
  { id: 'v06', cat: 'Handbook Volumes (01–12)', role: 'Counsellor & Docs Exec', file: '06-leads-and-crm/README.md', title: 'Vol 06 · Lead CRM, Student 360 & Pathways' },
  { id: 'v07', cat: 'Handbook Volumes (01–12)', role: 'Finance Manager', file: '07-finance/README.md', title: 'Vol 07 · Finance, Invoices & Refunds' },
  { id: 'v08', cat: 'Handbook Volumes (01–12)', role: 'Professor & Mentor', file: '08-professors-and-mentorship/README.md', title: 'Vol 08 · Mentorship & Google Meet' },
  { id: 'v09', cat: 'Handbook Volumes (01–12)', role: 'Engineering & Security', file: '09-technical-architecture/README.md', title: 'Vol 09 · Architecture, Security & Ops' },
  { id: 'v10', cat: 'Handbook Volumes (01–12)', role: 'All Operational Roles', file: '10-sop-and-troubleshooting/README.md', title: 'Vol 10 · SOPs, Troubleshooting, FAQ' },
  { id: 'v11', cat: 'Handbook Volumes (01–12)', role: 'QA & Executive', file: '11-testing-and-verification/README.md', title: 'Vol 11 · Testing & Verification Report' },
  { id: 'v12', cat: 'Handbook Volumes (01–12)', role: 'All Operational Roles', file: '12-quick-start/README.md', title: 'Vol 12 · 5-Minute Quick Start' },
  { id: 'br', cat: 'Registers & Specifications', role: 'QA & Executive', file: 'business-rules/BUSINESS_RULES_MATRIX.md', title: 'Central Business Rules Matrix' },
  { id: 'gap', cat: 'Registers & Specifications', role: 'QA & Executive', file: '11-testing-and-verification/FUNCTIONALITY_GAP_REGISTER.md', title: 'Functionality Gap & Defect Register' },
  { id: 'api', cat: 'Registers & Specifications', role: 'Engineering & Security', file: 'api-reference/API_REFERENCE.md', title: 'REST API Reference (242 Endpoints)' },
  { id: 'db', cat: 'Registers & Specifications', role: 'Engineering & Security', file: 'database-reference/DATABASE_DATA_DICTIONARY.md', title: 'Database Data Dictionary (53 Models)' },
  { id: 'wf', cat: 'Registers & Specifications', role: 'All Operational Roles', file: 'workflow-diagrams/README.md', title: 'Workflow Diagrams Library (16 MMD)' },
  { id: 'cs', cat: 'Cheat Sheets & Training', role: 'All Operational Roles', file: 'cheat-sheets/README.md', title: 'Quick Reference Cheat Sheets Index' },
  { id: 'tr', cat: 'Cheat Sheets & Training', role: 'All Operational Roles', file: 'training-materials/README.md', title: 'Role Training Curriculum' },
  { id: 'sc', cat: 'Cheat Sheets & Training', role: 'QA & Executive', file: 'screenshots/SCREENSHOT_INDEX.md', title: 'Visual Screenshot Index (130 Figures)' },
  { id: 'maint', cat: 'Cheat Sheets & Training', role: 'Engineering & Security', file: 'DOCUMENTATION_MAINTENANCE_GUIDE.md', title: 'Documentation Maintenance Guide' },
];

const internalArticles = internalSources.map(s => {
  const fullPath = path.join(FE_DOCS, s.file);
  const md = fs.readFileSync(fullPath, 'utf8');
  return {
    id: s.id,
    category: s.cat,
    role: s.role,
    title: s.title,
    plain: md.slice(0, 18000).toLowerCase(),
    html: mdToHtml(md, path.dirname(fullPath), INTERNAL_PORTAL_DIR),
  };
});

const internalPortalHtml = buildPortalHtml({
  portalTitle: 'PhysioSphere Internal Operational & Technical Handbook',
  portalSubtitle: 'Restricted Staff, Admin, Finance, Examination & Engineering Portal',
  classificationBadge: 'CONFIDENTIAL — INTERNAL USE ONLY',
  articles: internalArticles,
});
fs.writeFileSync(path.join(INTERNAL_PORTAL_DIR, 'index.html'), internalPortalHtml);

console.log('PORTALS_BUILT:', {
  studentPortalKB: Math.round(fs.statSync(path.join(STUDENT_PORTAL_DIR, 'index.html')).size / 1024),
  internalPortalKB: Math.round(fs.statSync(path.join(INTERNAL_PORTAL_DIR, 'index.html')).size / 1024),
  studentArticles: studentArticles.length,
  internalArticles: internalArticles.length,
});
