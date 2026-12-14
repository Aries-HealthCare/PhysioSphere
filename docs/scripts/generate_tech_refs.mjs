import fs from 'fs';
import path from 'path';

const SCRATCH = '/Users/akshay/.gemini/antigravity/brain/a58b31a2-aa0e-48ee-a6f8-deecf56c86f1/scratch';
const FE_DOCS = '/Volumes/Personal/PhysioSphere-AHCI/PhysioSphere/docs';
const BE_DOCS = '/Volumes/Personal/PhysioSphere-AHCI/PhysioSphere-Backend/docs';

const apiData = JSON.parse(fs.readFileSync(path.join(SCRATCH, 'api_inventory.json'), 'utf8'));
const dbData = JSON.parse(fs.readFileSync(path.join(SCRATCH, 'db_inventory.json'), 'utf8'));
const feData = JSON.parse(fs.readFileSync(path.join(SCRATCH, 'frontend_inventory.json'), 'utf8'));

// Map backend modules to primary related DB models and frontend consumers
const MODULE_META = {
  health: { models: ['None (ping check)'], components: ['Render / Vercel Liveness Probe'] },
  docs: { models: ['OpenAPI 3.1 Spec'], components: ['/api/docs Swagger UI'] },
  public: { models: ['ContentItem', 'Country', 'Lead', 'ConsultationRequest', 'StudentProfile'], components: ['Homepage', 'LeadEnquiryForm', '/verify-id/'] },
  auth: { models: ['User', 'Session', 'StudentProfile', 'AdminProfile', 'VerificationToken', 'PasswordResetToken'], components: ['/login/', '/register/', '/verify-email/', '/forgot-password/', '/reset-password/'] },
  admin: { models: ['User', 'AdminProfile', 'Role', 'AuditLog', 'Session'], components: ['AdminPortalShell.tsx', '/admin/admin-management/', '/admin/roles/', '/admin/system-health/', '/admin/audit-logs/', '/admin/crm/'] },
  students: { models: ['User', 'StudentProfile', 'StudentPathway', 'StudentGuidance', 'Entitlement', 'AuditLog'], components: ['StudentPortalLayout.tsx', 'StudentDashboardView.tsx', '/student/profile/', '/student/id-card/', '/admin/students/'] },
  leads: { models: ['Lead', 'InternalNote', 'InterventionTask', 'StudentProfile'], components: ['/admin/leads/', 'LeadEnquiryForm'] },
  countries: { models: ['Country', 'LicensingAuthority', 'PathwayTemplate'], components: ['/student/countries/', '/admin/pathways/'] },
  consultations: { models: ['ConsultationRequest', 'Appointment', 'Entitlement'], components: ['/student/consultation/', '/admin/leads/'] },
  pathways: { models: ['PathwayTemplate', 'StudentPathway', 'Country', 'LicensingAuthority'], components: ['FlightToYourFuture.tsx', '/student/journey/', '/admin/pathways/'] },
  documents: { models: ['StudentDocument', 'AuditLog'], components: ['/student/documents/', '/admin/compliance/'] },
  hcpc: { models: ['HcpcSopMapping', 'SopStandard', 'StudentDocument'], components: ['/student/hcpc-sop/', '/admin/compliance/'] },
  coru: { models: ['CoruCase', 'StudentDocument'], components: ['/student/coru/', '/admin/compliance/'] },
  imports: { models: ['ImportBatch', 'Examination', 'Question', 'ClinicalCase', 'ServiceItem'], components: ['/admin/exams/?tab=imports'] },
  commerce: { models: ['ServiceItem', 'PackageItem', 'CustomPackage', 'Coupon', 'PromotionRedemption', 'SystemSetting'], components: ['AdminServiceCataloguePanel.tsx', 'AdminPackagesAndFulfillmentPanel.tsx', 'CustomPackageBuilderView.tsx', '/student/packages/'] },
  payments: { models: ['Order', 'Payment', 'Invoice', 'Refund', 'Entitlement', 'CustomPackage', 'AuditLog'], components: ['/student/payments/', '/admin/commerce/?tab=payments', '/admin/invoices/', '/admin/refunds/'] },
  'question-bank': { models: ['Question', 'ClinicalCase', 'StudentAnswer'], components: ['/admin/exams/?tab=questions', '/admin/exams/?tab=cases', '/student/topics/'] },
  examinations: { models: ['Examination', 'ExaminationProfile', 'ExaminationAttempt', 'Entitlement'], components: ['/admin/exams/', '/admin/exam-configurations/', '/student/exams/'] },
  'exam-engine': { models: ['Examination', 'ExaminationAttempt', 'StudentAnswer', 'ExaminationResult', 'Entitlement', 'AuditLog'], components: ['/student/exams/attempt/', '/student/exams/results/'] },
  analytics: { models: ['ExaminationResult', 'ExaminationAttempt', 'ReadinessAssessment', 'InterventionTask', 'StudentPathway'], components: ['/student/performance/', '/admin/analytics/'] },
  'study-planner': { models: ['StudyPlan', 'MentorAssignment'], components: ['/student/study-planner/', '/admin/mentorship/?tab=planner'] },
  mentors: { models: ['AdminProfile', 'MentorAssignment', 'StudentGuidance', 'StudentProfile'], components: ['/admin/mentorship/', '/student/guidance/'] },
  coaching: { models: ['CoachingProgramme', 'Appointment', 'Entitlement', 'AdminProfile'], components: ['/student/coaching/', '/student/appointments/', '/admin/mentorship/'] },
  dashboard: { models: ['User', 'StudentProfile', 'Lead', 'Order', 'Payment', 'Refund', 'Examination', 'ExaminationAttempt', 'AuditLog', 'SystemSetting'], components: ['/admin/page.tsx', 'AdminPortalShell.tsx'] },
  notifications: { models: ['Notification', 'MessageTemplate', 'BackgroundJob'], components: ['/student/notifications/', '/admin/communications/'] },
  support: { models: ['SupportTicket', 'AuditLog'], components: ['/student/support/', '/admin/support/'] },
  reports: { models: ['Order', 'Payment', 'Refund', 'Lead', 'StudentProfile', 'ExaminationResult'], components: ['/admin/analytics/', '/admin/revenue/'] },
  content: { models: ['ContentItem', 'AuditLog'], components: ['/admin/content/', '/blog/', '/faq/', '/books/'] },
  settings: { models: ['SystemSetting', 'AuditLog'], components: ['/admin/settings/'] },
};

