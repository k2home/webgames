import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/games/krakel/KaemmereiKrakel.tsx', import.meta.url), 'utf8');

test('Krakel validates the next word before rotating the drawing team', () => {
  const next = source.slice(source.indexOf(' const next=()=>'), source.indexOf(' const fmt='));
  assert.ok(next.indexOf("if(!draftWord.trim())") < next.indexOf('setActiveTeam(nextTeam)'));
  assert.match(next, /Bitte den nächsten Begriff eingeben/);
});

test('Krakel stops drawing input after a round ends or the timer expires', () => {
  assert.match(source, /phase!=='drawing'\|\|!running\|\|!activeStroke\.current/);
  assert.match(source, /activeStroke\.current=null;setRounds\(old=>\[\.\.\.old,\{teamId:teams\[activeTeam\]\.id,drawer,word,guessed:false,points:0\}\]\);setPhase\('round-ended'\)/);
});

test('Krakel records a round only once when the moderator ends it', () => {
  assert.match(source, /const finish=\(guessed:boolean\)=>\{if\(phase!=='drawing'\)return/);
});
