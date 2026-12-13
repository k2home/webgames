import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { readFile } from 'node:fs/promises';

const bank = await readFile(new URL('../src/games/millionaire/questions.ts', import.meta.url), 'utf8');
const game = await readFile(new URL('../src/games/millionaire/KaemmereiMillionaer.tsx', import.meta.url), 'utf8');

const questions = [...bank.matchAll(/\{category:'([^']+)',difficultyLevel:(\d+),questionNumber:(\d+),text:'([^']*)',options:\[([^\]]*)\],correct:(\d+),explanation:'([^']*)',hint:'([^']*)'\}/g)].map(match => ({
  category: match[1],
  difficulty: Number(match[2]),
  number: Number(match[3]),
  text: match[4],
  options: [...match[5].matchAll(/'([^']*)'/g)].map(option => option[1]),
  correct: Number(match[6]),
  explanation: match[7],
  hint: match[8]
}));

test('Millionaire question bank contains 300 complete questions', () => {
  assert.equal(questions.length, 300);
  assert.equal(new Set(questions.map(question => question.number)).size, 300);
  for (const question of questions) {
    assert.ok(question.text.trim(), `Frage ${question.number} needs text`);
    assert.equal(question.options.length, 4, `Frage ${question.number} needs four options`);
    assert.equal(new Set(question.options.map(option => option.trim().toLocaleLowerCase('de-DE'))).size, 4, `Frage ${question.number} has duplicate options`);
    assert.ok(question.correct >= 0 && question.correct < 4, `Frage ${question.number} has invalid answer index`);
    assert.ok(question.explanation.trim(), `Frage ${question.number} needs an explanation`);
    assert.ok(question.hint.trim(), `Frage ${question.number} needs an expert hint`);
  }
});

test('question bank is evenly distributed across five difficulty levels', () => {
  for (let level = 1; level <= 5; level++) {
    assert.equal(questions.filter(question => question.difficulty === level ).length, 60, `Difficulty ${level} must contain sixty questions`);
  }
});

test('question bank is evenly distributed across all five categories', () => {
  for (const category of ['Allgemeinwissen', 'Hagen', 'Haushaltsführung', 'Verwaltungsalltag', 'Humor']) {
    assert.equal(questions.filter(question => question.category === category ).length, 60, `${category} must contain sixty questions`);
  }
});

test('each difficulty level contains questions from every category', () => {
  for (let level = 1; level <= 5; level++) {
    for (const category of ['Allgemeinwissen', 'Hagen', 'Haushaltsführung', 'Verwaltungsalltag', 'Humor']) {
      assert.equal(questions.filter(question => question.difficulty === level && question.category === category ).length, 12, `Level ${level} / ${category} must contain twelve questions`);
    }
  }
});