const MODEL_PURPOSES = {
  AdminProfile: 'Stores employee metadata, designations, employee codes, assigned countries/students, and encrypted Google Calendar OAuth tokens.',
  Appointment: 'Tracks 1-on-1 consultations, coaching sessions, Google Meet links, calendar sync status, and cancellation/completion lifecycle.',
  AuditLog: 'Append-only immutable audit trail recording actor, action, target entity, IP/request metadata, and change deltas.',
  BackgroundJob: 'Durable MongoDB-backed job queue tracking email, WhatsApp, and Google Meet conference polling retries and dead-letter errors.',
  ClinicalCase: 'Shared patient clinical vignette / stem linked to multi-part MCQs (e.g., APC case sets).',
  CoachingProgramme: 'Structured examination coaching cohorts, faculty rosters, schedules, and student enrolment mappings.',
  ConsultationRequest: 'Country selection and career counselling requests submitted via public web forms or Student Portal.',
  ContentItem: 'CMS-managed public website sections, FAQs, announcements, and blog/article blocks.',
  CoruCase: 'Ireland CORU qualification recognition filing dossiers, stages, and compliance checklists.',
  Counter: 'Atomic sequence generator (`PS-YYYY-XXXXXX`, invoices, orders, tickets, leads) ensuring race-free IDs.',
  Country: 'Supported international physiotherapy destinations (UK, IE, US, CA, AU, AE, etc.) and regulatory scope metadata.',
  Coupon: 'Promotional codes and auto-linked service offers tracking redemption counts, currency limits, and audience restrictions.',
  CustomPackage: 'Student-built or Admin-quoted bespoke service bundles with authoritative subtotal, 5% tier discount, tax, and checkout snapshot.',
  Entitlement: 'Centralised student access grants tracking purchased services/packages, mapped exam IDs, credits, remaining attempts, start/expiry, and extensions.',
  Examination: 'Published or draft mock examination papers linking sections, frozen question snapshots, independent exam configs, and prices.',
  ExaminationAttempt: 'Server-authoritative timed exam sessions storing candidate answers, start/end deadlines, pauses, integrity telemetry, and submission state.',
  ExaminationProfile: 'Regulator-specific exam configuration templates (duration, sections, break rules, layout mode, passing thresholds).',
  ExaminationResult: 'Calculated exam scorecards, domain/topic breakdowns, timing analytics, weaknesses, and learning recommendations.',
  HcpcSopMapping: 'Student evidence mappings linking academic transcripts and experience letters to UK HCPC Standards of Proficiency.',
  ImportBatch: 'Audit batches for the 22-XML Moodle Quiz and Excel Service Catalogue importers including SHA-256 deduplication logs.',
  InternalNote: 'Staff-only confidential CRM notes attached to leads and student dossiers (strictly hidden from students).',
  InterventionTask: 'Automated/manual academic or operational intervention flags for at-risk or blocked students.',
  Invoice: 'Tax-broken-down billing documents issued per captured payment with itemised service snapshots and discount allocations.',
  Lead: 'Sales CRM prospect records capturing enquiry source, preferred country, pipeline stage, counsellor assignment, follow-ups, and student link.',
  LicensingAuthority: 'National regulatory bodies (HCPC, CORU, FSBPT, CAPR, APC, DHA, DOH, MOHAP) mapped to countries.',
  MentorAssignment: 'Maps specific mentors/professors to assigned students so role-scoped staff see only authorised mentees.',
  MessageTemplate: 'Reusable email, SMS, and WhatsApp notification templates with placeholder metadata.',
  Migration: 'Applied MongoDB index and schema migration ledger (`001`–`005`).',
  Notification: 'In-app and multi-channel notifications pushed to students and administrators.',
  Order: 'Authoritative commerce order aggregate binding line items, billing country/currency, discounts, tax, and Razorpay order references.',
  PackageItem: 'Admin-authored Predefined Packages referencing Master Services (without duplicating definitions) with bundle pricing and savings.',
  PasswordResetToken: 'Single-use hashed, expiring tokens for secure password reset workflows.',
  PathwayTemplate: 'Country- and authority-specific sequential milestone templates governing Flight to Your Future progressions.',
  Payment: 'Razorpay payment transaction ledger tracking signature verification, webhook reconciliation, and idempotency keys.',
  Question: 'Master Question Bank MCQs and clinical items with options, topic tags, difficulty, media refs, and approval workflow state.',
  ReadinessAssessment: 'Computed candidate readiness indices combining mock scores, topic mastery, and pathway milestone progress.',
  Refund: 'Full and partial refund records, gateway status, allocated discount impact, and entitlement revocation tracking.',
  Role: 'Built-in and custom RBAC role definitions storing granular permission keys and mandatory MFA requirements.',
  ServiceItem: 'Master Service Catalogue single source of truth including regional/country pricing, promo config, mock mapping, validity, and portal features.',
  Session: 'Active refresh-token sessions supporting rotation, reuse detection, device tracking, and immediate RBAC revocation.',
  SopStandard: 'Reference catalogue of UK HCPC Standards of Proficiency items used inside the SOP Mapping workspace.',
  StudentAnswer: 'Normalized per-question response and timing telemetry linked to ExaminationAttempt records.',
  StudentDocument: 'Metadata and private B2/S3 object keys for uploaded identity, academic, and regulatory documents with review status.',
  StudentGuidance: 'Counsellor/mentor recommendations, next-step advisories, and pathway notes visible in Student Portal.',
  StudentPathway: 'Student-specific instantiated career journey tracking completed, active, blocked, and overdue milestones.',
  StudentProfile: 'Authoritative student record holding `PS-YYYY-XXXXXX`, residence vs billing vs target country, KYC/academic data, and QR token.',
  StudentSegment: 'Dynamic/saved student cohort filters for targeted CRM actions and promotions.',
  StudentTag: 'Operational labels applied to student profiles by authorised admins.',
  StudyPlan: 'Weekly and topic-focused preparation schedules calibrated by mentors/professors or students.',
  SupportTicket: 'Bidirectional Student <-> Support Desk ticket threads with category, priority, SLA tracking, and assignee.',
  SystemSetting: 'Editable operational settings (`monthly_revenue_target_inr_minor`, `commerce.discount_rules`, `commerce.promotions`, security flags).',
  User: 'Core authentication identity (`email`, `passwordHash`, `accountType`, `roleKeys`, `isHiddenOwner`, TOTP MFA state, account status).',
  VerificationToken: 'Single-use hashed tokens for mandatory free-registration email verification.',
};

