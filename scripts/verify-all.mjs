import assert from 'node:assert/strict';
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

// 1. Verify all 54 Templates
assert.equal(core.TEMPLATE_CATALOG.length, 54, 'Expected exactly 54 templates');
const uniqueIds = new Set(core.TEMPLATE_CATALOG.map((t) => t.id));
assert.equal(uniqueIds.size, 54, 'All 54 template IDs must be unique');
for (const tpl of core.TEMPLATE_CATALOG) {
  const doc = core.createPageFromTemplate(tpl.id);
  assert.ok(doc && doc.id && doc.slug && doc.root.length > 0, `Template ${tpl.id} failed to synthesize`);
  if (tpl.id !== 'blank') {
    assert.ok(doc.root.length >= 8, `Template ${tpl.id} should have >= 8 sections`);
  }
}
console.log('  ✓ 54/54 Industry Templates synthesized cleanly');

// 2. Verify all 37 Atomic Blocks & 37 Starter Sections
const ALL_BLOCK_TYPES = [
  'section', 'container', 'columns', 'navbar', 'heading', 'text', 'button', 'image', 'video',
  'badge', 'icon-box', 'testimonial', 'stats', 'accordion', 'gallery', 'logo-cloud', 'sticker',
  'shape', 'before-after', 'lucky-spin', 'shopee-reviews', 'video-reels', 'comparison-table',
  'timeline', 'progress-bar', 'tabs', 'divider', 'spacer', 'countdown', 'form',
  'product-showcase', 'pricing-toggle', 'order-bump', 'google-map', 'marquee-ticker',
  'vn-checkout', 'quiz-funnel',
];
assert.equal(ALL_BLOCK_TYPES.length, 37);
assert.equal(core.STARTER_SECTIONS.length, 37, 'Expected 37 starter sections');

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
console.log('  ✓ 37/37 Atomic Blocks & 37/37 Starter Sections verified');

// 3. Verify All 3 Code Exporters across ALL 37 Block Types
const html = exporter.exportPageToHtml(kitchenSinkDoc);
assert.ok(html.includes('<!DOCTYPE html>'), 'HTML exporter missing DOCTYPE');
assert.ok(html.includes('Đặt Hàng Nhanh'), 'HTML exporter missing vn-checkout');
assert.ok(html.includes('Khảo sát') || html.includes('2 câu hỏi'), 'HTML exporter missing quiz-funnel');

const tsx = exporter.exportPageToReactTsx(kitchenSinkDoc);
assert.ok(tsx.includes('export default function LandingPage'), 'React TSX exporter invalid');

const nextApp = exporter.exportPageToNextJsAppRouter(kitchenSinkDoc);
assert.ok(nextApp.includes('export const metadata: Metadata'), 'Next.js exporter missing Metadata');
console.log(`  ✓ HTML (${html.length}B), React TSX (${tsx.length}B) & Next.js Exporters verified`);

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

assert.equal(core.getPlanConfig('free').maxLivePages, 3);
assert.equal(core.getPlanConfig('pro').maxLivePages, -1);
const qrUrl = core.buildVietQrUrl({ amount: 299000, addInfo: 'LSPRO123456' });
assert.ok(qrUrl.includes('img.vietqr.io/image/') && qrUrl.includes('LSPRO123456'));
console.log('  ✓ VN Locations, Phone Validation, DTR Ads, Plan Quotas & VietQR verified');

console.log('✅ ALL AUTOMATED TESTS PASSED (0 failures)!');
