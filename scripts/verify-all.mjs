import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const esbuild = require(path.join(rootDir, 'node_modules/.pnpm/esbuild@0.25.12/node_modules/esbuild'));

function loadTsBundle(entryRel) {
  const out = esbuild.buildSync({
    entryPoints: [path.join(rootDir, entryRel)],
    bundle: true,
    format: 'cjs',
    platform: 'node',
    write: false,
  });
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', out.outputFiles[0].text);
  fn(require, mod, mod.exports);
  return mod.exports;
}

const core = loadTsBundle('packages/core/src/index.ts');
const exporter = loadTsBundle('packages/exporter/src/index.ts');

console.log('🧪 Running LandingStudio Automated Verification Suite...');

// 1. Verify all 104 Templates (50 brand-new 12-13 section architectural + 53 existing + 1 blank)
assert.equal(core.TEMPLATE_CATALOG.length, 104, 'Expected exactly 104 templates');
const uniqueIds = new Set(core.TEMPLATE_CATALOG.map((t) => t.id));
assert.equal(uniqueIds.size, 104, 'All 104 template IDs must be unique');
const archSet = new Set();
let archTemplateCount = 0;
const uniqueSurfaceBgs = new Set();
for (const tpl of core.TEMPLATE_CATALOG) {
  const doc = core.createPageFromTemplate(tpl.id);
  assert.ok(doc && doc.id && doc.slug && doc.root.length > 0, `Template ${tpl.id} failed to synthesize`);
  if (tpl.architecture) {
    archTemplateCount++;
    archSet.add(tpl.architecture);
    uniqueSurfaceBgs.add(tpl.surfaceBg);
    assert.ok(
      doc.root.length >= 12,
      `Phase 18 template ${tpl.id} (${tpl.architecture}) must have >= 12 sections, got ${doc.root.length}`
    );
  } else if (tpl.id !== 'blank') {
    assert.ok(doc.root.length >= 8, `Template ${tpl.id} should have >= 8 sections`);
  }
  // Geometry & mobile-collapse invariant check across all sections
  const checkNode = (n) => {
    if (n.type === 'section' && n.props.layoutMode === 'freeform') {
      const deskH = parseInt(n.styles.base.minHeight || '520', 10);
      const mobH = parseInt(n.styles.mobile?.minHeight || '760', 10);
      for (const ch of n.children || []) {
        const d = ch.freeform?.desktop;
        const m = ch.freeform?.mobile;
        if (d) {
          assert.ok(d.x + d.w <= 1140, `Freeform desktop X overflow in ${tpl.id}: ${ch.type}`);
          assert.ok(d.y + d.h <= deskH, `Freeform desktop Y overflow in ${tpl.id}: ${ch.type}`);
        }
        if (m) {
          assert.ok(m.x + m.w <= 390, `Freeform mobile X overflow in ${tpl.id}: ${ch.type}`);
          assert.ok(m.y + m.h <= mobH, `Freeform mobile Y overflow in ${tpl.id}: ${ch.type}`);
        }
      }
    }
    if (n.type === 'columns' && String(n.styles.base.gridTemplateColumns || '').includes('repeat')) {
      assert.ok(
        String(n.styles.mobile?.gridTemplateColumns || '').includes('repeat(1'),
        `Columns mobile collapse missing in ${tpl.id}: ${n.name}`
      );
    }
    for (const c of n.children || []) checkNode(c);
  };
  for (const r of doc.root) checkNode(r);
}
assert.equal(archTemplateCount, 50, 'Expected exactly 50 Phase 18 architectural 12+ section templates');
assert.equal(archSet.size, 10, 'All 10 distinct design architectures must be represented');
assert.ok(uniqueSurfaceBgs.size >= 15, `Expected >= 15 distinct surface palettes, got ${uniqueSurfaceBgs.size}`);
console.log(
  `  ✓ 104/104 Industry Templates verified (${archTemplateCount} new 12-13 section templates across ${archSet.size} architectures & ${uniqueSurfaceBgs.size} unique surface palettes)`
);