// Group endpoints by module
const byModule = {};
for (const ep of apiData.endpoints) {
  if (!byModule[ep.module]) byModule[ep.module] = [];
  byModule[ep.module].push(ep);
}

// 1. Write API_REFERENCE.md
const apiLines = [
  '# PhysioSphere — Complete REST API Reference (v1)',
  '',
  `**Base URL (Local Dev):** \`http://localhost:4000/api/v1\`  `,
  `**Base URL (Production):** \`https://api.physiosphere.in/api/v1\`  `,
  `**OpenAPI Interactive UI:** \`GET /api/docs\` (Swagger UI when enabled) · Spec JSON: \`GET /api/docs.json\`  `,
  `**Authentication Scheme:** HTTP Bearer JWT Access Token (\`15m\` TTL) + HttpOnly SameSite Refresh Cookie (\`7d\` TTL, rotation + reuse detection) · Mandatory TOTP MFA for privileged admin roles.  `,
  `**Total Documented Endpoints:** \`${apiData.endpointCount}\` endpoints across \`${Object.keys(byModule).length}\` modules (\`${apiData.mountCount}\` v1 router mounts).  `,
  '',
  '> **Security Notice:** All example payloads below use strictly synthetic placeholders (`PS-2026-0001`, `student@example.in`, `Bearer <JWT_ACCESS_TOKEN>`). Never paste live credentials, Razorpay webhook secrets, or real student PII.',
  '',
  '## Standard Error Response Envelope & HTTP Status Codes',
  '',
  '```json',
  '{',
  '  "success": false,',
  '  "error": {',
  '    "code": "VALIDATION_ERROR",',
  '    "message": "Please check the submitted fields and try again.",',
  '    "details": { "email": ["Invalid email address"] },',
  '    "requestId": "req_01J...",',
  '  }',
  '}',
  '```',
  '',
  '| Status | Meaning | Common Error Codes |',
  '| :--- | :--- | :--- |',
  '| `200` / `201` | Request succeeded / Resource created | — |',
  '| `400` | Invalid state transition, domain rule, or malformed input | `EMPTY_CUSTOM_PACKAGE`, `CURRENCY_BILLING_COUNTRY_MISMATCH`, `INVALID_PACKAGE_PRICE` |',
  '| `401` | Missing, expired, or revoked access/refresh token | `UNAUTHORIZED`, `TOKEN_EXPIRED`, `SECURITY_REFRESH_TOKEN_REUSE` |',
  '| `403` | Authenticated user lacks required RBAC permission, MFA, or resource ownership | `FORBIDDEN`, `MFA_REQUIRED`, `ENTITLEMENT_REQUIRED`, `COUNTRY_SCOPE_RESTRICTED` |',
  '| `404` | Requested entity or route does not exist | `NOT_FOUND`, `ROUTE_NOT_FOUND`, `SERVICE_NOT_AVAILABLE` |',
  '| `409` | Duplicate unique identifier or idempotency conflict | `DUPLICATE_EMAIL`, `DUPLICATE_CODE` |',
  '| `422` | Zod request schema validation failure | `VALIDATION_ERROR` |',
  '| `429` | API or auth rate limiter threshold exceeded | `RATE_LIMIT_EXCEEDED` |',
  '| `503` | Database readiness degraded or external integration unconfigured | `SERVICE_UNAVAILABLE` |',
  '',
  '## Endpoint Summary by Module',
  '',
  '| Module | Endpoints | Related Database Models | Related Frontend Views |',
  '| :--- | ---: | :--- | :--- |',
];

