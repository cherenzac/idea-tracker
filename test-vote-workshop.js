'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { compareVotes, mount } = require('./vote-workshop/workshop');
const close = (actual, expected) => assert(Math.abs(actual - expected) < 1e-10, `${actual} ≠ ${expected}`);
close(compareVotes(.7, .5).mixed, .742);
close(compareVotes(.7, 0).independent, .784);
close(compareVotes(.3, .5).mixed, .258);
for (const p of [0, .1, .3, .5, .7, .9, 1]) {
  close(compareVotes(p, 1).mixed, p);
  close(compareVotes(p, 0).mixed, compareVotes(p, 0).independent);
  close(compareVotes(p, .4).mixed + compareVotes(1 - p, .4).mixed, 1);
}
for (const q of [0, .25, .5, .75, 1]) for (const p of [0, .5, 1]) close(compareVotes(p, q).mixed, p);
for (const x of [NaN, Infinity, -.1, 1.01, null, '0.5']) {
  assert.throws(() => compareVotes(x, .5), RangeError);
  assert.throws(() => compareVotes(.5, x), RangeError);
}
const el = Object.fromEntries(['accuracy', 'echo', 'accuracy-value', 'echo-value', 'score-one',
  'score-independent', 'score-mixed', 'contrast', 'preset-independent', 'preset-echo', 'preset-below']
  .map(id => [id, { value: '', textContent: '', listeners: {}, addEventListener(type, fn) { this.listeners[type] = fn; } }]));
const doc = { getElementById: id => el[id] };
el.accuracy.value = '70';
el.echo.value = '50';
mount(doc);
assert.equal(el['score-mixed'].textContent, '74.2%');
assert.match(el.contrast.textContent, /gain 4\.2 percentage points/);
el['preset-independent'].listeners.click();
assert.equal(el['score-mixed'].textContent, '78.4%');
el['preset-echo'].listeners.click();
assert.equal(el['score-mixed'].textContent, '70%');
assert.match(el.contrast.textContent, /same displayed accuracy/);
el['preset-below'].listeners.click();
assert.equal(el['score-mixed'].textContent, '25.8%');
assert.match(el.contrast.textContent, /lose 4\.2 percentage points/);
el.accuracy.value = '70';
el.accuracy.listeners.input();
assert.equal(el['score-mixed'].textContent, '74.2%');
el.echo.value = '100';
el.echo.listeners.input();
assert.equal(el['score-mixed'].textContent, '70%');
const html = fs.readFileSync('./vote-workshop/index.html', 'utf8');
assert.match(html, /href="\.\.\/">/);
for (const slider of ['accuracy', 'echo']) assert(html.includes(`<label for="${slider}">`));
assert.equal(require('./projects').find(p => p.id === 'echo-vote').url,
  'https://cherenzac.github.io/idea-tracker/vote-workshop/');
assert.equal(require('./explore-data').find(p => p.id === 'explore-64').status, 'Idea');
console.log('PASS: copy-rate model, limiting cases, invalid input, keyboard-ready labels, presets and registry.');