// 1b. Verify AI Hydrator generates 12+ section pages across diverse inferred architectures
const sampleAiClinic = core.buildPageFromAiCopy({
  brand: 'Nha Khoa SmileAI',
  primaryColor: '#0284c7',
  badge: 'Phòng khám nha khoa chuẩn Đức',
  heroTitle: 'Trồng Răng Implant Không Đau',
  heroSubtitle: 'Bác sĩ CKI thực hiện',
  ctaLabel: 'Đặt lịch khám',
  featuresTitle: 'Ưu điểm vượt trội',
  features: [{ title: 'A', description: 'B' }, { title: 'C', description: 'D' }, { title: 'E', description: 'F' }],
  stats: [{ value: '10+', label: 'Năm' }, { value: '99%', label: 'Hài lòng' }, { value: '5000+', label: 'Ca' }, { value: '0đ', label: 'Khám' }],
  pricing: [{ name: 'Gói 1', price: '1Tr', desc: 'A' }, { name: 'Gói 2', price: '2Tr', desc: 'B' }, { name: 'Gói 3', price: '3Tr', desc: 'C' }],
  testimonials: [{ quote: 'Tốt', author: 'A', role: 'B' }],
  faqs: [{ question: 'Q?', answer: 'A' }],
  formTitle: 'Đăng ký',
  formSubtitle: 'Nhận tư vấn',
  submitText: 'Gửi ngay',
});
assert.ok(sampleAiClinic.root.length >= 12, `AI Hydrator page must have >= 12 sections, got ${sampleAiClinic.root.length}`);
console.log(`  ✓ Multi-Architecture AI Hydrator verified (${sampleAiClinic.root.length} sections generated)`);

// 2. Verify all 38 Atomic Blocks & 38 Starter Sections (incl. Phase 20 Block #38 booking-calendar)
const ALL_BLOCK_TYPES = [
  'section', 'container', 'columns', 'navbar', 'heading', 'text', 'button', 'image', 'video',
  'badge', 'icon-box', 'testimonial', 'stats', 'accordion', 'gallery', 'logo-cloud', 'sticker',
  'shape', 'before-after', 'lucky-spin', 'shopee-reviews', 'video-reels', 'comparison-table',
  'timeline', 'progress-bar', 'tabs', 'divider', 'spacer', 'countdown', 'form',
  'product-showcase', 'pricing-toggle', 'order-bump', 'google-map', 'marquee-ticker',
  'vn-checkout', 'quiz-funnel', 'booking-calendar',
];
assert.equal(ALL_BLOCK_TYPES.length, 38);
assert.equal(core.STARTER_SECTIONS.length, 38, 'Expected 38 starter sections');

const kitchenSinkDoc = core.createPageFromTemplate('blank', 'Kitchen Sink Verification');
kitchenSinkDoc.root = [];
for (const t of ALL_BLOCK_TYPES) {
  const blk = core.createDefaultBlock(t);
  assert.equal(blk.type, t, `createDefaultBlock(${t}) type mismatch`);
  kitchenSinkDoc.root.push(blk);
}
for (const sec of core.STARTER_SECTIONS) {
  const node = sec.build();
  assert.ok(node && node.id, `Starter section ${sec.id} failed`);
}
console.log('  ✓ 38/38 Atomic Blocks (incl. Booking Calendar #38) & 38/38 Starter Sections verified');

// 3. Verify All 3 Code Exporters across ALL 38 Block Types
const html = exporter.exportPageToHtml(kitchenSinkDoc);
assert.ok(html.includes('<!DOCTYPE html>'), 'HTML exporter missing DOCTYPE');
assert.ok(html.includes('Đặt Hàng Nhanh'), 'HTML exporter missing vn-checkout');
assert.ok(html.includes('Khảo sát') || html.includes('2 câu hỏi'), 'HTML exporter missing quiz-funnel');
assert.ok(html.includes('name="bookingDate"'), 'HTML exporter missing booking-calendar');