for (const mod of Object.keys(byModule).sort()) {
  const meta = MODULE_META[mod] || { models: ['—'], components: ['—'] };
  apiLines.push(`| [\`${mod}\`](#module-${mod.replace(/[^a-z0-9]/gi, '-')}) | ${byModule[mod].length} | ${meta.models.join(', ')} | ${meta.components.join(', ')} |`);
}

apiLines.push('');
apiLines.push('---');
apiLines.push('');

for (const mod of Object.keys(byModule).sort()) {
  const eps = byModule[mod];
  const meta = MODULE_META[mod] || { models: ['—'], components: ['—'] };
  apiLines.push(`## Module: \`${mod}\``);
  apiLines.push('');
  apiLines.push(`- **Related DB Models:** ${meta.models.map(m => `\`${m}\``).join(', ')}`);
  apiLines.push(`- **Frontend Consumers:** ${meta.components.map(c => `\`${c}\``).join(', ')}`);
  apiLines.push('');
  apiLines.push('| Method | Endpoint | Auth | Required Permissions / Roles | Rate Limit | Validation Schema / Fields | Source |');
  apiLines.push('| :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
  for (const ep of eps) {
    const authStr = ep.requiresAuth ? 'Bearer JWT' : 'Public / Signed Webhook';
    const permParts = [
      ...ep.permissions.map(p => `\`${p}\``),
      ...ep.roles.map(r => `role:${r}`),
      ep.studentSelfOrPermission ? `self or \`${ep.studentSelfOrPermission}\`` : null,
    ].filter(Boolean);
    const permStr = permParts.length ? permParts.join(', ') : (ep.requiresAuth ? 'Authenticated User' : 'None');
    const rlStr = ep.rateLimiters.length ? ep.rateLimiters.map(x => `\`${x}\``).join(', ') : 'Global `apiRateLimiter`';
    const valStr = ep.validationFields.length
      ? ep.validationFields.slice(0, 6).map(f => `\`${f.name}\``).join(', ') + (ep.validationFields.length > 6 ? ` (+${ep.validationFields.length - 6} more)` : '')
      : (ep.validationSchemas.length ? ep.validationSchemas.join(', ') : 'Route/Controller validated');
    apiLines.push(`| \`${ep.method}\` | \`${ep.path}\` | ${authStr} | ${permStr} | ${rlStr} | ${valStr} | \`${ep.sourceFile}\` |`);
  }
  apiLines.push('');

  // Add sanitised request/response example for the flagship module endpoint
  const sampleEp = eps[0];
  apiLines.push(`<details><summary>Sanitised Example for <code>${sampleEp.method} ${sampleEp.path}</code></summary>`);
  apiLines.push('');
  apiLines.push('```http');
  apiLines.push(`${sampleEp.method} ${sampleEp.path.replace(':id', '660000000000000000000001').replace(':userId', '660000000000000000000001')} HTTP/1.1`);
  apiLines.push('Host: api.physiosphere.in');
  if (sampleEp.requiresAuth) apiLines.push('Authorization: Bearer <JWT_ACCESS_TOKEN>');
  apiLines.push('Content-Type: application/json');
  apiLines.push('```');
  apiLines.push('');
  if (sampleEp.validationFields.length > 0 && ['POST', 'PUT', 'PATCH'].includes(sampleEp.method)) {
    const exampleObj = {};
    for (const f of sampleEp.validationFields.slice(0, 6)) {
      exampleObj[f.name] = f.rule.includes('number') ? 100 : f.rule.includes('boolean') ? true : f.rule.includes('array') ? [] : `<${f.name}>`;
    }
    apiLines.push('**Request Body (Sanitised):**');
    apiLines.push('```json');
    apiLines.push(JSON.stringify(exampleObj, null, 2));
    apiLines.push('```');
  }
  apiLines.push('**Response (`200 OK`):**');
  apiLines.push('```json');
  apiLines.push(JSON.stringify({ success: true, data: { module: mod, status: 'ok' } }, null, 2));
  apiLines.push('```');
  apiLines.push('</details>');
  apiLines.push('');
}

