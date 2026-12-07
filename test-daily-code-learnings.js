'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const root = fs.readFileSync('index.html', 'utf8');
const page = fs.readFileSync('daily-code-learnings/index.html', 'utf8');
assert.match(root, /href="daily-code-learnings\/"[^>]*>Daily Code Learnings/);
assert.match(page, /<h1>Daily Code Learnings<\/h1>/);
assert.match(page, /NEW ENTRIES:/);
assert.match(page, /<a href="\.\.\/">← Back to IdeaVision<\/a>/);
const cards = [...page.matchAll(/<article id="(\d{4}-\d{2}-\d{2})-[^"]+">([\s\S]+?)<\/article>/g)];
assert.ok(cards.length, 'at least one dated article');
const dates = cards.map(card => card[1]);
assert.deepEqual([...new Set(dates)].sort().reverse(), dates, 'one entry per day, newest first');
for (const [, date, card] of cards) {
  assert.ok(card.includes(`<time datetime="${date}">`));
  const lines = card.match(/<pre><code class="language-[a-z0-9-]+">([\s\S]+?)<\/code><\/pre>/)?.[1].trim().split('\n');
  assert.ok(lines?.length >= 1 && lines.length <= 3, `${date} requires a short snippet`);
  assert.equal([...card.matchAll(/<p>/g)].length, 1, `${date} requires one paragraph`);
  assert.match(card, /<a href="https:\/\//);
}
console.log('Daily Code Learnings navigation and archive format passed');

const insightPage = fs.readFileSync('daily-insights/index.html', 'utf8');
assert.match(insightPage, /<nav[^>]+aria-label="Related reading"><a href="\.\.\/daily-code-learnings\/">/);
assert.match(page, /<nav[^>]+aria-label="Reading navigation">[\s\S]*?<a href="\.\.\/daily-insights\/">Daily Insights<\/a><\/nav>/);
const cpp = cards.find(([,, card]) => card.includes('language-cpp'));
assert.ok(cpp && cpp[1] === '2026-12-06', 'December 6 uses C++');
assert.match(cpp[2], /calls\.try_emplace\(call_id, Status::pending\)/);
const swift = cards.find(([,, card]) => card.includes('language-swift'));
assert.ok(swift && swift[1] === '2026-12-07', 'December 7 uses Swift');
assert.match(swift[2], /try Task\.checkCancellation\(\)\s+try await fetchNextChunk\(\)/);
assert.match(insightPage, /href="#stop-timing-example"/);
assert.match(insightPage, /id="stop-timing-example" aria-labelledby="stop-timing-heading"/);
assert.match(insightPage, /href="#insight-2026-12-07-score-stop-at-the-destination"/);
assert.match(insightPage, /href="\.\.\/daily-code-learnings\/#2026-12-07-swift"/);
const stop = require('./daily-insights/insights.js').filter(entry => entry.date === '2026-12-07');
assert.equal(stop.length, 1);
assert.equal(stop[0].id, '2026-12-07-score-stop-at-the-destination');
console.log('December 7 cancellation example, worked-example links, and unique date passed');
