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
const cpp = cards.find(([, date]) => date === '2026-12-06');
assert.match(cpp?.[2] || '', /language-cpp/, 'December 6 uses C++');
assert.match(cpp[2], /calls\.try_emplace\(call_id, Status::pending\)/);
const swift = cards.find(([, date]) => date === '2026-12-07');
assert.match(swift?.[2] || '', /language-swift/, 'December 7 uses Swift');
assert.match(swift[2], /try Task\.checkCancellation\(\)\s+try await fetchNextChunk\(\)/);
assert.match(insightPage, /href="#stop-timing-example"/);
assert.match(insightPage, /id="stop-timing-example" aria-labelledby="stop-timing-heading"/);
assert.match(insightPage, /href="#insight-2026-12-07-score-stop-at-the-destination"/);
assert.match(insightPage, /href="\.\.\/daily-code-learnings\/#2026-12-07-swift"/);
const stop = require('./daily-insights/insights.js').filter(entry => entry.date === '2026-12-07');
assert.equal(stop.length, 1);
assert.equal(stop[0].id, '2026-12-07-score-stop-at-the-destination');
console.log('December 7 cancellation example, worked-example links, and unique date passed');

const latest = cards.find(([, date]) => date === '2026-12-08');
assert.ok(latest, 'December 8 lesson');
const fragment = latest[2].match(/<code class="language-javascript">([\s\S]+?)<\/code>/)?.[1];
assert.ok(fragment);
assert.match(insightPage, /href="#stale-time-example"/);
assert.match(insightPage, /id="stale-time-example" aria-labelledby="stale-time-heading"/);
assert.match(latest[2], /href="\.\.\/daily-insights\/#stale-time-example"/);
assert.match(insightPage, /href="\.\.\/daily-code-learnings\/#2026-12-08-javascript"/);
assert.deepEqual(require('./daily-insights/insights.js').filter(entry => entry.date === '2026-12-08').map(entry => entry.id),
  ['2026-12-08-measure-stale-time']);

async function exercise(order, sameQuery) {
  const rendered = [];
  const pending = [];
  const search = query => new Promise(resolve => pending.push({ query, resolve }));
  const handler = new Function('search', 'render', `let latestRequest = 0; return async query => { ${fragment} }`)(
    search, result => rendered.push(result)
  );
  const jobs = [handler('first'), handler(sameQuery ? 'first' : 'corrected')];
  assert.deepEqual(pending.map(p => p.query), ['first', sameQuery ? 'first' : 'corrected']);
  for (const i of order) {
    pending[i].resolve(i);
    await jobs[i];
    if (i === 0 && order[0] === 0) assert.deepEqual(rendered, []);
  }
  assert.deepEqual(rendered, [1]);
}
(async () => {
  await exercise([1, 0], false);
  await exercise([0, 1], false);
  await exercise([1, 0], true);
  assert.equal(1000 - 320, 680);
  assert.equal(1000 - 200, 800);
  console.log('December 8 published JavaScript snippet, response orders, and worked-example links passed');
})().catch(err => { console.error(err); process.exitCode = 1; });

const go = cards.find(([, date]) => date === '2026-12-10');
assert.ok(go, 'December 10 lesson');
assert.match(go[2], /context\.WithTimeout\(parent, 250\*time\.Millisecond\)\s+defer cancel\(\)/);
assert.match(go[2], /href="\.\.\/daily-insights\/#deadline-budget-example"/);
assert.match(insightPage, /href="#deadline-budget-example"/);
assert.match(insightPage, /id="deadline-budget-example" aria-labelledby="deadline-budget-heading"/);
assert.match(insightPage, /href="\.\.\/daily-code-learnings\/#2026-12-10-go"/);
assert.deepEqual(require('./daily-insights/insights.js').filter(entry => entry.date === '2026-12-10').map(entry => entry.id),
  ['2026-12-10-retries-spend-the-same-clock']);
console.log('December 10 timeout example, cross-links, and unique date passed');

const missingResult = cards.find(([, date]) => date === '2026-12-14');
assert.match(missingResult?.[2] || '', /results\.find\(case_id\)/);
assert.match(missingResult[2], /href="\.\.\/daily-insights\/#unknown-outcomes-example"/);
assert.match(insightPage, /id="unknown-outcomes-example" aria-labelledby="unknown-outcomes-heading"/);
assert.match(insightPage, /href="\.\.\/daily-code-learnings\/#2026-12-14-cpp"/);
assert.deepEqual(require('./daily-insights/insights.js').filter(entry => entry.date === '2026-12-14').map(entry => entry.id),
  ['2026-12-14-keep-unknown-outcomes-visible']);

const citationPair = cards.find(([, date]) => date === '2026-12-15');
assert.ok(citationPair, 'December 15 lesson');
const pairSource = citationPair[2].match(/<code class="language-javascript">([\s\S]+?)<\/code>/)[1].replaceAll('&amp;', '&');
const passesPair = new Function(pairSource + '; return passesPair;')();
assert.equal(passesPair([true, false]), true);
for (const verdicts of [[true, true], [false, false], [false, true], [true], [], [true, 'false'], ['true', false]]) {
  assert.equal(passesPair(verdicts), false);
}
assert.match(citationPair[2], /href="\.\.\/daily-insights\/#insight-2026-12-15-swap-the-citation"/);
assert.deepEqual(require('./daily-insights/insights.js').filter(entry => entry.date === '2026-12-15').map(entry => entry.id),
  ['2026-12-15-swap-the-citation']);
console.log('December 15 published citation-pair snippet and archive link passed');