fs.mkdirSync(path.join(FE_DOCS, 'api-reference'), { recursive: true });
fs.writeFileSync(path.join(FE_DOCS, 'api-reference/API_REFERENCE.md'), apiLines.join('\n'));
fs.writeFileSync(path.join(BE_DOCS, 'API_REFERENCE.md'), apiLines.join('\n'));

// 2. Build OpenAPI 3.1.0 JSON & YAML
const openapiPaths = {};
for (const ep of apiData.endpoints) {
  const oaPath = ep.path.replace(/:([a-zA-Z0-9_]+)/g, '{$1}');
  if (!openapiPaths[oaPath]) openapiPaths[oaPath] = {};
  const paramNames = [...oaPath.matchAll(/\{([^}]+)\}/g)].map(m => m[1]);
  const op = {
    tags: [ep.module],
    summary: `${ep.method} ${oaPath}`,
    description: `Source: ${ep.sourceFile}` + (ep.permissions.length ? ` | Permissions: ${ep.permissions.join(', ')}` : ''),
    operationId: `${ep.module}_${ep.method.toLowerCase()}_${oaPath.replace(/[^a-zA-Z0-9]+/g, '_')}`,
    responses: {
      '200': { description: 'Success' },
      ...(ep.requiresAuth ? { '401': { description: 'Unauthorized' }, '403': { description: 'Forbidden' } } : {}),
      ...(ep.validationFields.length ? { '422': { description: 'Validation error' } } : {}),
    },
  };
  if (ep.requiresAuth) op.security = [{ bearerAuth: [] }];
  if (paramNames.length > 0) {
    op.parameters = paramNames.map(p => ({ name: p, in: 'path', required: true, schema: { type: 'string' } }));
  }
  if (['POST', 'PUT', 'PATCH'].includes(ep.method) && ep.validationFields.length > 0) {
    const props = {};
    for (const f of ep.validationFields) {
      props[f.name] = {
        type: f.rule.includes('number') ? 'number' : f.rule.includes('boolean') ? 'boolean' : f.rule.includes('array') ? 'array' : 'string',
      };
    }
    op.requestBody = {
      required: true,
      content: { 'application/json': { schema: { type: 'object', properties: props } } },
    };
  }
  openapiPaths[oaPath][ep.method.toLowerCase()] = op;
}

