'use strict';
const el = id => document.getElementById(id);
const form = document.querySelector('form');
const policy = el('policy'), answer = el('answer'), picker = el('example');
const list = el('list'), summary = el('summary');
const labels = {supported: 'Supported', unsupported: 'Unsupported', contradicted: 'Contradicted'};

// Treat pasted text as plain text, including any HTML it contains.
function add(parent, tag, text, cls = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  parent.append(node);
  return node;
}

function clearReview(message) {
  summary.replaceChildren();
  list.replaceChildren();
  el('count').textContent = '';
  if (message) add(list, 'p', message, 'empty');
}

function review() {
  clearReview();
  if (!claims(policy.value).length || !claims(answer.value).length) {
    clearReview('Enter both a policy and an answer to check.');
    return;
  }
  const rows = check(policy.value, answer.value);
  el('count').textContent = rows.length + (rows.length === 1 ? ' claim' : ' claims');
  for (const [key, label] of Object.entries(labels)) {
    const stat = add(summary, 'div', '', key);
    add(stat, 'strong', rows.filter(r => r.verdict === key).length);
    add(stat, 'span', label);
  }
  for (const row of rows) {
    const article = add(list, 'article', '');
    add(article, 'span', labels[row.verdict], 'badge ' + row.verdict);
    add(article, 'h3', row.claim);
    add(article, 'p', row.reason);
    for (const quote of row.evidence) add(article, 'blockquote', quote);
  }
}

form.onsubmit = event => {
  event.preventDefault();
  review();
  if (matchMedia('(max-width: 800px)').matches) el('results').scrollIntoView();
};
form.oninput = () => {
  picker.value = '';
  clearReview('Select Check answer to review the updated text.');
};
form.onreset = () => {
  picker.value = '';
  clearReview('Enter a policy and an answer or load an example.');
  policy.focus();
};

examples.cases.forEach(({name}, i) => picker.add(new Option(name, i)));
picker.onchange = () => {
  if (!picker.value) return form.reset();
  policy.value = examples.reference;
  answer.value = examples.cases[picker.value].answer;
  review();
};
picker.value = String(examples.cases.findIndex(c => c.name === 'Mixed'));
picker.onchange();
const help = document.querySelector('dialog');
el('help').onclick = () => help.showModal();
el('close').onclick = () => help.close();
