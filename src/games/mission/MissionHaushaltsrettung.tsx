import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Check, ChevronRight, CircleDot, Flag, Lock, RotateCcw, ShieldCheck, Users } from 'lucide-react';

type Chapter = { id: number; title: string; subtitle: string; goal: string };
type CampaignState = { started: boolean; mode: 'solo' | 'group'; groupName: string; completed: number[]; activeChapter: number };
const STORAGE_KEY = 'webgames-mission-haushaltsrettung-campaign-v1';
const chapters: Chapter[] = [
  { id: 1, title: 'Der Schock im Rathaus', subtitle: 'Eine Stadt vor dem finanziellen Abgrund', goal: 'Die tatsächliche Haushaltslücke erkennen und die Ausgangslage verstehen.' },
  { id: 2, title: 'Die verschwundene Gewerbesteuer', subtitle: 'Wenn Einnahmen plötzlich wegbrechen', goal: 'Steuerprognosen prüfen und eine unerklärliche Einnahmenabweichung aufklären.' },
  { id: 3, title: 'Die Baustelle ohne Ende', subtitle: 'Ein Projekt läuft aus dem Ruder', goal: 'Kostensteigerungen nachvollziehen und Handlungsoptionen abwägen.' },
  { id: 4, title: 'Die Akte Fördermittel', subtitle: 'Geld mit Bedingungen', goal: 'Förderbedingungen, Fristen und kommunale Eigenanteile in Einklang bringen.' },
  { id: 5, title: 'Der Preis der Pflichtaufgaben', subtitle: 'Was darf die Stadt überhaupt kürzen?', goal: 'Pflichtaufgaben und freiwillige Leistungen unterscheiden und Folgen beurteilen.' },
  { id: 6, title: 'Die falsche Rechnung', subtitle: 'Ein Fehler mit großen Folgen', goal: 'Unstimmigkeiten in Zahlen, Rückstellungen und Planungsannahmen aufdecken.' },
  { id: 7, title: 'Der politische Preis', subtitle: 'Sparen ist selten populär', goal: 'Finanzielle Wirkung und Akzeptanz verschiedener Maßnahmen gegeneinander abwägen.' },
  { id: 8, title: 'Der Rettungsplan', subtitle: 'Aus Einzelmaßnahmen wird eine Strategie', goal: 'Ein tragfähiges Maßnahmenpaket zur Haushaltskonsolidierung zusammenstellen.' },
  { id: 9, title: 'Die Spur im Archiv', subtitle: 'Wie konnte es so weit kommen?', goal: 'Die Vorgeschichte der Krise rekonstruieren und Zusammenhänge erkennen.' },
  { id: 10, title: 'Die letzte Sitzung', subtitle: 'Die Zukunft der Stadt steht auf dem Spiel', goal: 'Den Rettungsplan vertreten und die Kampagne zu einem Ende führen.' },
];
const initialState: CampaignState = { started: false, mode: 'solo', groupName: 'Unser Kämmerei-Team', completed: [], activeChapter: 1 };

function readSavedState(): CampaignState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const saved = JSON.parse(raw) as Partial<CampaignState>;
    return { ...initialState, ...saved, completed: Array.isArray(saved.completed) ? saved.completed.filter(n => Number.isInteger(n) && n >= 1 && n <= 10) : [] };
  } catch { return initialState; }
}