const tsx = exporter.exportPageToReactTsx(kitchenSinkDoc);
assert.ok(tsx.includes('export default function LandingPage'), 'React TSX exporter invalid');
assert.ok(tsx.includes('bookingDate'), 'React TSX exporter missing booking-calendar');

const nextApp = exporter.exportPageToNextJsAppRouter(kitchenSinkDoc);
assert.ok(nextApp.includes('export const metadata: Metadata'), 'Next.js exporter missing Metadata');
console.log(`  ✓ HTML (${html.length}B), React TSX (${tsx.length}B) & Next.js Exporters verified`);

// 3b. Verify Phase 19 AI Copilot Engine (Style Presets, Restyle, Section Gen, Text Slots & CRO Audit)
assert.ok(core.COPILOT_STYLE_PRESETS.length >= 6, 'Expected >= 6 Copilot style presets');
const copilotTestDoc = core.createPageFromTemplate('flash-sale', 'Copilot Test Page');
const luxuryPreset = core.COPILOT_STYLE_PRESETS.find((p) => p.id === 'luxury-serif-gold');
assert.ok(luxuryPreset, 'Missing luxury-serif-gold preset');
core.restylePageDocument(copilotTestDoc, luxuryPreset);
assert.equal(copilotTestDoc.theme.primaryColor, luxuryPreset.primaryColor);
assert.equal(copilotTestDoc.theme.backgroundColor, luxuryPreset.pageBg);
const bookingSec = core.buildCopilotSection('booking-calendar', {
  brand: 'TakiSpa',
  primaryColor: luxuryPreset.primaryColor,
  pageBg: luxuryPreset.pageBg,
  textColor: luxuryPreset.textColor,
});
assert.equal(bookingSec.type, 'section');
copilotTestDoc.root.push(bookingSec);
const slots = core.extractEditableTextSlots(copilotTestDoc, 10);
assert.ok(slots.length > 0, 'extractEditableTextSlots should extract text slots');
core.applyTextSlots(copilotTestDoc, [{ nodeId: slots[0].nodeId, propKey: slots[0].propKey, text: 'AI Copilot Rewritten Title' }]);
const croAudit = core.auditPageForCopilot(copilotTestDoc);
assert.ok(typeof croAudit.score === 'number' && croAudit.score >= 0 && croAudit.score <= 100);
console.log(`  ✓ Phase 19 AI Copilot Engine verified (${core.COPILOT_STYLE_PRESETS.length} presets, CRO score ${croAudit.score}/100)`);

// 3c. Verify Wave 1 (Phase 21-23): Email Builder/Compiler & Multi-Pipeline Weighted Forecast
assert.equal(core.EMAIL_TEMPLATE_PRESETS.length, 8, 'Expected 8 Vietnamese email templates');
for (const tpl of core.EMAIL_TEMPLATE_PRESETS) {
  const rendered = core.renderEmailBlocksToHtml(tpl.blocks, {
    vars: { fullName: 'Nguyễn Văn A', brand: 'TakiUni' },
    baseUrl: 'https://landing.takiuni.com',
    campaignId: 'emc_test',
    eventToken: 'ev_123',
    recipientEmail: 'khach@example.com',
  });
  assert.ok(rendered.includes('<!DOCTYPE html>'), `Email template ${tpl.id} invalid HTML`);
  assert.ok(rendered.includes('/api/email/track/open?cid=emc_test'), `Email template ${tpl.id} missing open pixel`);
  assert.ok(rendered.includes('/api/email/unsubscribe?cid=emc_test'), `Email template ${tpl.id} missing unsubscribe link`);
}
const welcomeHtml = core.renderEmailBlocksToHtml(core.EMAIL_TEMPLATE_PRESETS[0].blocks, {
  vars: { fullName: 'Minh Anh', brand: 'TakiUni' },
  baseUrl: 'https://landing.takiuni.com',
  campaignId: 'emc_test',
});
assert.ok(welcomeHtml.includes('Minh Anh'), 'Email merge tag {{fullName}} failed');
assert.ok(welcomeHtml.includes('/api/email/track/click?'), 'Email CTA click tracker missing');

