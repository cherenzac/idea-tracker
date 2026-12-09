const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readdirSync, readFileSync } = require('node:fs');
const path = require('node:path');

const css = readFileSync('design.css', 'utf8');
const local = /^(?!https?:|\/\/|data:)/;
const digest = (file) => createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 12);
const shared = digest('design.css');
const pages = readdirSync('.', { recursive: true }).filter((file) =>
  file.endsWith('.html') && !file.startsWith('.git/') && !file.startsWith('node_modules/'));
assert.ok(pages.length >= 7);

for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const sheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(sheets.length > 0, file);
  const [relative, version] = sheets[0].split('?v=');
  assert.equal(path.normalize(path.join(path.dirname(file), relative)), 'design.css', file);
  assert.equal(version, shared, file);
  for (const url of sheets.filter((u) => local.test(u))) {
    const [relative, assetVersion] = url.split('?v=');
    if (!assetVersion || !/^[0-9a-f]{12}$/.test(assetVersion)) continue;
    assert.equal(assetVersion, digest(path.join(path.dirname(file), relative)), url);
  }
}
assert.doesNotMatch(css, /@import|url\(/, 'Shared design does not make any additional requests');
assert.match(css, /:focus-visible/);

function luminance(hex) {
  const channels = hex.match(/[0-9a-f]{2}/gi).map((p) => parseInt(p, 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}
for (const block of [...css.matchAll(/:root[^{}]*\{([^{}]*)\}/g)].map((m) => m[1])) {
  const tokens = Object.fromEntries([...block.matchAll(/--iv-([a-z-]+): (#\w{6});/g)].map((m) => m.slice(1)));
  const pairs = [['ink','bg'], ['ink','panel'], ['muted','paper'], ['accent','bg'], ['accent','accent-soft'], ['on-accent','accent']];
  for (const [fg, bg] of pairs) {
    const l = luminance(tokens[fg]), r = luminance(tokens[bg]);
    assert.ok((Math.max(l,r)+.05)/(Math.min(l,r)+.05)>=4.5, `${fg} on ${bg}`);
  }
  const focus = luminance(tokens.focus), bg = luminance(tokens.bg);
  assert.ok((Math.max(focus,bg)+.05)/(Math.min(focus,bg)+.05)>=3, 'Focus ring on page');
}
console.log(`IdeaVision design: ${pages.length} routes, asset versions and shared-palette contrast pass.`);