export default function MissionHaushaltsrettung({ onExit }: { onExit: () => void }) {
  const [campaign, setCampaign] = useState<CampaignState>(readSavedState);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const completedCount = campaign.completed.length;
  const unlockedThrough = useMemo(() => Math.min(10, Math.max(1, ...campaign.completed.map(n => n + 1))), [campaign.completed]);
  const selected = chapters.find(chapter => chapter.id === selectedChapter);
  const isComplete = completedCount === chapters.length;

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(campaign)); } catch { /* Storage may be unavailable; the current session still works. */ }
  }, [campaign]);

  const startCampaign = () => setCampaign(current => ({ ...current, started: true, activeChapter: 1 }));
  const openChapter = (chapter: Chapter) => {
    if (chapter.id > unlockedThrough && !campaign.completed.includes(chapter.id)) return;
    setCampaign(current => ({ ...current, activeChapter: chapter.id }));
    setSelectedChapter(chapter.id);
  };
  const finishChapter = () => {
    if (!selected) return;
    setCampaign(current => ({ ...current, completed: [...new Set([...current.completed, selected.id])], activeChapter: Math.min(10, selected.id + 1) }));
    setSelectedChapter(null);
  };
  const resetCampaign = () => {
    setCampaign(initialState);
    setSelectedChapter(null);
    setConfirmReset(false);
  };

  return <main className="shell mission-shell">
    <header className="topbar">
      <button className="back-button" onClick={selectedChapter === null ? onExit : () => setSelectedChapter(null)}><ArrowLeft size={17}/>{selectedChapter === null ? 'Zur Spieleübersicht' : 'Zur Kampagnenübersicht'}</button>
      <a className="brand" href="#" onClick={event => event.preventDefault()}>webgames</a>
      <span className="top-note"><ShieldCheck size={15}/> Mission Haushaltsrettung</span>
    </header>

    {selectedChapter === null ? <section className="campaign-layout">
      <div className="campaign-hero">
        <div className="eyebrow">STORY-KAMPAGNE · 10 KAPITEL</div>
        <h1>Mission<br/><span>Haushaltsrettung.</span></h1>
        <p>Eine Stadt steht vor einer schweren Haushaltskrise. Als kleines Krisenteam der Kämmerei müsst ihr Zahlen prüfen, Entscheidungen treffen und herausfinden, wie es so weit kommen konnte.</p>
        <div className="campaign-facts">
          <div><Users size={17}/><span>Allein oder gemeinsam</span></div>
          <div><BookOpen size={17}/><span>Kapitel einzeln abschließbar</span></div>
          <div><ShieldCheck size={17}/><span>Fortschritt im Browser gespeichert</span></div>
        </div>
        <div className="campaign-progress-card">
          <div className="campaign-progress-label"><span>Kampagnenfortschritt</span><strong>{completedCount} / 10 Kapitel</strong></div>
          <div className="campaign-progress-track"><span style={{ width: `${completedCount * 10}%` }}/></div>
          <small>{isComplete ? 'Die Kampagne ist abgeschlossen.' : 'Neue Kapitel werden im Verlauf der Kampagne freigeschaltet.'}</small>
        </div>
      </div>

      <section className="campaign-panel">
        {!campaign.started ? <>
          <div className="panel-heading"><div><div className="eyebrow">KAMPAGNE VORBEREITEN</div><h2>Wer übernimmt die Rettung?</h2></div><Users size={21}/></div>
          <div className="campaign-mode-select">
            <button className={campaign.mode === 'solo' ? 'selected' : ''} onClick={() => setCampaign(current => ({ ...current, mode: 'solo' }))}><CircleDot size={18}/><strong>Allein spielen</strong><small>Eine Person löst die Aufgaben.</small></button>
            <button className={campaign.mode === 'group' ? 'selected' : ''} onClick={() => setCampaign(current => ({ ...current, mode: 'group' }))}><Users size={18}/><strong>Gemeinsam spielen</strong><small>Eine kleine Gruppe berät und entscheidet zusammen.</small></button>
          </div>
          {campaign.mode === 'group' && <label className="campaign-name-field">Name des Krisenteams<input value={campaign.groupName} onChange={event => setCampaign(current => ({ ...current, groupName: event.target.value }))} placeholder="z. B. Team Haushaltsrettung"/></label>}
          <div className="campaign-note">Die Kampagne wird an einem gemeinsamen Bildschirm gespielt. Aufgaben und Eingaben erfolgen direkt auf der Webseite; für einzelne Rätsel kann zusätzlich Papier und Stift hilfreich sein.</div>
          <button className="primary-button full" onClick={startCampaign}>Kampagne beginnen <ChevronRight size={16}/></button>
        </> : <>
          <div className="panel-heading"><div><div className="eyebrow">DEIN KAMPAGNENVERLAUF</div><h2>{campaign.mode === 'solo' ? 'Einzelmission' : campaign.groupName || 'Krisenteam'}</h2></div><Flag size={21}/></div>
          <div className="campaign-chapter-list">
            {chapters.map(chapter => {
              const done = campaign.completed.includes(chapter.id);
              const locked = chapter.id > unlockedThrough && !done;
              return <button key={chapter.id} className={`campaign-chapter-row ${done ? 'done' : ''} ${locked ? 'locked' : ''}`} disabled={locked} onClick={() => openChapter(chapter)}>
                <span className="campaign-chapter-number">{done ? <Check size={16}/> : locked ? <Lock size={15}/> : String(chapter.id).padStart(2, '0')}</span>
                <span className="campaign-chapter-copy"><strong>{chapter.title}</strong><small>{chapter.subtitle}</small></span>
                <span className="campaign-chapter-status">{done ? 'Abgeschlossen' : locked ? 'Gesperrt' : 'Öffnen'}</span>
                {!locked && <ChevronRight size={16}/>}
              </button>;
            })}
          </div>
          <div className="campaign-footer-actions">
            <span>{campaign.mode === 'solo' ? 'Einzelspieler-Modus' : 'Gemeinsames Krisenteam'}</span>
            <button className="subtle-button" onClick={() => setConfirmReset(true)}><RotateCcw size={14}/> Kampagne zurücksetzen</button>
          </div>
          {confirmReset && <div className="campaign-reset-confirm"><p>Den gesamten Kampagnenfortschritt wirklich löschen?</p><button className="subtle-button" onClick={() => setConfirmReset(false)}>Abbrechen</button><button className="campaign-danger-button" onClick={resetCampaign}>Zurücksetzen</button></div>}
        </>}
      </section>
    </section> : selected && <section className="campaign-chapter-view">
      <div className="eyebrow">KAPITEL {String(selected.id).padStart(2, '0')} / 10 · {campaign.completed.includes(selected.id) ? 'BEREITS ABGESCHLOSSEN' : 'KAMPAGNENABSCHNITT'}</div>
      <h1>{selected.title}</h1>
      <p className="campaign-chapter-subtitle">{selected.subtitle}</p>
      <div className="campaign-story-card"><div className="eyebrow">KAPITELZIEL</div><h2>Worum es geht</h2><p>{selected.goal}</p></div>
      <div className="campaign-chapter-placeholder"><BookOpen size={27}/><strong>Die Geschichte und Rätsel dieses Kapitels werden ausgearbeitet.</strong><span>Der Kampagnenrahmen steht bereits. Konkrete Szenen, Dokumente, interaktive Rätsel, Lösungen und Auswirkungen auf den weiteren Verlauf folgen in der inhaltlichen Ausarbeitung.</span></div>
      <div className="campaign-controls">
        <button className="subtle-button" onClick={() => setSelectedChapter(null)}>Zur Kapitelübersicht</button>
        {!campaign.completed.includes(selected.id) && <button className="primary-button" onClick={finishChapter}>Kapitel als abgeschlossen markieren <Check size={16}/></button>}
      </div>
      {campaign.completed.includes(selected.id) && <p className="campaign-completed-note"><Check size={16}/> Dieses Kapitel ist bereits als abgeschlossen gespeichert.</p>}
    </section>}
  </main>;
}