assert.ok(core.DEFAULT_PIPELINE_BLUEPRINTS.length >= 2, 'Expected >= 2 default sales pipelines');
const forecast = core.calculatePipelineForecast(core.DEFAULT_PIPELINE_BLUEPRINTS[0], [
  { id: 'o1', pipelineId: 'pipe_sales_main', stageId: 'stg_proposal', title: 'Deal A', valueVnd: 10000000, status: 'open', ownerName: 'Lan', createdAt: '', updatedAt: '' },
  { id: 'o2', pipelineId: 'pipe_sales_main', stageId: 'stg_won', title: 'Deal B', valueVnd: 5000000, status: 'won', ownerName: 'Lan', createdAt: '', updatedAt: '' },
  { id: 'o3', pipelineId: 'pipe_sales_main', stageId: 'stg_new', title: 'Deal C', valueVnd: 2000000, status: 'lost', ownerName: 'Huy', createdAt: '', updatedAt: '' },
]);
assert.equal(forecast.openValueVnd, 10000000);
assert.equal(forecast.weightedForecastVnd, 6500000); // 65% of 10M
assert.equal(forecast.wonValueVnd, 5000000);
assert.equal(forecast.winRatePct, 50);
console.log('  ✓ Wave 1 (Phase 21-23) Email Engine (8 templates + Edge Tracking) & Multi-Pipeline Forecast verified');

// 3d. Verify Wave 2 (Phase 24-26): LMS Progress, Calendar Round-Robin & Coupon Evaluator
const sampleModules = core.buildSampleCourseModules();
const prog50 = core.calculateCourseProgress(sampleModules, ['les_1_1', 'les_1_2']);
assert.equal(prog50.totalLessons, 4);
assert.equal(prog50.progressPct, 50);
const prog100 = core.calculateCourseProgress(sampleModules, ['les_1_1', 'les_1_2', 'les_2_1', 'les_2_2']);
assert.equal(prog100.progressPct, 100);

const staff0 = core.pickRoundRobinStaff(core.DEFAULT_CALENDAR_SETTINGS.staff, 0);
const staff1 = core.pickRoundRobinStaff(core.DEFAULT_CALENDAR_SETTINGS.staff, 1);
const staff3 = core.pickRoundRobinStaff(core.DEFAULT_CALENDAR_SETTINGS.staff, 3);
assert.notEqual(staff0, staff1, 'Round-Robin must rotate staff');
assert.equal(staff0, staff3, 'Round-Robin must wrap cleanly across 3 active staff');

const couponPct = core.evaluateCouponDiscount(
  { code: 'SALE20', discountType: 'percent', discountValue: 20, minOrderVnd: 300000, maxUses: 100, usedCount: 5, active: true },
  1000000
);
assert.equal(couponPct.valid, true);
assert.equal(couponPct.discountVnd, 200000);
assert.equal(couponPct.finalTotalVnd, 800000);
const couponTooSmall = core.evaluateCouponDiscount(
  { code: 'SALE20', discountType: 'percent', discountValue: 20, minOrderVnd: 500000, maxUses: 100, usedCount: 5, active: true },
  200000
);
assert.equal(couponTooSmall.valid, false);
console.log('  ✓ Wave 2 (Phase 24-26) LMS Progress, Calendar Round-Robin & Coupon Evaluator verified');

// 3e. Verify Wave 3 (Phase 27-28): 5-Star Reputation Smart Gate & Agency Industry Snapshots
const route5 = core.evaluateReviewRoute(5, core.DEFAULT_REPUTATION_SETTINGS);
assert.equal(route5.routedTo, 'google');
assert.ok(route5.redirectUrl && route5.redirectUrl.startsWith('https://'));
const route2 = core.evaluateReviewRoute(2, core.DEFAULT_REPUTATION_SETTINGS);
assert.equal(route2.routedTo, 'internal_feedback');
assert.equal(route2.redirectUrl, undefined);

