import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/games/mission/MissionHaushaltsrettung.tsx', import.meta.url), 'utf8');
const spec = await readFile(new URL('../docs/game-specs/mission-haushaltsrettung.md', import.meta.url), 'utf8');
const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');

test('Chapter one contains four distinct, authored puzzle stages and a coherent calculation', () => {
  assert.match(source, /außergewöhnliche Nachzahlung von 2\.200\.000 € aus dem Jahr 2021/);
  assert.match(source, /Der Einmaleffekt aus dem Jahr 2021 darf nicht/);
  assert.equal((source.match(/id: '(notice|gap|separation|briefing)'/g) || []).length, 4);
  assert.match(source, /48\.600\.000/);
  assert.match(source, /52\.100\.000/);
  assert.match(source, /answer:\s*['"]3500000['"]/);
  assert.match(source, /Stimme die Kontensummen und die dokumentierte Produktzuordnung mit dem Vorbericht ab/);
  assert.match(spec, /3\.500\.000 € Fehlbetrag/);
});

test('Case-document renderer displays complete tabular attachments', () => {
  assert.match(source, /id: 'table', title: puzzle\.evidenceTable\.title, kind: 'Tabellarische Anlage', presentationType: 'table'/);
  assert.match(source, /openDocument\.presentationType === 'table' && <div className="campaign-paper-table-wrap"/);
  assert.match(source, /openDocument\.presentationType === 'table' && <div className="campaign-paper-content"/);
  assert.equal((source.match(/evidenceTable:\s*\{/g) || []).length, 2);
  assert.match(source, /Kontenblatt Ergebnisrechnung 2027 · Einzelpositionen/);
  assert.match(source, /\['Ordentliche Erträge', 'Gewerbesteuer \(Teilbetrag der Steuern und ähnlichen Abgaben\)', '9\.100\.000 €'\]/);
  assert.match(source, /\['Ordentliche Erträge', 'Übrige Steuern und ähnliche Abgaben', '9\.300\.000 €'\]/);
  assert.match(source, /\['Summe', 'Steuern und ähnliche Abgaben', '18\.400\.000 €'\]/);
  assert.match(source, /\['Ordentliche Aufwendungen', 'Personalaufwendungen', '23\.400\.000 €'\]/);
  assert.match(source, /\['Außerordentliche Erträge · separat', 'Einmaliger Grundstücksverkauf \(nicht in den ordentlichen Erträgen enthalten\)', '900\.000 €'\]/);
  assert.match(source, /Die Gewerbesteuer-Jahresprognose von 9\.100\.000 € ist in den 18\.400\.000 € Steuern und ähnlichen Abgaben bereits enthalten/);
});

test('Chapter three percentage answer has a matching input label', () => {
  assert.match(source, /answer: "21\.4", placeholder: 'Überschreitung in Prozent'/);
});

test('Every numeric puzzle has a selectable reply matching its correct answer', () => {
  const numericAnswers = [
    ['gap', '3500000'], ['tax-gap', '26.6'], ['tax-causes', '1100000'],
    ['build-overrun', '21.4'], ['build-causes', '1200000'],
    ['grant-amount', '1050000'], ['grant-own-share', '6050000'],
    ['duties-savings', '200000'],
    ['audit-total', '52800000'], ['audit-error', '600000'],
    ['politics-total', '260000'], ['plan-total', '460000'],
    ['plan-residual', '3740000'], ['archive-cost', '2100000']
  ];
  for (const [id, answer] of numericAnswers) {
    const quotedKey = source.indexOf(`'${id}': [`);
    const plainKey = source.indexOf(`  ${id}: [`);
    const start = quotedKey >= 0 ? quotedKey : plainKey;
    assert.notEqual(start, -1, `Missing numeric reply mapping for ${id}`);
    const end = source.indexOf('\\n  ', start + 1);
    const options = source.slice(start, end >= 0 ? end : source.length);
    assert.ok(options.includes(`value:'${answer}'`), `Missing selectable correct answer for ${id}`);
  }
});

test('Puzzle answers are verified before advancing and explanations are shown', () => {
  assert.match(source, /currentProgress\.verified\.includes\(puzzle\.id\)/);
  assert.match(source, /const advancePuzzle =/);
  assert.match(source, /progress\.solved\.includes\(puzzle\.id\)/);
  assert.match(source, /puzzle\.explanation/);
});

test('Hints are sequential, limited to three and persisted per puzzle', () => {
  assert.match(source, /count >= 3/);
  assert.match(source, /progress\.hints\[puzzle\.id\]/);
  assert.match(source, /puzzle\.hints\.map\(\(hint, index\)/);
  assert.match(source, /index < \(currentProgress\.hints\[puzzle\.id\] \|\| 0\)/);
});

test('Chapter one progress and correct verification survive browser reloads', () => {
  assert.match(source, /localStorage\.setItem\(STORAGE_KEY/);
  assert.match(source, /localStorage\.getItem\(STORAGE_KEY/);
  assert.match(source, /chapterProgress: \{ \.\.\.current\.chapterProgress/);
  assert.match(source, /verified: correct \? \[\.\.\.currentProgress\.verified, puzzle\.id\] : currentProgress\.verified/);
  assert.match(source, /responses: \{ \.\.\.\(currentProgress\.responses \|\| \{\}\), \[puzzle\.id\]: answer \}/);
});

test('Chapter one explains the difference between result, investment finance and liquidity', () => {
  assert.match(source, /Die drei Werte beschreiben unterschiedliche Größen: ordentliches Ergebnis, investitionsbezogene Finanzierung und Liquiditätsbestand zum Stichtag/);
  assert.match(source, /Ein Kredit ist kein Ertrag/);
  assert.match(spec, /kein Rechtsrat oder Ersatz für die konkrete Haushaltsplanung/);
});

test('Campaign chapter gameplay has responsive, distinguishable answer and hint styles', () => {
  for (const selector of ['.campaign-answer-options','.campaign-feedback','.campaign-hint-list','.campaign-puzzle-progress']) assert.ok(styles.includes(selector));
});

test('Chapter two adds four authored puzzles about the Gewerbesteuer forecast', () => {
  assert.match(source, /Die Zahl im Vorbericht/);
  assert.match(source, /Die Abweichung sauber überleiten/);
  assert.match(source, /Einmaleffekt oder strukturelle Lücke/);
  assert.match(source, /Die Prognose belastbar machen/);
  assert.match(source, /12\.400\.000/);
  assert.match(source, /9\.100\.000/);
  assert.match(source, /answer:\s*['"]26\.6['"]/);
  assert.match(source, /answer:\s*['"]1100000['"]/);
  assert.match(source, /Basisszenario/);
  assert.match(spec, /Kapitel 2 – Die verschwundene Gewerbesteuer/);
});

test('Campaign puzzle state, hints and completion are keyed by the active chapter', () => {
  assert.match(source, /const progressKey = selectedChapter \|\| 1/);
  assert.match(source, /current\.chapterProgress\[selectedChapter\]/);
  assert.match(source, /chapterProgress: \{ \.\.\.current\.chapterProgress, \[selectedChapter\]/);
  assert.match(source, /completed: \[\.\.\.new Set\(\[\.\.\.current\.completed, selected\.id\]\)\]/);
  assert.match(source, /chapterSummaries\[selected\.id\]/);
});

test('Chapter three adds four puzzles with consistent construction budget arithmetic', () => {
  assert.match(source, /Was kostet das Projekt wirklich/);
  assert.match(source, /Die Überschreitung beziffern/);
  assert.match(source, /Woher kommen die Mehrkosten/);
  assert.match(source, /Der nächste Beschluss/);
  assert.match(source, /answer:\s*['"]21\.4['"]/);
  assert.match(source, /answer:\s*['"]1200000['"]/);
  assert.match(source, /10\.200\.000/);
  assert.match(spec, /Kapitel 3 – Die Baustelle ohne Ende/);
});

test('Campaign content registry unlocks the third chapter and has its own debrief', () => {
  assert.match(source, /3: chapterThreePuzzles/);
  assert.match(source, /3: 'Das Stadtteilzentrum wird voraussichtlich 10,2 Mio\. € kosten/);
  assert.match(source, /current\.chapterProgress\[selectedChapter\]/);
});

test('Chapter four adds four grant puzzles with consistent funding calculations', () => {
  assert.match(source, /Was ist überhaupt förderfähig/);
  assert.match(source, /Den möglichen Zuschuss berechnen/);
  assert.match(source, /Was bleibt bei der Stadt/);
  assert.match(source, /Der riskante nächste Schritt/);
  assert.match(source, /answer:\s*['"]1050000['"]/);
  assert.match(source, /answer:\s*['"]6050000['"]/);
  assert.match(source, /gesamten förderfähigen Kosten von 3\.400\.000 €[\s\S]*?keine förderfähigen Kosten enthalten/);
  assert.match(spec, /Kapitel 4 – Die Akte Fördermittel/);
  assert.match(spec, /Förderquote von 35 %/);
});

test('Campaign content registry includes chapter four and its funding debrief', () => {
  assert.match(source, /4: chapterFourPuzzles/);
  assert.match(source, /4: 'Nach dem Programmentwurf könnten höchstens 1,05 Mio/);
  assert.match(source, /current\.chapterProgress\[selectedChapter\]/);
});

test('Chapter five covers duty classification, binding commitments and recurring savings', () => {
  assert.match(source, /Was ist wirklich disponibel/);
  assert.match(source, /Die realistische Einsparung/);
  assert.match(source, /Einmalig oder dauerhaft/);
  assert.match(source, /Kein Kahlschlag per Rundschreiben/);
  assert.match(source, /answer:\s*['"]200000['"]/);
  assert.match(spec, /Kapitel 5 – Der Preis der Pflichtaufgaben/);
});

test('Chapter five ties legal classifications to documented case-file review', () => {
  assert.match(source, /Rechtsstelle hat Anspruchsgrundlage und Voraussetzungen in der Einzelfallakte geprüft/);
  assert.match(spec, /nicht verallgemeinerbar/);
  assert.match(source, /5: chapterFivePuzzles/);
});

test('Chapter five binding register contains the amounts behind the available-budget calculation', () => {
  assert.match(source, /Planansatz 260\.000 €[\s\S]*?Bereits gebunden sind 80\.000 €[\s\S]*?Rechnerisch noch nicht gebunden: 180\.000 €/);
  assert.match(source, /Planansatz 420\.000 €[\s\S]*?Bereits gebunden sind 120\.000 €[\s\S]*?Rechnerisch noch nicht gebunden: 300\.000 €/);
  assert.match(source, /Planansätze 680\.000 €; bekannte Bindungen 200\.000 €; rechnerisch nicht gebundener Anteil 480\.000 €/);
  assert.match(source, /keine Freigabe zur Kürzung[\s\S]*?Ratsbeschlüsse/);
});

test('Chapter six catches a duplicated commitment and recalculates the forecast', () => {
  assert.match(source, /Die verdächtige Zusatzzeile/);
  assert.match(source, /Die korrigierte Summe/);
  assert.match(source, /Wie stark war der Fehler/);
  assert.match(source, /Was muss jetzt passieren/);
  assert.match(source, /answer:\s*['"]52800000['"]/);
  assert.match(source, /answer:\s*['"]600000['"]/);
  assert.match(spec, /Kapitel 6 – Die falsche Rechnung/);
});

test('Chapter six source exhibits substantiate the duplicate-order correction and the revised forecast', () => {
  assert.match(source, /ursprüngliche[nr]? Gesamtaufwandsplan 2027 von 52\.100\.000 €[\s\S]*?Summe 400\.000 €[\s\S]*?bereits Bestandteil der 52\.100\.000 €/);
  assert.match(source, /Personalamt: \+450\.000 €[\s\S]*?Gebäudemanagement: \+300\.000 €[\s\S]*?Fachbereich Soziales: \+150\.000 €[\s\S]*?Personalamt: −120\.000 €[\s\S]*?Gebäudemanagement: −80\.000 €/);
  assert.match(source, /Nettoveränderung: \+700\.000 €[\s\S]*?52\.800\.000 €/);
  assert.match(source, /Version 1\.3 wies 53\.400\.000 € aus[\s\S]*?600\.000 €[\s\S]*?Folgeverwendung/);
});

test('Chapter six explicitly distinguishes correction of an error from a saving', () => {
  assert.match(source, /Ein Rechenfehler ist keine Einsparung/);
  assert.match(spec, /Doppelzählung/);
  assert.match(source, /6: chapterSixPuzzles/);
});

test('Chapter seven models recurring savings, acceptance and transparent decisions', () => {
  assert.match(source, /Was trägt dauerhaft/);
  assert.match(source, /Das tragfähige Maßnahmenpaket/);
  assert.match(source, /Die Wirkung beziffern/);
  assert.match(source, /Mehr als eine Zahl/);
  assert.match(source, /answer:\s*['"]260000['"]/);
  assert.match(source, /gewichteten Bewertungsindikator von mindestens 7,5/);
  assert.match(spec, /Kapitel 7 – Der politische Preis/);
});

test('Chapter seven supporting analysis quantifies both selected measures and preserves open net-cost checks', () => {
  assert.match(source, /Maßnahme A[\s\S]*?120\.000 € weniger externe Prozessleistungen, 90\.000 € vermiedene Eilbeschaffungen und 70\.000 € geringere manuelle Bearbeitungskosten/);
  assert.match(source, /Maßnahme C[\s\S]*?Absenkung des jährlichen Ansatzes um 220\.000 €/);
  assert.match(source, /Beschlussentwurf ist noch kein Ratsbeschluss/);
  assert.match(source, /laufende Lizenz-, Wartungs-, Support- und Personalaufwände sind noch nicht vollständig gegengerechnet/);
});

test('Chapter seven qualitative scores have an explicit weighted methodology', () => {
  assert.match(source, /Leistungszugang \(40 %\), soziale Betroffenheit \(35 %\) und Umsetzbarkeit \(25 %\)/);
  assert.match(source, /Teilwerte A: 8\/7\/9, B: 3\/2\/8, C: 7\/6\/8, D: 9\/9\/8/);
  assert.match(source, /gewichtete Wert wird auf eine ganze Zahl gerundet/);
  assert.match(source, /ausgewiesenen gerundeten Gesamtwerte verwendet/);
  assert.match(source, /gewichteten Bewertungsindikator von mindestens 7,5/);
});

test('Chapter seven documents the internal scoring method and distinguishes it from a public survey', () => {
  assert.match(source, /interne qualitative Bewertungsindikatoren/);
  assert.match(source, /keine Ergebnisse einer Bürgerbefragung/);
  assert.match(spec, /keine empirischen Daten/);
  assert.match(source, /7: chapterSevenPuzzles/);
});

test('Chapter eight reconciliation exhibit carries forward the underlying measure values', () => {
  assert.match(source, /680\.000 € Planansatz, 200\.000 € bekannte Bindungen und 480\.000 € rechnerisch nicht gebundener Jahresansatz/);
  assert.match(source, /Kostenstelle 111\.05[\s\S]*?280\.000 € Brutto-Volljahrespotenzial[\s\S]*?Produkt 571\.20[\s\S]*?220\.000 € Brutto-Volljahrespotenzial/);
  assert.match(source, /Für 2027 ergeben sich bei den vorgesehenen Startterminen und 60\.000 € einmaligen Einführungskosten rechnerisch 260\.000 €/);
  assert.match(source, /keine realisierten Netto-Ist-Einsparungen/);
});

test('Chapter eight integrates earlier measures and preserves the remaining deficit', () => {
  assert.match(source, /Kostenstelle 111\.05/);
  assert.match(source, /Produkt 571\.20/);
  assert.match(source, /Produkte 281\.10 und 362\.40 aus Kapitel 5 sind von Kostenstelle 111\.05 und Produkt 571\.20 aus Kapitel 7 getrennt/);
  assert.match(source, /Was gehört in den Rettungsplan/);
  assert.match(source, /Die jährliche Wirkung/);
  assert.match(source, /Die Lücke bleibt sichtbar/);
  assert.match(source, /Ein ehrlicher Rettungsplan/);
  assert.match(source, /answer:\s*['"]460000['"]/);
  assert.match(source, /answer:\s*['"]3740000['"]/);
  assert.match(spec, /Kapitel 8 – Der Rettungsplan/);
});

test('Chapter eight does not confuse grants and forecast variances with recurring savings', () => {
  assert.match(source, /der Zuschuss betrifft die Investitionsfinanzierung und die Bauprojektmehrkosten erhöhen Projektkosten/);
  assert.ok(source.includes('Der ursprüngliche Fehlbetrag betrug 3,5 Mio. €. Die korrigierte Aufwandsprognose erhöht ihn bei unveränderten Erträgen um 0,7 Mio. € auf 4,2 Mio. € vor Maßnahmen;'));
  assert.match(source, /8: chapterEightPuzzles/);
});

test('Chapter nine labels the three-year follow-up-cost total as a 2026-based model calculation', () => {
  assert.match(source, /Kostenhochrechnungen 2026 für das erweiterte Angebot[\s\S]*?nicht eine historische Ist-Ausgabe der Jahre 2021 bis 2023/);
  assert.match(spec, /keine historische Ist-Kostensumme 2021–2023/);
});

test('Chapter nine provides a separate current source for the three-year cost model', () => {
  assert.match(source, /Kostenhochrechnung 2026 · erweitertes Stadtteilangebot[\s\S]*?350\.000 € jährlich[\s\S]*?250\.000 € jährlich[\s\S]*?100\.000 € jährlich[\s\S]*?700\.000 € pro Jahr[\s\S]*?2\.100\.000 €/);
  assert.match(source, /keine historische Ist-Abrechnung der Jahre 2021 bis 2023/);
});

test('Chapter nine reconstructs the one-off revenue and recurring expenditure mismatch', () => {
  assert.match(source, /Die Chronologie der Krise/);
  assert.match(source, /Der Denkfehler im Haushalt/);
  assert.match(source, /Die Folgekosten beziffern/);
  assert.match(source, /Die Lehre für die Zukunft/);
  assert.match(source, /answer:\s*['"]2100000['"]/);
  assert.match(source, /2\.200\.000 €/);
  assert.match(spec, /Kapitel 9 – Die Spur im Archiv/);
});

test('Chapter nine explains why one-off income cannot support permanent annual commitments', () => {
  assert.match(source, /2021 wurde eine einmalige Nachzahlung korrekt als Einmaleffekt gekennzeichnet/);
  assert.match(source, /9: chapterNinePuzzles/);
});

test('Chapter ten includes the final synthesis and three distinct campaign endings', () => {
  assert.match(source, /Die vollständige Lage/);
  assert.match(source, /Potenzial ist noch kein Ergebnis/);
  assert.match(source, /Der Beschlussvorschlag/);
  assert.match(source, /Die letzte Entscheidung/);
  assert.match(source, /honest-reset/);
  assert.match(source, /service-priority/);
  assert.match(source, /bridge-year/);
  assert.match(spec, /Kapitel 10 – Die letzte Sitzung/);
});

test('All final choices are accepted and the selected ending is saved and shown in the debrief', () => {
  assert.match(source, /endingOptions\?\.find/);
  assert.match(source, /endingId: endingChoice\.id/);
  assert.match(source, /chapterTenEndings\.find\(ending => ending\.id === campaign\.endingId\)/);
  assert.match(source, /campaignEnding\?\.summary/);
  assert.match(source, /10: chapterTenPuzzles/);
});

test('Chapter six identifies already-budgeted open orders with a factually correct answer option', () => {
  assert.match(source, /Offene Bestellungen von 400\.000 € sind bereits im Ausgangsplan enthalten und keine zusätzliche Veränderung/);
  assert.doesNotMatch(source, /Offene Bestellungen verursachen eine zusätzliche Belastung von 400\.000 €/);
});

test('Chapter one presents a detailed evidence dossier and higher-difficulty reasoning tasks', () => {
  assert.equal((source.match(/Außerordentliche Erträge · separat/g) || []).length, 2);
  assert.equal((source.match(/Einmaliger Grundstücksverkauf \(nicht in den ordentlichen Erträgen enthalten\)/g) || []).length, 2);
  assert.match(source, /DIGITALE FALLAKTE · STADT SCHLUCHZ/);
  assert.match(source, /Außerordentliche Erträge aus einem einmaligen Vorgang: 900\.000 €/);
  assert.match(source, /Liquiditätsengpass ist weder belegt noch ausgeschlossen/);
  assert.match(source, /rollierende Liquiditätsplanung/);
  assert.match(source, /evidence\?\: string\[\]/);
  assert.match(source, /campaign-document-register/);
  assert.match(spec, /### Anspruch und Informationsdesign/);
  assert.match(spec, /### Bildentscheidung/);
});


test('Chapters two through ten provide evidence dossiers for every authored puzzle', () => {
  for (const id of [
    'tax-forecast','tax-gap','tax-causes','tax-response',
    'build-forecast','build-overrun','build-causes','build-decision',
    'grant-eligibility','grant-amount','grant-own-share','grant-deadline',
    'duties-classify','duties-savings','duties-recurring','duties-decision',
    'audit-duplicate','audit-total','audit-error','audit-response',
    'politics-oneoff','politics-package','politics-total','politics-presentation',
    'plan-classify','plan-total','plan-residual','plan-decision',
    'archive-timeline','archive-cause','archive-cost','archive-remedy',
    'final-dossier','final-status','final-nextsteps','final-ending'
  ]) {
    const start = source.indexOf(`id: '${id}'`);
    assert.notEqual(start, -1, `missing puzzle ${id}`);
    const typeAt = source.indexOf('type:', start);
    const evidenceAt = source.indexOf('evidence:', start);
    assert.ok(evidenceAt >= start && evidenceAt < typeAt, `missing evidence dossier for ${id}`);
  }
});

test('Advanced tax chapter distinguishes one-off effects from uncertain ongoing drivers', () => {
  assert.match(source, /3\.300\.000 € Gesamtabweichung minus 2\.200\.000 € Einmaleffekt/);
  assert.match(source, /1\.100\.000/);
  assert.match(source, /Basisszenario/);
  assert.match(source, /nicht als sicherer Minderertrag angesetzt/);
});


test('Chapter one question two renders account positions in a structured three-column table', () => {
  assert.match(source, /evidenceTable: \{/);
  assert.match(source, /Kontenblatt Ergebnisrechnung 2027 · Einzelpositionen/);
  assert.match(source, /Steuern und ähnliche Abgaben/);
  assert.match(source, /Summe.*Ordentliche Erträge/);
  assert.match(source, /campaign-evidence-table/);
});

test('Case file documents open in a modal and preserve readable source formatting', () => {
  assert.ok(source.includes('campaign-document-overlay'));
  assert.ok(source.includes('role="dialog"'));
  assert.ok(source.includes('item.replace'));
  assert.ok(source.includes('function CaseDocumentBody'));
  assert.ok(source.includes('document.content.split'));
  assert.ok(source.includes("presentationType === 'archive'"));
  assert.ok(styles.includes('campaign-document-modal'));
  assert.ok(styles.includes('campaign-paper-letterhead'));
});

test('Document metadata preserves original archive dates, provenance and document-specific sign-offs', () => {
  assert.match(source, /function archiveSourceAuthor/);
  assert.match(source, /Digitale Vorgangsakte · übernommener Quellenbeleg/);
  assert.match(source, /isEmail \? department\.lead : 'Übernommener Originalbeleg'/);
  assert.match(source, /Rat der Stadt Schluchz · Beschlussauszug/);
  assert.match(source, /Stadtkasse \/ Steuerstelle · Kassenjournal/);
  assert.match(source, /vom\|Stand\|Arbeitsstand\|Datenstand\|Aktenstand/);
  assert.match(source, /Januar\|Februar\|März\|April\|Mai\|Juni\|Juli\|August\|September\|Oktober\|November\|Dezember/);
  assert.match(source, /Digital erfasst am/);
  assert.match(source, /Dokumentdatum: \{document\.sourceDate \|\| document\.date\}/);
  assert.match(source, /Datum: \{document\.sourceDate \|\| document\.date\}/);
  assert.match(source, /Blattnummer im digitalen Auszug/);
  assert.match(source, /presentationType === 'memo' && <footer/);
  assert.match(source, /presentationType === 'report' && <footer/);
  assert.match(source, /presentationType === 'meeting' && <footer/);
  assert.doesNotMatch(source, /openDocument\.kind !== 'E-Mail' && <footer/);
});

test('Original email evidence keeps its full time, subject and message body', () => {
  assert.match(source, /function emailSubjectFromEvidence/);
  assert.match(source, /function emailBodyFromEvidence/);
  assert.match(source, /const originalTime = item\.match/);
  assert.match(source, /openDocument\.presentationType === 'email' && openDocument\.time/);
  assert.match(source, /07:58 Uhr, Betreff/);
  assert.match(source, /07:58 Uhr, Betreff „Arbeitsstand Haushaltsentwurf 2027“/);
  assert.match(source, /emailSubjectFromEvidence\(item, context\.emailSubject\)/);
  assert.match(source, /emailBodyFromEvidence\(item\)/);
});

test('Chapter one baseline already includes the Chapter two Gewerbesteuer forecast', () => {
  assert.match(source, /für 2027 angesetzten Gewerbesteuerwert von 9,1 Mio/);
  assert.match(source, /als vorsichtige Planungsgrundlage auch für den Gewerbesteueransatz 2027 im Vorbericht aus Kapitel 1 übernommen/);
  assert.match(source, /Gewerbesteueransatz 2027 von 9\.100\.000 € verwendet bereits die aktualisierte Prognosebasis aus 2026/);
  assert.match(spec, /Wichtige rechnerische Abstimmung zwischen Kapitel 1 und 2/);
});

test('The quality review documents each of the 40 puzzle stages and the supporting evidence approach', () => {
  for (const chapter of [
    'Kapitel 1 – vier Einzelprüfungen','Kapitel 2 – vier Einzelprüfungen',
    'Kapitel 3 – vier Einzelprüfungen','Kapitel 4 – vier Einzelprüfungen',
    'Kapitel 5 – vier Einzelprüfungen','Kapitel 6 – vier Einzelprüfungen',
    'Kapitel 7 – vier Einzelprüfungen','Kapitel 8 – vier Einzelprüfungen',
    'Kapitel 9 – vier Einzelprüfungen','Kapitel 10 – vier Einzelprüfungen'
  ]) assert.ok(spec.includes(chapter), `missing documented review: ${chapter}`);
  assert.match(spec, /E-Mail-Auszüge erhalten eine eigene Dokumentdarstellung/);
  assert.match(spec, /Mehrspaltige Zahlen- und Kontenübersichten/);
});

test('The content audit records an individual result for each of the forty puzzle stages', () => {
  const ids = [
    'notice','gap','separation','briefing','tax-forecast','tax-gap','tax-causes','tax-response',
    'build-forecast','build-overrun','build-causes','build-decision','grant-eligibility','grant-amount','grant-own-share','grant-deadline',
    'duties-classify','duties-savings','duties-recurring','duties-decision','audit-duplicate','audit-total','audit-error','audit-response',
    'politics-oneoff','politics-package','politics-total','politics-presentation','plan-classify','plan-total','plan-residual','plan-decision',
    'archive-timeline','archive-cause','archive-cost','archive-remedy','final-dossier','final-status','final-nextsteps','final-ending'
  ];
  for (const id of ids) assert.ok(spec.includes('· ' + id + ' |'), 'missing individual content audit for ' + id);
  assert.match(spec, /Prüfliste: Einzelprüfung aller 40 Rätsel/);
});

test('Every puzzle has an individual assignment email and at least one scenario-specific supporting document', () => {
  assert.ok(source.includes("title: 'E-Mail · ' + context.emailSubject"));
  assert.ok(source.includes('context.email'));
  assert.ok(source.includes('context.request'));
  assert.ok(source.includes('context.supplementaryDocuments'));
  assert.ok(source.includes('supplementaryDocuments.forEach'));
  assert.ok(source.includes('id: item.id, title: item.title, kind: item.kind'));
  assert.doesNotMatch(source, /memo-context|agenda-context|context\.memoContent|context\.meetingNotes/);
  assert.match(source, /campaign-incoming-email/);
  assert.match(source, /ANTWORT AUF DIE E-MAIL/);
  assert.match(source, /Wähle den passenden Mittelteil deiner Antwortmail/);
  assert.match(source, /String\(chapterId\)\.padStart/);
});

test('All multiple-choice replies are complete factual statements', () => {
  const blocks = source.split(/options:\s*\[/).slice(1);
  assert.equal(blocks.length, 25);
  for (const block of blocks) {
    const end = block.indexOf('],');
    const choices = [...block.slice(0, end).matchAll(/'([^']*)'|\"([^\"]*)\"/g)].map(match => match[1] ?? match[2]);
    assert.equal(choices.length, 4);
    assert.ok(choices.every(choice => /[.!?]$/.test(choice)), 'each choice should be a complete factual statement');
  }
});

test('Municipal officials retain one stable fictional identity across all chapters', () => {
  assert.match(source, /mayor: 'Bürgermeisterin Dr\. Johanna Feld'/);
  assert.match(source, /treasurer: 'Kämmerer Martin Reuter'/);
  assert.match(source, /treasury: 'Kämmereileiterin Sabine Vogt'/);
  assert.match(source, /tax: 'Amtsleiter Daniel Krüger'/);
  assert.match(source, /building: 'Amtsleiterin Petra Seidel'/);
  assert.match(source, /departmentByChapter: Record<number/);
  assert.match(source, /Stadt Schluchz · Rathausplatz 1/);
  assert.match(source, /campaign-paper-seal/);
});


test('All 40 puzzle records have distinct assignment emails and tailored supporting documents', () => {
  const start = source.indexOf('const puzzleDocumentContext');
  const end = source.indexOf('type EvidencePresentation', start);
  const contexts = source.slice(start, end);
  const entries = [...contexts.matchAll(/^  '?[a-z][a-z0-9-]*'?:\s*[{]/gm)].length;
  assert.equal(entries, 40);
  assert.equal(new Set([...contexts.matchAll(/"emailSubject"\s*:\s*"([^"]+)"/g)].map(match => match[1])).size, 40);
  assert.equal([...contexts.matchAll(/"supplementaryDocuments"\s*:\s*\[/g)].length, 40);
  const extraIds = [...contexts.matchAll(/"id":"(extra-[^"]+)"/g)].map(match => match[1]);
  const extraTypes = [...contexts.matchAll(/"presentationType":"([^"]+)"/g)].map(match => match[1]);
  assert.ok(extraIds.length >= 40, 'each puzzle must have at least one supporting document; additional documents are welcome');
  assert.equal(new Set(extraIds).size, extraIds.length, 'supporting document IDs must remain unique');
  assert.ok(new Set(extraTypes).size >= 3);
  assert.match(contexts, /Presseanfrage zur Haushaltslage/);
  assert.match(contexts, /Bautagebuch/);
  assert.match(contexts, /Risikoregister Haushaltskonsolidierung/);
  assert.match(source, /Missing document context for puzzle/);
  assert.ok(source.includes('from: sender, to: \`\${playerName} · Sachbearbeitung Haushalt\`'));
  assert.ok(source.includes('context.emailSubject'));
  assert.ok(source.includes('context.email'));
  assert.ok(source.includes('context.request'));
  assert.ok(!source.includes('Krisenstab Haushaltsrettung'));
});

test('Every numerical mission question has four authored factual reply-mail alternatives', () => {
  for (const id of ['gap','tax-gap','tax-causes','build-overrun','build-causes','grant-amount','grant-own-share','duties-savings','audit-total','audit-error','politics-total','plan-total','plan-residual','archive-cost']) {
    const key = id.includes('-') ? "  '" + id + "': [" : '  ' + id + ': [';
    const start = source.indexOf(key, source.indexOf('const numericReplyOptions'));
    assert.notEqual(start, -1, 'missing numeric reply alternatives for ' + id);
    const end = source.indexOf('],', start);
    assert.ok(end > start, 'numeric reply alternatives must be an array for ' + id);
    const block = source.slice(start, end);
    assert.equal((block.match(/\{value:/g) || []).length, 4, 'expected four alternatives for ' + id);
    assert.match(block, /body:/);
  }
});

test('Incoming mail senders follow chapter responsibilities and use informal salutations', () => {
  assert.ok(source.includes("1: { name: 'Kämmerei und Finanzsteuerung', lead: schluchzOfficials.treasury"));
  assert.ok(source.includes("2: { name: 'Steuern und Abgaben', lead: schluchzOfficials.tax"));
  assert.ok(source.includes("3: { name: 'Hochbau und Gebäudemanagement', lead: schluchzOfficials.building"));
  assert.ok(source.includes("4: { name: 'Fördermittelkoordination', lead: schluchzOfficials.grants"));
  assert.ok(source.includes("6: { name: 'Rechnungsprüfung und Finanzsteuerung', lead: schluchzOfficials.audit"));
  assert.ok(source.includes("9: { name: 'Stadtarchiv', lead: schluchzOfficials.archivist"));
  assert.match(source, /firstNameOf\(departmentByChapter/);
  assert.match(source, /function fullNameOf/);
  assert.match(source, /Viele Grüße/);
});

test('Chapter eight classifies both identified savings as recurring gross potentials pending follow-up-cost review', () => {
  assert.match(source, /answer:\s*['"]Die Beträge von 480\.000 € und 500\.000 € sind die beiden rechnerischen wiederkehrenden Volljahrespotenziale; sie sind noch keine nachgewiesenen Netto-Ist-Einsparungen\.['"]/);
  assert.ok(source.includes('Erstattungsaufwendungen +150.000 €'));
  assert.match(source, /rechnerische jährliche Bruttoentlastung vor Prüfung laufender Folgekosten/);
  assert.match(source, /260\.000 € rechnerischer Entlastungsbetrag 2027 vor Prüfung weiterer laufender Folgekosten/);
  assert.match(source, /tatsächliche Netto-Wirkung ist noch zu prüfen/);
});

test('Chapter five applies one-time transition costs only in the first year', () => {
  assert.match(source, /rechnerischer Entlastungsbetrag 2027 unter der vereinfachten Kostenannahme/);
  assert.match(source, /Brutto-Volljahrespotenzial 480\.000 € vor weiterer Folgekostenprüfung/);
  assert.ok(source.includes("id: 'duties-savings'"));
  assert.ok(source.includes('answer: "200000"'));
  assert.ok(source.includes('Jahr 2 480.000 €; Jahr 3 480.000 €'));
  assert.ok(source.includes('1.230.000 €'));
  assert.doesNotMatch(source, /440\\.000 €|940\\.000 €|1\\.150\\.000 €/);
});

test('Chapters eight and ten keep the corrected full-year potential separate from 2027', () => {
  assert.ok(source.includes('Späteres rechnerisches Brutto-Volljahrespotenzial: 480.000 € + 500.000 € = 980.000 €'));
  assert.ok(source.includes('3.740.000 €'));
  assert.ok(source.includes('3.220.000 €'));
  assert.ok(source.includes('Maßnahmenpotenzial im Volljahreslauf: 980.000 € rechnerisches Brutto-Potenzial vor vollständiger Folgekostenprüfung'));
  assert.ok(source.includes('aktualisierte Lücke auf 4.200.000 €'));
  assert.ok(source.includes('3.740.000 €'));
  assert.ok(source.includes('3.220.000 €'));
  assert.ok(source.includes('extra-plan-revenue-bridge'));
});

test('Correct numeric reply positions vary across the mission instead of always appearing first', () => {
  const answers = { gap:'3500000','tax-gap':'26.6','tax-causes':'1100000','build-overrun':'21.4','build-causes':'1200000','grant-amount':'1050000','grant-own-share':'6050000','duties-savings':'200000','audit-total':'52800000','audit-error':'600000','politics-total':'260000','plan-total':'460000','plan-residual':'3740000','archive-cost':'2100000' };
  const positions = Object.entries(answers).map(([id, answer]) => {
    const key = id.includes('-') ? "  '" + id + "': [" : '  ' + id + ': [';
    const line = source.split('\n').find(item => item.startsWith(key));
    assert.ok(line, 'missing numeric options for ' + id);
    const values = [...line.matchAll(/\{value:'([^']+)'/g)].map(match => match[1]);
    return values.indexOf(answer);
  });
  assert.ok(positions.every(position => position >= 0));
  assert.ok(new Set(positions).size >= 4);
  assert.ok(positions.some(position => position !== 0));
});


test('The campaign start allows free full-name entry and keeps two suggestions', () => {
  assert.ok(source.includes("const playerNameSuggestions = ['Mara Berger', 'Robin Weber']"));
  assert.ok(source.includes('Name der Sachbearbeitung<input type="text" list="mission-player-name-suggestions"'));
  assert.ok(source.includes('playerName: playerNameSuggestions[0]'));
  assert.ok(source.includes("saved.playerName.trim() ? saved.playerName.trim()"));
  assert.ok(source.includes('Funktion: Sachbearbeitung Haushalt'));
  assert.ok(source.includes('Bearbeitung</small><strong>{campaign.playerName}<br/>Sachbearbeitung Haushalt'));
  assert.ok(source.includes('disabled={!campaign.playerName.trim()}'));
});

test('Assignment and supporting emails address the selected player with first-name salutations', () => {
  assert.ok(source.includes('from: sender, to: `${playerName} · Sachbearbeitung Haushalt`'));
  assert.ok(source.includes('content: `Hallo ${firstNameOf(playerName)},'));
  assert.ok(source.includes('content: isEmail ? `Hallo ${firstNameOf(playerName)},'));
  assert.ok(source.includes('function firstNameOf(value: string)'));
  assert.ok(source.includes('Hallo {firstNameOf(departmentByChapter'));
  assert.ok(source.includes('Viele Grüße<br/>{campaign.playerName}<br/>Sachbearbeitung Haushalt'));
  assert.ok(source.includes('campaign-document-link-primary'));
  assert.ok(styles.includes('.campaign-document-link-primary') && styles.includes('margin-bottom: 8px'));
});


test('Every mission question uses a complete send-once reply email before revealing the result', () => {
  assert.match(source, /Gesendete E-Mail/);
  assert.match(source, /E-Mail-Vorschau/);
  assert.match(source, />Senden <ChevronRight/);
  assert.match(source, /Antwort ändern <RotateCcw size=\{15\}\/\>/);
  assert.match(source, /onClick=\{\(\) => setAnswer\(''\)\}/);
  assert.match(source, /campaign-reply-actions/);
  assert.match(styles, /\.campaign-reply-actions/);
  assert.match(source, /Eine Korrektur ist nicht möglich/);
  assert.match(source, /progress\.solved\.includes\(puzzle\.id\)/);
  assert.match(source, /responses: \{ \.\.\.\(currentProgress\.responses \|\| \{\}\), \[puzzle\.id\]: answer \}/);
  assert.match(source, /Weiter zur nächsten Frage/);
  assert.match(styles, /\.campaign-reply-selected-body/);
});

test('Mobile case-file modal keeps a touch-sized sticky close button visible', () => {
  assert.match(styles, /position: sticky;[\s\S]*?\.campaign-document-modal-toolbar > button\.campaign-document-close/);
  assert.match(styles, /min-width: 44px/);
  assert.match(styles, /max-height: calc\(100dvh - 16px\)/);
  assert.match(styles, /safe-area-inset-top/);
});

test('Assignment emails stay neutral and every puzzle receives a substantive extra document', () => {
  const start = source.indexOf('const puzzleDocumentContext');
  const end = source.indexOf('type EvidencePresentation', start);
  const contexts = source.slice(start, end);
  const emails = [...contexts.matchAll(/"email":?\s*"([^"]*)"/g)].map(match => match[1]);
  const requests = [...contexts.matchAll(/"request":?\s*"([^"]*)"/g)].map(match => match[1]);
  const extras = [...contexts.matchAll(/"title":?\s*"([^"]+)"/g)].map(match => match[1]);
  assert.equal(emails.length, 40);
  assert.equal(requests.length, 40);
  assert.ok(extras.length >= 40, 'each puzzle must have at least one substantive supporting document; additional documents are welcome');
  assert.doesNotMatch(emails.join(' ') + requests.join(' '), /richtige Antwort|Lösungsweg|korrekte Lösung|Einmaleffekt|Doppelzählung|Höchstbetrag|nicht förderfähig|vorzeitigen Maßnahmenbeginn/i);
  assert.ok(extras.every(title => title.length > 10));
  assert.doesNotMatch(contexts, /Im vorliegenden Schriftstück nicht gesondert ausgewiesen|Im Belegtext nicht ausgewiesen/);
});

test('All 40 assignment emails are contextual and do not disclose the puzzle answer', () => {
  const start = source.indexOf('const puzzleDocumentContext');
  const end = source.indexOf('type EvidencePresentation', start);
  const contexts = source.slice(start, end);
  assert.equal([...contexts.matchAll(/^  '?[a-z][a-z0-9-]*'?:\s*[{]/gm)].length, 40);
  assert.doesNotMatch(contexts, /richtige Antwort|Lösungsweg|korrekte Lösung|die Antwort lautet/i);
  assert.match(contexts, /Bitte/);
  assert.ok(source.includes('to: `${playerName} · Sachbearbeitung Haushalt`'));
  assert.ok(source.includes('content: `Hallo ${firstNameOf(playerName)},'));
});


test('question progress distinguishes correct and incorrect submitted answers', () => {
  assert.match(source, /currentProgress\.solved\.includes\(item\.id\)/);
  assert.match(source, /const savedResponse = currentProgress\.responses\?\.\[item\.id\]/);
  assert.match(source, /normalizeAnswer\(savedResponse\) === normalizeAnswer\(item\.answer\)/);
  assert.match(source, /currentProgress\.verified\.includes\(item\.id\)/);
  assert.match(source, /answered \? \(correct \? 'done' : 'wrong'\)/);
  assert.match(source, /correct \? <Check size=\{13\}\/> : <X size=\{13\}\/>/);
});

test('document close control remains sticky and touch-accessible on mobile', () => {
  assert.match(source, /className="campaign-document-close"/);
  assert.match(styles, /\.campaign-document-modal-toolbar\{position:sticky/);
  assert.match(styles, /\.campaign-document-close\{flex:0 0 44px;width:44px;height:44px/);
  assert.match(styles, /\.campaign-document-overlay\{display:block;padding:0/);
  assert.match(styles, /height:100dvh/);
  assert.match(styles, /safe-area-inset-top/);
});

test('All forty mission puzzles have an explicit document-presentation review profile', () => {
  const profileStart = source.indexOf('const evidencePresentationByPuzzle');
  const profileEnd = source.indexOf('function evidencePresentation', profileStart);
  const profiles = source.slice(profileStart, profileEnd);
  const ids = [
    'notice','gap','separation','briefing','tax-forecast','tax-gap','tax-causes','tax-response',
    'build-forecast','build-overrun','build-causes','build-decision','grant-eligibility','grant-amount','grant-own-share','grant-deadline',
    'duties-classify','duties-savings','duties-recurring','duties-decision','audit-duplicate','audit-total','audit-error','audit-response',
    'politics-oneoff','politics-package','politics-total','politics-presentation','plan-classify','plan-total','plan-residual','plan-decision',
    'archive-timeline','archive-cause','archive-cost','archive-remedy','final-dossier','final-status','final-nextsteps','final-ending'
  ];
  for (const id of ids) assert.ok(profiles.includes("'" + id + "':") || profiles.includes(id + ':'), 'missing document profile for ' + id);
  assert.equal(profiles.split(':[').length - 1, 40);
  assert.match(source, /presentationType === 'report'/);
  assert.match(source, /presentationType === 'memo'/);
  assert.match(source, /presentationType === 'archive'/);
  assert.match(source, /presentationType === 'meeting'/);
  assert.match(source, /presentationType === 'table'/);
});

test('Document renderers show only available metadata and omit empty memo fields', () => {
  assert.ok(source.includes('const originalDate = item.match'));
  assert.ok(source.includes('{document.sourceDate &&'));
  assert.ok(source.includes('document.pageNumber !== undefined'));
  assert.ok(source.includes('const hasLabels = labeled.some(Boolean)'));
  assert.ok(source.includes('context.supplementaryDocuments.forEach'));
  assert.doesNotMatch(source, /Im Belegtext nicht ausgewiesen|Im vorliegenden Schriftstück nicht gesondert ausgewiesen/);
  assert.doesNotMatch(source, /campaign-report-footnote/);
  assert.match(source, /presentationType === 'meeting'/);
  assert.match(source, /presentationType === 'table'/);
  assert.ok(styles.includes('campaign-paper-report'));
  assert.ok(styles.includes('campaign-paper-memo'));
  assert.ok(styles.includes('campaign-paper-archive'));
  assert.ok(styles.includes('campaign-paper-meeting'));
  assert.ok(styles.includes('campaign-table-total'));
});

test('Generated document dates follow the chapter chronology', () => {
  assert.match(source, /documentDateByChapter: Record<number, string> = \{ 8: '04\. Dezember 2026', 9: '08\. Dezember 2026', 10: '08\. Dezember 2026' \}/);
  assert.match(source, /documentDateByChapter\[chapterId\] \|\| '03\. Dezember 2026'/);
});

test('Supplementary documents carry source dates for the grant checklist and briefing return sheet', () => {
  assert.match(source, /id: 'extra-grant-cost-checklist'[\s\S]*?sourceDate: '02\.12\.2026'/);
  assert.match(source, /id: 'extra-briefing-return-sheet'[\s\S]*?sourceDate: '03\.12\.2026'/);
});

test('Chapter ten includes an auditable quarterly impact-report template without presenting targets as actual savings', () => {
  assert.match(source, /Prozesspaket A \+ C – rechnerischer Entlastungsbetrag 260\.000 € für 2027 nach einmaligen Einführungskosten, aber vor Prüfung laufender Folgekosten/);
  assert.doesNotMatch(source, /Prozesspaket A \+ C – Zielwirkung 260\.000 € netto 2027/);
  assert.match(source, /id: 'extra-final-impact-report-template'/);
  assert.match(source, /Muster · Quartalsbericht zur Maßnahmenwirkung/);
  assert.match(source, /gebuchte Ist-Wirkung mit Buchungs- oder Leistungsnachweis/);
  assert.match(source, /Beide Werte sind Planannahmen und keine Ist-Ergebnisse/);
  assert.match(spec, /61 ergänzende Dokumente/);
  assert.match(spec, /257 Dokumenteinträge/);
});


test('Grant financing exhibit substantiates the unpaid eligible-cost allocation', () => {
  assert.match(source, /Zuordnung der bisher bezahlten Rechnungen: 1\.250\.000 € Rohbau, 950\.000 € technische Gebäudeausrüstung und 900\.000 € Außenanlagen/);
  assert.match(source, /Zuordnung der noch offenen Kosten: 2\.100\.000 € förderfähige Bauleistungen[\s\S]*?3\.400\.000 €[\s\S]*?3\.000\.000 € begrenzt/);
  assert.match(source, /Die Zuordnung ist eine Planungsannahme[\s\S]*?Einzelrechnungen mit der Förderstelle abzugleichen/);
});

test('Source-document metadata distinguishes original dates from file intake dates', () => {
  assert.match(source, /Originaldatum: ' \+ openDocument\.sourceDate \+ ' · in die Akte übernommen am ' \+ openDocument\.date/);
  assert.match(source, /documentDateByChapter: Record<number, string>/);
});

test('Tabular attachment notes render actual line breaks as separate paragraphs', () => {
  assert.ok(source.includes("openDocument.content.split('\\n')"));
  assert.ok(!source.includes("openDocument.content.split('\\\\n')"));
});
