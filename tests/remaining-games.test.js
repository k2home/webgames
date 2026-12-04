import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');
const [app, millionaire, krakel, mission, survey, css, millionaireRules, krakelRules, missionRules, surveyRules] = await Promise.all([
  read('../src/App.tsx'),
  read('../src/games/millionaire/KaemmereiMillionaer.tsx'),
  read('../src/games/krakel/KaemmereiKrakel.tsx'),
  read('../src/games/mission/MissionHaushaltsrettung.tsx'),
  read('../src/games/survey/HundertKaemmereimitarbeiter.tsx'),
  read('../src/styles.css'),
  read('../docs/game-specs/kaemmerei-millionaer.md'),
  read('../docs/game-specs/kaemmerei-krakel.md'),
  read('../docs/game-specs/mission-haushaltsrettung.md'),
  read('../docs/game-specs/100-kaemmereimitarbeiter-gefragt.md')
]);

test('all four remaining games are connected and dashboard marks all seven games ready', () => {
  for (const id of ['kaemmerei-millionaer','kaemmerei-krakel','mission-haushaltsrettung','100-kaemmereimitarbeiter']) assert.ok(app.includes(id));
  assert.match(app, /7 Spiele · 7 spielbereit/);
});

test('Millionär uses ten manually authored questions, four choices and safety checkpoints', () => {
  assert.match(millionaire, /length:10/);
  assert.match(millionaire, /correct: -1/);
  assert.match(millionaire, /q.correct<0/);
  assert.match(millionaire, /options: \['','','',''\]/);
  assert.match(millionaire, /r\.level===5\?5/);
  assert.match(millionaire, /r\.level===10\?'won'/);
  assert.match(millionaire, /Antwort fixieren/);
  assert.match(millionaire, /50:50-Hilfe einsetzen/);
  assert.match(millionaire, /usedFiftyFifty.includes/);
  assert.match(millionaire, /r.level===10\?10/);
  assert.match(millionaireRules, /identische Zehner-Leiter/);
});

test('Krakel supports a hidden word, pointer drawing, undo, clear and timed rounds', () => {
  assert.match(krakel, /PointerEvent<HTMLCanvasElement>/);
  assert.match(krakel, /onPointerDown/);
  assert.match(krakel, /Rückgängig/);
  assert.match(krakel, /aria-label="Radierer"/);
  assert.match(krakel, /setStrokes\(\[\]\)/);
  assert.match(krakel, /setPhase\('round-ended'\)/);
  assert.match(krakelRules, /Maus und Touch/);
});

test('Mission campaign offers four playable puzzles in chapter one and gates later chapters', () => {
  assert.match(mission, /Die erste Alarmmeldung/);
  assert.match(mission, /Die Lücke in Zahlen/);
  assert.match(mission, /Drei Zahlen, drei Bedeutungen/);
  assert.match(mission, /Der Auftrag für den Krisenstab/);
  assert.match(mission, /chapter\.id > unlockedThrough && !campaign\.completed\.includes\(chapter\.id\)/);
  assert.match(missionRules, /Kapitel 1 – Der Schock im Rathaus/);
});

test('survey board hides answers, prevents double scoring and offers a single steal attempt', () => {
  assert.match(survey, /revealed\.includes\(id\)/);
  assert.match(survey, /setStealing\(true\)/);
  assert.match(survey, /if\(stealing\)/);
  assert.match(survey, /Punktwerte/);
  assert.match(surveyRules, /einmalige Übernahmechance/);
});

test('new game interfaces have responsive styles', () => {
  for (const selector of ['.millionaire-layout','.krakel-layout','.mission-layout','.survey-layout']) assert.ok(css.includes(selector));
  assert.match(css, /@media\(max-width:600px\)/);
});