assert.equal(core.INDUSTRY_SNAPSHOT_BLUEPRINTS.length, 5, 'Expected 5 Industry Snapshots');
for (const snp of core.INDUSTRY_SNAPSHOT_BLUEPRINTS) {
  assert.ok(snp.templateIds.length >= 2, `Snapshot ${snp.id} should include >= 2 templates`);
  for (const tid of snp.templateIds) {
    assert.ok(uniqueIds.has(tid), `Snapshot ${snp.id} references unknown template ${tid}`);
  }
}
console.log('  ✓ Wave 3 (Phase 27-28) Reputation 5★ Smart Routing & 5 Industry Snapshots verified');

// 3f. Verify Wave 4 (Phase 29-33): Proposals Totals, Community Leaderboard & PWA Manifest
const propTotals = core.calculateProposalTotals(
  [
    { id: '1', name: 'Core', qty: 1, unitPriceVnd: 10000000 },
    { id: '2', name: 'Optional Included', qty: 1, unitPriceVnd: 2000000, optional: true, selected: true },
    { id: '3', name: 'Optional Excluded', qty: 1, unitPriceVnd: 5000000, optional: true, selected: false },
  ],
  30
);
assert.equal(propTotals.totalVnd, 12000000);
assert.equal(propTotals.depositVnd, 3600000);
assert.equal(propTotals.remainingVnd, 8400000);

const lb = core.calculateCommunityLeaderboard([
  {
    id: 'p1',
    groupId: 'g1',
    authorName: 'Minh Anh',
    category: 'win',
    title: 'Win',
    body: 'Body',
    likesCount: 5,
    comments: [{ id: 'c1', postId: 'p1', authorName: 'Quốc Bảo', body: 'Nice!', createdAt: '' }],
    createdAt: '',
  },
]);
assert.equal(lb[0].authorName, 'Minh Anh');
assert.equal(lb[0].points, 20); // 10 post + 5*2 likes
assert.equal(lb[0].level, 2);
assert.equal(lb[1].authorName, 'Quốc Bảo');
assert.equal(lb[1].points, 3);

const manifestPath = path.join(rootDir, 'apps/web/public/manifest.webmanifest');
assert.ok(fs.existsSync(manifestPath), 'PWA manifest.webmanifest missing');
const manifestJson = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
assert.equal(manifestJson.display, 'standalone');
assert.ok(fs.existsSync(path.join(rootDir, 'apps/web/public/sw.js')), 'PWA sw.js missing');
console.log('  ✓ Wave 4 (Phase 29-33) Proposals Totals, Community Leaderboard & PWA Manifest verified');

// 3g. Verify Wave 5 (Phase 34-38): SePay Multi-Prefix Matcher, Immer EditorStore Mutations & Zero structuredClone Guard
const pOrd = core.parseVietQrTransferCode('MBVCB.12345 CHUYEN KHOAN ORD9A8B7C');
assert.deepEqual(pOrd, { kind: 'commerce-order', code: 'ORD9A8B7C' });
const pHd = core.parseVietQrTransferCode('DAT COC HOP DONG HD7F1E2A');
assert.deepEqual(pHd, { kind: 'proposal-deposit', code: 'HD7F1E2A' });
const pBill = core.parseVietQrTransferCode('THANH TOAN LSPRO123456');
assert.deepEqual(pBill, { kind: 'billing', code: 'LSPRO123456' });
assert.equal(core.parseVietQrTransferCode('NO CODE HERE'), null);

// Exercise Immer-backed useEditorStore mutations (guards against Proxy DataCloneError)
const store = core.useEditorStore.getState();
store.loadDocument(core.createPageFromTemplate('saas-launch'));
const initRootCount = core.useEditorStore.getState().doc.root.length;
const addedSecId = core.useEditorStore.getState().addBlockNode(core.STARTER_SECTIONS[0].build(), null, 1);
assert.equal(core.useEditorStore.getState().doc.root.length, initRootCount + 1, 'addBlockNode must insert section');
const addedBlkId = core.useEditorStore.getState().addBlock('heading', addedSecId);
assert.ok(addedBlkId, 'addBlock must return new node id');
core.useEditorStore.getState().copyBlockStyle(addedSecId);
core.useEditorStore.getState().pasteBlockStyle(addedSecId);
core.useEditorStore.getState().duplicateBlock(addedSecId);
assert.equal(core.useEditorStore.getState().doc.root.length, initRootCount + 2, 'duplicateBlock must clone section');
core.useEditorStore.getState().moveBlockStep(addedSecId, 'down');
core.useEditorStore.getState().undo();
core.useEditorStore.getState().redo();
core.useEditorStore.getState().deleteBlock(addedSecId);
assert.equal(core.useEditorStore.getState().doc.root.length, initRootCount + 1, 'deleteBlock must remove section');

