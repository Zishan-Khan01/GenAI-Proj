'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { check } = require('./checker');
const { reference, cases } = require('./examples.json');

for (const { name, answer, expected } of cases) {
  test(name, () => {
    const results = check(reference, answer);
    assert.deepEqual(results.map(r => r.verdict), expected);
    for (const r of results) {
      assert.equal(r.evidence.length, r.verdict === 'unsupported' ? 0 : 1);
      for (const quote of r.evidence) assert.ok(reference.includes(quote));
    }
  });
}

test('dropping a restriction or changing a deadline loses support', () => {
  for (const answer of ['You can return items within 30 days.',
    'You can return unopened items within 60 days.']) {
    assert.equal(check(reference, answer)[0].verdict, 'unsupported');
  }
});

test('the same words in a different order can reverse the meaning', () => {
  assert.equal(check('Buyers pay sellers.', 'Sellers pay buyers.')[0].verdict, 'unsupported');
});

test('compound subjects stay together', () => {
  const text = 'Cards and vouchers are accepted.';
  assert.deepEqual(check(text, text).map(r => r.claim), [text]);
});

test('a conditional benefit cannot be quoted as unconditional', () => {
  const policy = 'If you join, shipping is free and returns are free.';
  assert.equal(check(policy, 'Returns are free.')[0].verdict, 'unsupported');
});

test('inconsistent policies need manual review', () => {
  const [result] = check('Returns are free. Returns are not free.', 'Returns are free.');
  assert.equal(result.verdict, 'unsupported');
  assert.equal(result.evidence.length, 2);
});

test('CLI emits JSON and preserves decimal prices', () => {
  const output = execFileSync(process.execPath, [require.resolve('./cli.js'),
    'Delivery costs $3.50.', 'Delivery costs $3.75.']);
  const [result] = JSON.parse(output);
  assert.equal(result.verdict, 'contradicted');
  assert.deepEqual(result.evidence, ['Delivery costs $3.50.']);
});
