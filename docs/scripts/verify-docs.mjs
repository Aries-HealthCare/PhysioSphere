import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';

const require = createRequire('/Volumes/Personal/PhysioSphere-AHCI/PhysioSphere-Backend/package.json');
const XLSX = require('xlsx');

const FE_DOCS = '/Volumes/Personal/PhysioSphere-AHCI/PhysioSphere/docs';
const BE_DOCS = '/Volumes/Personal/PhysioSphere-AHCI/PhysioSphere-Backend/docs';

const errors = [];

function walk(dir, filter) {
  let out = [];
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out = out.concat(walk(p, filter));
    else if (!filter || filter(p)) out.push(p);
  }
  return out;
}

// 1. Verify internal Markdown links & image references + secret redaction across ALL .md/.json/.yaml/.html files in docs
const SECRET_PATTERNS = [
  { name: 'Google OAuth Secret', re: /GOCSPX-[A-Za-z0-9_-]{12,}/g },
  { name: 'Live MongoDB URI Credentials', re: /mongodb\+srv:\/\/[^<\s"']+:[^<\s"']+@/g },
  { name: 'Razorpay Live Key', re: /rzp_live_[A-Za-z0-9]{10,}/g },
  { name: 'JWT Token String', re: /eyJ[A-Za-z0-9_-]{20,}\.eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/g },
  { name: 'Private RSA/EC Key Header', re: /-----BEGIN (RSA |EC )?PRIVATE KEY-----/g },
  { name: 'Raw XML MCQ Leakage', re: /<question\s+type="multichoice">/gi },
];

const allTextFiles = [
  ...walk(FE_DOCS, p => /\.(md|json|yaml|mmd|html)$/.test(p)),
  ...walk(BE_DOCS, p => /\.(md|json|yaml)$/.test(p)),
];

let mdChecked = 0;
let linksChecked = 0;

for (const fp of allTextFiles) {
  const txt = fs.readFileSync(fp, 'utf8');
  for (const pat of SECRET_PATTERNS) {
    if (pat.re.test(txt)) {
      errors.push(`SECURITY_FAIL: ${pat.name} detected in ${fp}`);
    }
  }
  if (fp.endsWith('.md')) {
    mdChecked += 1;
    // Strip fenced code blocks before link check
    const cleaned = txt.replace(/```[\s\S]*?```/g, '');
    for (const m of cleaned.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
      const target = m[1].split('#')[0].split('?')[0].trim();
      if (!target || /^(https?:|mailto:|file:|#)/.test(target)) continue;
      linksChecked += 1;
      const absTarget = path.resolve(path.dirname(fp), target);
      if (!fs.existsSync(absTarget)) {
        errors.push(`BROKEN_LINK in ${fp}: ${m[1]} -> missing ${absTarget}`);
      }
    }
  }
}

// 2. Verify Public Student Help isolation (zero admin APIs/Mongoose internals/JWT secrets)
const publicStudentHtml = fs.readFileSync(path.join(FE_DOCS, 'portal/student-help/index.html'), 'utf8');
const PUBLIC_FORBIDDEN = [
  '/api/v1/admin',
  '/api/v1/refunds',
  'AdminProfileModel',
  'AuditLogModel',
  'JWT_ACCESS_SECRET',
  'RAZORPAY_WEBHOOK_SECRET',
  'MONGODB_URI',
];
for (const token of PUBLIC_FORBIDDEN) {
  if (publicStudentHtml.includes(token)) {
    errors.push(`PUBLIC_PORTAL_LEAK: Student portal exposed internal term "${token}"`);
  }
}

// 3. Verify all 13 PDFs
const pdfDir = path.join(FE_DOCS, 'exports/pdf');
const pdfs = walk(pdfDir, p => p.endsWith('.pdf'));
if (pdfs.length !== 13) errors.push(`PDF_COUNT_MISMATCH: expected 13, got ${pdfs.length}`);
for (const p of pdfs) {
  const buf = fs.readFileSync(p);
  if (!buf.subarray(0, 5).toString('utf8').startsWith('%PDF-')) {
    errors.push(`INVALID_PDF_HEADER: ${p}`);
  }
  if (buf.length < 10000) errors.push(`SUSPICIOUSLY_SMALL_PDF: ${p} (${buf.length} B)`);
}

// 4. Verify all 13 DOCXs via zipfile + macOS textutil -info
const docxDir = path.join(FE_DOCS, 'exports/docx');
const docxs = walk(docxDir, p => p.endsWith('.docx'));
if (docxs.length !== 13) errors.push(`DOCX_COUNT_MISMATCH: expected 13, got ${docxs.length}`);
for (const d of docxs) {
  try {
    const out = execFileSync('/usr/bin/textutil', ['-info', d], { encoding: 'utf8' });
    if (!out.includes('Office Open XML') && !out.includes('Word')) errors.push(`TEXTUTIL_UNEXPECTED: ${d} -> ${out}`);
  } catch (e) {
    errors.push(`DOCX_INVALID (${d}): ${e.message}`);
  }
}

// 5. Verify XLSX 8 sheets
const xlsxPath = path.join(FE_DOCS, 'exports/xlsx/PhysioSphere-Feature-Coverage-and-Verification-Matrix.xlsx');
const wb = XLSX.readFile(xlsxPath);
if (wb.SheetNames.length !== 8) errors.push(`XLSX_SHEETS_MISMATCH: expected 8, got ${wb.SheetNames.length}`);

// 6. Verify OpenAPI JSON
const oa = JSON.parse(fs.readFileSync(path.join(FE_DOCS, 'api-reference/openapi.json'), 'utf8'));
if (!oa.openapi || Object.keys(oa.paths).length < 200) errors.push(`OPENAPI_INCOMPLETE`);

console.log('VERIFICATION_SUMMARY:', {
  textFilesScanned: allTextFiles.length,
  markdownFilesChecked: mdChecked,
  internalLinksChecked: linksChecked,
  pdfsVerified: pdfs.length,
  docxsVerified: docxs.length,
  xlsxSheets: wb.SheetNames,
  openApiPaths: Object.keys(oa.paths).length,
  errorsCount: errors.length,
});

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('ALL_DOCS_CHECKS_PASSED_CLEANLY');
