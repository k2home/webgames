import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

function ruleFor(selector, source = css) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = source.match(new RegExp(`\\${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `Missing CSS rule: ${selector}`);
  return match[1];
}

test('Tabu card has a fixed, content-independent height', () => {
  const rule = ruleFor('.word-card');
  assert.match(rule, /height:\s*500px/);
  assert.match(rule, /min-height:\s*500px/);
  assert.match(rule, /max-height:\s*500px/);
  assert.match(rule, /grid-template-rows:\s*auto minmax\(0, 1fr\) auto/);
});

test('long search terms wrap inside the card instead of resizing it', () => {
  const rule = ruleFor('.word-content h2');
  assert.match(rule, /overflow-wrap:\s*anywhere/);
  assert.match(rule, /hyphens:\s*auto/);
});

test('forbidden words are larger than before but remain smaller than the main term', () => {
  const term = ruleFor('.word-content h2');
  const forbidden = ruleFor('.forbidden span');
  const termSize = Number(term.match(/font-size:\s*clamp\(30px,\s*4vw,\s*(\d+)px\)/)?.[1]);
  const forbiddenSize = Number(forbidden.match(/font-size:\s*(\d+)px/)?.[1]);
  assert.ok(termSize > forbiddenSize, 'main term must remain visually dominant');
  assert.ok(forbiddenSize >= 14, 'forbidden words should be comfortably readable');
});

test('tablet and phone breakpoints explicitly adapt the fixed card geometry', () => {
  assert.match(css, /@media\s*\(max-width:\s*800px\)[\s\S]*?\.word-card\s*\{[^}]*height:\s*480px/);
  assert.match(css, /@media\s*\(max-width:\s*600px\)[\s\S]*?\.word-card\s*\{[^}]*height:\s*450px/);
  assert.match(css, /@media\s*\(max-width:\s*360px\)/);
});

test('forbidden words can wrap and the card handles overflow without changing its size', () => {
  const card = ruleFor('.word-card');
  const forbidden = ruleFor('.forbidden');
  assert.match(card, /overflow:\s*hidden/);
  assert.match(forbidden, /overflow:\s*auto/);
  assert.match(ruleFor('.forbidden span'), /overflow-wrap:\s*anywhere/);
});
