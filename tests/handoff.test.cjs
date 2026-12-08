'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const match = html.match(/<script id="handoff-rules">([\s\S]*?)<\/script>/);
assert.ok(match, 'The deployed HTML must contain the review rules');
const context = { module: { exports: {} } };
vm.runInNewContext(match[1] + '\nmodule.exports = { reviewHandoff };', context);
const review = (input) => JSON.parse(JSON.stringify(context.module.exports.reviewHandoff(input)));
const all = { preferences: true, owner: true, history: true, scope: true, next: true };

test('an unconfirmed handoff lists five actions in their defined operational order', () => {
  const result = review({});
  assert.equal(result.confirmed.length, 0);
  assert.deepEqual(result.pending.map(item => item.id), ['preferences', 'owner', 'history', 'scope', 'next']);
  assert.match(result.summary, /Confirmed checkpoints: 0 of 5/);
  assert.match(result.summary, /1\. Review communication preferences/);
});

test('a missing owner remains the only open action when the other checks are confirmed', () => {
  const result = review({ ...all, owner: false });
  assert.deepEqual(result.pending.map(item => item.id), ['owner']);
  assert.equal(result.confirmed.length, 4);
  assert.match(result.summary, /1\. Assign one accountable owner/);
});

test('communication review is prioritized before the next-action date in a partial handoff', () => {
  const result = review({ ...all, preferences: false, next: false });
  assert.deepEqual(result.pending.map(item => item.id), ['preferences', 'next']);
  assert.match(result.summary, /2\. Record a specific next action/);
});

test('all confirmations remove open actions without claiming an authorized order', () => {
  const result = review(all);
  assert.equal(result.confirmed.length, 5);
  assert.equal(result.pending.length, 0);
  assert.match(result.summary, /The owner still confirms the handoff/);
  assert.match(result.summary, /does not verify CRM data, authorize an order or send a message/);
});

test('truthy strings and numbers do not count as a confirmation', () => {
  const result = review({ preferences: 'true', owner: 1, history: [], scope: {}, next: true });
  assert.deepEqual(result.confirmed.map(item => item.id), ['next']);
  assert.equal(result.pending.length, 4);
});

test('unrecognized fields cannot introduce a new confirmation or a message', () => {
  const result = review({ arbitrary: true, customer: '<script>send()</script>' });
  assert.equal(result.confirmed.length, 0);
  assert.doesNotMatch(result.summary, /send\(\)|<script>/);
});

test('review leaves the supplied selections unchanged', () => {
  const input = Object.freeze({ owner: true, scope: false });
  const before = JSON.stringify(input);
  review(input);
  assert.equal(JSON.stringify(input), before);
});

test('a partial brief lists confirmed evidence and only the remaining actions', () => {
  const result = review({ preferences: true, owner: true, history: true });
  assert.match(result.summary, /- Accountable owner confirmed/);
  assert.deepEqual(result.pending.map(item => item.id), ['scope', 'next']);
  assert.equal(result.summary.match(/^\d+\. /gm).length, 2);
});
