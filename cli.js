'use strict';

const { check } = require('./checker');
const args = process.argv.slice(2);

if (args.length === 0) {
  const { reference, cases } = require('./examples.json');
  console.log('Policy:', reference);
  for (const { name, answer } of cases) {
    console.log('\n' + name + ' — ' + answer);
    for (const result of check(reference, answer)) {
      console.log('  [' + result.verdict + '] ' + result.claim);
      console.log('    ' + result.reason, ...result.evidence);
    }
  }
} else if (args.length === 2 && args.every(s => s.trim())) {
  console.log(JSON.stringify(check(...args), null, 2));
} else {
  console.error('Usage: node cli.js "reference text" "answer text"');
  process.exitCode = 1;
}