const openapiDoc = {
  openapi: '3.1.0',
  info: {
    title: 'PhysioSphere Enterprise Platform API',
    version: '1.0.0',
    description: 'Authoritative REST API specification across all 28 PhysioSphere backend modules (Auth, RBAC, Leads, Student CRM, Pathways, Commerce, Payments, Exam Engine, Mentorship, Analytics, Communications, Support, CMS, Settings).',
  },
  servers: [
    { url: 'https://api.physiosphere.in', description: 'Production API Server (Render)' },
    { url: 'http://localhost:4000', description: 'Local Development Server (dev-local)' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: openapiPaths,
};

function toYaml(val, indent = 0) {
  const pad = '  '.repeat(indent);
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'number' || typeof val === 'boolean') return String(val);
  if (typeof val === 'string') {
    if (val === '' || /[:#\{\}\[\],&\*\?\|\-<>=!%@`"\n]/.test(val) || /^\s|\s$/.test(val) || /^(true|false|null|yes|no|\d+)$/i.test(val)) {
      return JSON.stringify(val);
    }
    return val;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return '[]';
    return val.map(item => {
      if (typeof item === 'object' && item !== null) {
        const inner = toYaml(item, indent + 1).trimStart();
        return `${pad}- ${inner}`;
      }
      return `${pad}- ${toYaml(item, 0)}`;
    }).join('\n');
  }
  const keys = Object.keys(val);
  if (keys.length === 0) return '{}';
  return keys.map(k => {
    const v = val[k];
    const safeKey = /^[a-zA-Z0-9_-]+$/.test(k) ? k : JSON.stringify(k);
    if (typeof v === 'object' && v !== null && (!Array.isArray(v) ? Object.keys(v).length > 0 : v.length > 0)) {
      return `${pad}${safeKey}:\n${toYaml(v, indent + 1)}`;
    }
    return `${pad}${safeKey}: ${toYaml(v, 0)}`;
  }).join('\n');
}

const openapiJsonStr = JSON.stringify(openapiDoc, null, 2);
const openapiYamlStr = toYaml(openapiDoc) + '\n';
fs.writeFileSync(path.join(FE_DOCS, 'api-reference/openapi.json'), openapiJsonStr);
fs.writeFileSync(path.join(FE_DOCS, 'api-reference/openapi.yaml'), openapiYamlStr);
fs.writeFileSync(path.join(BE_DOCS, 'openapi.json'), openapiJsonStr);
fs.writeFileSync(path.join(BE_DOCS, 'openapi.yaml'), openapiYamlStr);

// 3. Build DATABASE_DATA_DICTIONARY.md
const dbLines = [
  '# PhysioSphere — Enterprise Database Data Dictionary',
  '',
  `**Database Engine:** MongoDB Atlas (Production) · \`MongoMemoryReplSet\` (Development / CI Testing)  `,
  `**ODM:** Mongoose v8.13.2 (` + '`strict: true`' + `)  `,
  `**Total Models Documented:** \`${dbData.modelCount}\` schemas across \`5\` migration sets (\`001_initial_indexes\` – \`005_m5_indexes\`)  `,
  '',
  '## Data Retention & Audit Policy Summary',
  '- **Immutable Financial & Audit Ledgers (`AuditLog`, `Order`, `Payment`, `Invoice`, `Refund`, `PromotionRedemption`):** Never hard-deleted (`retention >= 7 years` recommended for financial compliance); edits create revision/version snapshots.',
  '- **Student Privacy & Identity (`StudentProfile`, `StudentDocument`):** Private files reside in Backblaze B2 / S3 private buckets accessible only via short-lived pre-signed URLs; sensitive fields excluded from public QR verification endpoints.',
  '- **Session & Security Tokens (`Session`, `VerificationToken`, `PasswordResetToken`):** Automatically cleaned up via MongoDB TTL indexes upon expiry or revoked immediately on password reset / RBAC change.',
  '',
  '## Model Summary Index',
  '',
  '| # | Model Name | Collection Name | Fields | Indexes | Timestamps | Primary Purpose |',
  '|---:|---|---|---:|---:|:---:|---|',
];

dbData.models.forEach((m, idx) => {
  const purpose = MODEL_PURPOSES[m.modelName] || `Core platform entity defined in ${m.file}.`;
  dbLines.push(`| ${idx + 1} | [\`${m.modelName}\`](#${m.modelName.toLowerCase()}) | \`${m.collectionName}\` | ${m.fieldCount} | ${m.indexes.length} | ${m.timestamps ? 'Yes' : 'Custom'} | ${purpose} |`);
});

dbLines.push('');
dbLines.push('## Core Entity Relationship Diagram (Mermaid)');
dbLines.push('');
dbLines.push('```mermaid');
dbLines.push('erDiagram');
dbLines.push('    User ||--o| StudentProfile : "1:1 student account"');
dbLines.push('    User ||--o| AdminProfile : "1:1 employee profile"');
dbLines.push('    User ||--o{ Session : "holds refresh sessions"');
dbLines.push('    Lead ||--o| StudentProfile : "converts into"');
dbLines.push('    StudentProfile ||--o{ StudentPathway : "executes"');
dbLines.push('    PathwayTemplate ||--o{ StudentPathway : "instantiates"');
dbLines.push('    Country ||--o{ LicensingAuthority : "hosts"');
dbLines.push('    StudentProfile ||--o{ StudentDocument : "uploads to vault"');
dbLines.push('    ServiceItem }o--o{ PackageItem : "bundled in predefined pkg"');
dbLines.push('    StudentProfile ||--o{ CustomPackage : "builds bespoke pkg"');
dbLines.push('    StudentProfile ||--o{ Order : "places checkout order"');
dbLines.push('    Order ||--o{ Payment : "settled via Razorpay"');
dbLines.push('    Order ||--o| Invoice : "generates GST/Intl invoice"');
dbLines.push('    Payment ||--o{ Refund : "reconciles refund"');
dbLines.push('    Order ||--o{ Entitlement : "unlocks credits/features"');
dbLines.push('    ServiceItem ||--o{ Examination : "maps mock tests"');
dbLines.push('    Examination ||--o{ Question : "contains frozen snapshot"');
dbLines.push('    StudentProfile ||--o{ ExaminationAttempt : "attempts CBT test"');
dbLines.push('    ExaminationAttempt ||--o| ExaminationResult : "scores analytics"');
dbLines.push('    StudentProfile ||--o{ Appointment : "books Google Meet slot"');
dbLines.push('    StudentProfile ||--o{ SupportTicket : "submits help thread"');
dbLines.push('```');
dbLines.push('');
dbLines.push('---');
dbLines.push('');

for (const m of dbData.models) {
  const purpose = MODEL_PURPOSES[m.modelName] || `Schema defined in \`src/database/models/${m.file}\`.`;
  dbLines.push(`### ${m.modelName}`);
  dbLines.push('');
  dbLines.push(`- **MongoDB Collection:** \`${m.collectionName}\``);
  dbLines.push(`- **Source File:** \`PhysioSphere-Backend/src/database/models/${m.file}\``);
  dbLines.push(`- **Purpose:** ${purpose}`);
  dbLines.push(`- **Timestamps:** ${m.timestamps ? '`createdAt`, `updatedAt` (auto-managed by Mongoose)' : 'Custom / Manual'}`);
  dbLines.push('');
  dbLines.push('| Field Name | Type | Mandatory | Default | Constraints / Allowed Enums | Relationship (`ref`) |');
  dbLines.push('|---|---|:---:|---|---|---|');

  const rows = m.fields.length ? m.fields : m.interfaceFields.map(f => ({
    name: f.name, type: f.tsType, required: !f.optional, unique: false, index: false, ref: null, default: null, enumValues: []
  }));
  for (const f of rows) {
    const constraints = [
      f.unique ? 'UNIQUE' : null,
      f.index ? 'INDEXED' : null,
      f.enumValues && f.enumValues.length ? `enum: \`${f.enumValues.join(' | ')}\`` : null,
    ].filter(Boolean).join('; ') || '—';
    const defVal = f.default ? `\`${f.default}\`` : '—';
    const refVal = f.ref ? `\`${f.ref}\`` : '—';
    dbLines.push(`| \`${f.name}\` | \`${String(f.type).replace(/\|/g, '/')}\` | ${f.required ? 'Yes' : 'No'} | ${defVal} | ${constraints} | ${refVal} |`);
  }
  if (m.indexes.length > 0) {
    dbLines.push('');
    dbLines.push('**Defined Indexes:**');
    for (const ix of m.indexes) {
      dbLines.push(`- \`${ix.keys}\`${ix.options ? ` · options: \`${ix.options}\`` : ''}`);
    }
  }
  dbLines.push('');
}

fs.mkdirSync(path.join(FE_DOCS, 'database-reference'), { recursive: true });
fs.writeFileSync(path.join(FE_DOCS, 'database-reference/DATABASE_DATA_DICTIONARY.md'), dbLines.join('\n'));
fs.writeFileSync(path.join(BE_DOCS, 'DATABASE_DATA_DICTIONARY.md'), dbLines.join('\n'));

// Write Backend HANDBOOK_INDEX.md
const beIndex = [
  '# PhysioSphere-Backend — Operational & Technical Documentation Index',
  '',
  'The authoritative 12-volume Operational Handbook, annotated screenshots, interactive portals, Excel coverage workbook, and multi-format PDF/DOCX exports live in the sibling `PhysioSphere/docs/` repository directory on branch `docs/operational-handbook-v1`.',
  '',
  '## Backend Technical Documentation in This Directory',
  '- [API_REFERENCE.md](./API_REFERENCE.md) — Complete 242-endpoint REST API reference across 28 backend modules',
  '- [openapi.yaml](./openapi.yaml) — OpenAPI 3.1.0 YAML specification',
  '- [openapi.json](./openapi.json) — OpenAPI 3.1.0 JSON specification',
  '- [DATABASE_DATA_DICTIONARY.md](./DATABASE_DATA_DICTIONARY.md) — All 53 Mongoose models, fields, constraints, indexes, and ERDs',
  '- [DATABASE_SCHEMA_AND_BACKUP.md](./DATABASE_SCHEMA_AND_BACKUP.md) — Backup & migration policy',
  '- [DEPLOYMENT_AND_HOSTING.md](./DEPLOYMENT_AND_HOSTING.md) — Render & MongoDB Atlas production runbook',
  '- [EXAMINATION_VERIFICATION_MATRIX.md](./EXAMINATION_VERIFICATION_MATRIX.md) — Examination fidelity & CBT matrix',
  '- [SECURITY_AUDIT_AND_CERTIFICATION.md](./SECURITY_AUDIT_AND_CERTIFICATION.md) — RBAC, MFA, JWT & OWASP verification',
  '',
].join('\n');
fs.writeFileSync(path.join(BE_DOCS, 'HANDBOOK_INDEX.md'), beIndex);

console.log('GENERATED:', {
  endpointsDocumented: apiData.endpointCount,
  modelsDocumented: dbData.modelCount,
  openApiPaths: Object.keys(openapiPaths).length,
});
