import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

function rulesFor(selector) {
  const escaped = selector.replace(/\./g, '\\.');
  const pattern = new RegExp(escaped + '\s*\\{([^}]*)\\}', 'g');
  return [...css.matchAll(pattern)].map(match => match[1]);
}

test('Tabu card has a fixed, content-independent height', () => {
  const rule = rulesFor('.word-card').find(rule => rule.includes('height: 500px'));
  assert.ok(rule, 'desktop card must have a fixed 500px height');
  assert.match(rule, /min-height:\s*500px/);
  assert.match(rule, /max-height:\s*500px/);
  assert.match(rule, /grid-template-rows:\s*auto minmax\(0, 1fr\) auto/);
  assert.match(rule, /overflow:\s*hidden/);
});

test('long search terms wrap inside the card instead of resizing it', () => {
  assert.ok(rulesFor('.word-content h2').some(rule =>
    /overflow-wrap:\s*anywhere/.test(rule) && /hyphens:\s*auto/.test(rule)
  ));
});

test('forbidden words are larger than before but remain smaller than the main term', () => {
  assert.ok(rulesFor('.word-content h2').some(rule => /font-size:\s*clamp\(30px,\s*4vw,\s*48px\)/.test(rule)));
  assert.ok(rulesFor('.forbidden span').some(rule => /font-size:\s*15px/.test(rule)));
  assert.ok(rulesFor('.forbidden span').some(rule => /font-size:\s*13px/.test(rule)));\n  assert.ok(rulesFor('.word-content h2').some(rule => /clamp\\(36px,\s*5vw,\s*58px\\)/.test(rule)));\n  assert.ok(rulesFor('.forbidden span').some(rule => /font-size:\s*17px/.test(rule)));
});

test('tablet and phone breakpoints explicitly adapt the fixed card geometry', () => {
  assert.match(css, /@media\s*\(max-width:\s*800px\)[\s\S]*?\.word-card\s*\{[^}]*height:\s*480px/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.word-card\s*\{[^}]*height:\s*450px/);
  assert.match(css, /@media\s*\(max-width:\s*360px\)/);
});

test('forbidden words can wrap and the card handles overflow without changing its size', () => {
  assert.ok(rulesFor('.forbidden').some(rule => /overflow:\s*auto/.test(rule)));
  assert.ok(rulesFor('.forbidden span').some(rule => /overflow-wrap:\s*anywhere/.test(rule)));
});


test('six forbidden words use an even, borderless 3x2 desktop grid and 2x3 phone grid', () => {
  assert.ok(rulesFor('.forbidden div').some(rule =>
    /display:\s*grid/.test(rule) &&
    /grid-template-columns:\s*repeat\\(3,\s*minmax\\(0, 1fr\\)\\)/.test(rule) &&
    /grid-template-rows:\s*repeat\\(2,\s*minmax\\(0, 1fr\\)\\)/.test(rule)
  ));
  assert.match(css, /@media\s*\\(max-width:\s*600px\\)[\s\\S]*?\.forbidden div\s*\\{[^}]*grid-template-columns:\s*repeat\\(2,\s*minmax\\(0, 1fr\\)\\)/);
  assert.match(css, /@media\s*\\(max-width:\s*600px\\)[\s\\S]*?\.forbidden div\s*\\{[^}]*grid-template-rows:\s*repeat\\(3,\s*minmax\\(0, 1fr\\)\\)/);
});