async function loadBankModule() {
  const compiled = ts.transpileModule(bank, {
    compilerOptions: {
      module: ts.ModuleKind.ES2022,
      target: ts.ScriptTarget.ES2022
    }
  }).outputText;
  const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`;
  return import(moduleUrl);
}

test('question bank passes the built-in validation without errors', async () => {
  const { validateQuestionBank } = await loadBankModule();
  const errors = validateQuestionBank();
  assert.deepEqual(errors, [], `Question bank has validation errors: ${errors.join('; ')}`);
});

test('round generator keeps difficulty aligned with question progress', async () => {
  const { getRandomQuestions } = await loadBankModule();
  for (let sample = 0; sample < 20; sample++) {
    const round = getRandomQuestions();
    assert.equal(round.length, 15);
    for (let index = 0; index < round.length; index++) {
      assert.equal(round[index].difficultyLevel, Math.floor(index / 3) + 1, `Question ${index + 1} has the wrong difficulty`);
    }
  }
});

test('generated rounds increase difficulty in three-question blocks', async () => {
  const { getRandomQuestions, getQuestionBank } = await loadBankModule();
  const originalQuestions = new Map(getQuestionBank().map(question => [question.questionNumber, question]));

  for (let sample = 0; sample < 30; sample++) {
    const round = getRandomQuestions();
    assert.equal(round.length, 15);

    round.forEach((question, index) => {
      assert.equal(question.difficultyLevel, Math.floor(index / 3) + 1, `Question ${index + 1} has the wrong difficulty`);
      const original = originalQuestions.get(question.questionNumber);
      assert.ok(original, `Question ${question.questionNumber} must exist in the bank`);
      assert.equal(question.options[question.correct], original.options[original.correct], 'The correct answer must remain correct after shuffling');
    });

    for (let start = 0; start < 15; start += 3) {
      assert.equal(new Set(round.slice(start, start + 3).map(question => question.category)).size, 3, 'Each difficulty block must use three different categories');
    }
  }
});

test('all answer options stay concise enough for the game interface', () => {
  for (const question of questions) {
    for (const option of question.options) {
      assert.ok(option.length <= 80, `Question ${question.number} has an overly long option: ${option}`);
    }
  }
});

test('answer options are shuffled together with their correct-answer index', async () => {
  const { getRandomQuestions, getQuestionBank } = await loadBankModule();
  const originalQuestions = new Map(getQuestionBank().map(question => [question.questionNumber, question]));
  let reshuffled = 0;
  for (let sample = 0; sample < 40; sample++) {
    const round = getRandomQuestions();
    for (const question of round) {
      const original = originalQuestions.get(question.questionNumber);
      assert.equal(question.options.length, 4);
      // Die Optionen müssen eine Permutation der originals sein, die richtige
      // Antwort bleibt inhaltlich korrekt an ihrer neuen Position.
      assert.deepEqual([...question.options].sort(), [...original.options].sort(), `Question ${question.questionNumber} options must be a permutation`);
      assert.equal(question.options[question.correct], original.options[original.correct], 'The correct answer must remain correct after shuffling');
      if (question.options.indexOf(original.options[original.correct]) !== original.correct) reshuffled++;
    }
  }
  assert.ok(reshuffled > 0, 'At least one generated round must actually reshuffle answer positions');
});

test('recently seen questions are avoided when the bank allows it', async () => {
  const { getRandomQuestions, getQuestionBank } = await loadBankModule();
  const bankIds = getQuestionBank().map(question => question.questionNumber);
  // Alle Fragen einer Stufe als „gesehen“ markieren: Die Runde muss trotzdem
  // vollständig sein, da der Fallback auf den jeweiligen Pool greift.
  const seenIds = bankIds.slice(0, 150);
  for (let sample = 0; sample < 10; sample++) {
    const round = getRandomQuestions(15, seenIds);
    assert.equal(round.length, 15);
    const freshCount = round.filter(question => !seenIds.includes(question.questionNumber)).length;
    assert.ok(freshCount >= 10, 'Most questions should be fresh when unseen questions remain');
  }
});

test('Millionaire includes three one-time lifelines and an explicit simulated audience poll', () => {
  assert.match(game, /useJoker\('fifty'\)/);
  assert.match(game, /useJoker\('audience'\)/);
  assert.match(game, /useJoker\('expert'\)/);
  assert.match(game, /Publikumsabstimmung \(simuliert\)/);
  assert.match(game, /usedJokers\.includes/);
});

test('Millionaire preserves the 15-question single-player game and the two safety levels', () => {
  assert.match(game, /15 Fragen/);
  assert.match(game, /500 € nach Frage 5/);
  assert.match(game, /16\.000 € nach Frage 10/);
  assert.doesNotMatch(game, /Teammodus|Mehrspieler|Teams einrichten/);
});

test('Millionaire reveals explanations and ends the game after a wrong answer or cash-out', () => {
  assert.match(game, /question\.explanation/);
  assert.match(game, /const cashOut = \(\) =>/);
  assert.match(game, /setFinished\(true\)/);
  assert.match(game, /Noch einmal spielen/);
});
