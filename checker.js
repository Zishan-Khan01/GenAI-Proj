'use strict';

// Split independent clauses, keeping lists like "cards and vouchers" together.
function claims(text) {
  const boundary = /[;\n]+|(?<=[.!?])\s+/;
  const conjunction = /,?\s+(?:and|but)\s+(?=(?:[\w'-]+\s+){1,4}(?:is|are|can|may|must|will|costs?|takes?|ships?|includes?|requires?)\b)/i;
  const predicate = /\b(is|are|can|may|must|will|costs?|takes?|ships?|includes?|requires?)\b/i;
  return text.split(boundary)
    .flatMap(line => !predicate.test(line.split(conjunction)[0]) || /\b(if|unless|when|only|except|provided)\b/i.test(line)
      ? [line] : line.split(conjunction))
    .map(s => s.trim()).filter(Boolean);
}

// Keep word order, amounts, units, conditions and negation intact.
function normalize(text) {
  return text.toLowerCase().replace(/[.!?]+$/, '')
    .replace(/’/g, "'").replace(/\b(can't|cannot)\b/g, 'can not')
    .replace(/\b(is|are|do|does)n't\b/g, '$1 not')
    .replace(/\bmay(?= (?:not )?(?:return|request|cancel|exchange|receive|use)\b)/g, 'can')
    .replace(/\bwithin (\d+) days?\b/g, 'within $1 days')
    .replace(/\s+/g, ' ').trim();
}

function conflict(a, b) {
  // Compare opposite polarity only for otherwise identical statements.
  const positive = s => s.replace(/\b(is|are|can|will) not /, '$1 ');
  if (a !== b && positive(a) === positive(b)) return 'Opposite wording.';

  // Restrict numeric conflicts to explicit fixed prices or durations.
  const fixed = /^(.+ (?:costs?|takes?) )([$£€₹]?)(\d+(?:\.\d+)?)( (?:business )?(?:days?|hours?|weeks?)| (?:usd|eur|inr)|)$/;
  const x = a.match(fixed), y = b.match(fixed);
  if (x && y && x[1] === y[1] && x[2] === y[2] && x[4] === y[4]
      && Number(x[3]) !== Number(y[3])) return 'Different fixed amount or duration.';
}

function check(reference, answer) {
  const facts = claims(reference).map(text => ({ text, key: normalize(text) }));
  return claims(answer).map(claim => {
    const key = normalize(claim);
    const match = facts.find(f => f.key === key);
    const opposite = facts.find(f => conflict(key, f.key));
    if (match && opposite) {
      return { claim, verdict: 'unsupported', evidence: [match.text, opposite.text],
        reason: 'Policy contains conflicting statements. Review manually.' };
    }
    if (match) return { claim, verdict: 'supported', evidence: [match.text],
      reason: 'Matches the policy after normalization.' };
    if (opposite) return { claim, verdict: 'contradicted', evidence: [opposite.text],
      reason: conflict(key, opposite.key) };
    return { claim, verdict: 'unsupported', evidence: [],
      reason: 'No matching policy statement found.' };
  });
}

if (typeof module !== "undefined") module.exports = { check };