// Ensure no structuredClone() calls remain in packages/core/src or apps/web/src
const scanDirs = [path.join(rootDir, 'packages/core/src'), path.join(rootDir, 'apps/web/src')];
const scanForStructuredClone = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) scanForStructuredClone(full);
    else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      const src = fs.readFileSync(full, 'utf8');
      assert.ok(!src.includes('structuredClone('), `Found unsafe structuredClone() in ${full}`);
    }
  }
};
scanDirs.forEach(scanForStructuredClone);
assert.ok(fs.existsSync(path.join(rootDir, 'workers/cron-scheduler/src/index.ts')), 'Cron worker missing');
assert.ok(fs.existsSync(path.join(rootDir, 'migrations/0014_wave5_channel_integrations.sql')), 'Migration 0014 missing');
console.log('  ✓ Wave 5 (Phase 34-38) SePay Parser, Immer EditorStore Mutations & Zero-structuredClone Guard verified');

// 4. Verify VN Locations, Phone Validator, DTR Ads Replacement & Plan Quotas
assert.ok(core.VN_LOCATIONS.length >= 15, 'Expected >= 15 VN provinces');
assert.equal(core.isValidVnPhone('0987654321'), true);
assert.equal(core.isValidVnPhone('+84 912 345 678'), true);
assert.equal(core.isValidVnPhone('0123456789'), false);
assert.equal(core.isValidVnPhone('abc'), false);

const dtrSample = core.resolveDynamicTokens(
  'Dịch vụ {{kw|Mặc định}} tại {{city|Toàn quốc}}',
  new URLSearchParams('?kw=Dán+Sứ+Veneer&city=Hà+Nội')
);
assert.equal(dtrSample, 'Dịch vụ Dán Sứ Veneer tại Hà Nội');

assert.equal(core.getPlanConfig('free').maxLivePages, -1);
assert.equal(core.getPlanConfig('pro').maxLivePages, -1);
const qrUrl = core.buildVietQrUrl({ amount: 299000, addInfo: 'LSPRO123456' });
assert.ok(qrUrl.includes('img.vietqr.io/image/') && qrUrl.includes('LSPRO123456'));
console.log('  ✓ VN Locations, Phone Validation, DTR Ads, Plan Quotas & VietQR verified');

// 5. Verify Tailwind v4 compiled CSS includes packages/blocks classes (prevents grid/col-span collapse)
const assetsDir = path.join(rootDir, 'apps/web/dist/assets');
if (fs.existsSync(assetsDir)) {
  const cssFile = fs.readdirSync(assetsDir).find((f) => f.startsWith('index-') && f.endsWith('.css'));
  assert.ok(cssFile, 'Built CSS bundle not found in apps/web/dist/assets');
  const cssText = fs.readFileSync(path.join(assetsDir, cssFile), 'utf8');
  for (const requiredClass of ['md\\:col-span-6', 'md\\:col-span-7', 'sm\\:col-span-8', 'h-\\[360px\\]', 'max-w-\\[880px\\]']) {
    assert.ok(cssText.includes(requiredClass), `Compiled CSS missing Tailwind class from packages/blocks: ${requiredClass}`);
  }
  console.log(`  ✓ Compiled Tailwind v4 CSS (${cssFile}) verified with packages/blocks @source classes`);
}

console.log('✅ ALL AUTOMATED TESTS PASSED (0 failures)!');
