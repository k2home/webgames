import { useMemo, useState } from 'react';
import { ArrowLeft, Check, CircleHelp, Flag, Lock, Plus, RotateCcw, Settings2, Trophy, Users, X, Zap } from 'lucide-react';

type Team = { id: string; name: string; score: number };
type Phase = 'setup' | 'question' | 'buzz-open' | 'team-locked' | 'answer-review' | 'round-result' | 'finished';
type Round = { number: number; prompt: string; note: string; teamId: string | null; correct: boolean | null; points: number };
const makeId = () => `team-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
const initialTeams = (): Team[] => [{ id: makeId(), name: 'Team 1', score: 0 }, { id: makeId(), name: 'Team 2', score: 0 }];

export default function KaemmereiBuzzer({ onExit }: { onExit: () => void }) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [prompt, setPrompt] = useState('');
  const [moderatorNote, setModeratorNote] = useState('');
  const [draftPrompt, setDraftPrompt] = useState('');
  const [draftNote, setDraftNote] = useState('');
  const [pointsCorrect, setPointsCorrect] = useState(10);
  const [penaltyEnabled, setPenaltyEnabled] = useState(false);
  const [pointsWrong, setPointsWrong] = useState(5);
  const [buzzedTeamId, setBuzzedTeamId] = useState<string | null>(null);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [message, setMessage] = useState('');
  const [showNote, setShowNote] = useState(false);

  const sortedTeams = useMemo(() => [...teams].sort((a,b) => b.score-a.score || a.name.localeCompare(b.name, 'de')), [teams]);
  const buzzedTeam = teams.find(team => team.id === buzzedTeamId);
  const roundNumber = rounds.length + 1;

  function addTeam() {
    setTeams(items => [...items, { id: makeId(), name: `Team ${items.length + 1}`, score: 0 }]);
  }
  function renameTeam(id: string, name: string) {
    setTeams(items => items.map(team => team.id === id ? { ...team, name } : team));
  }
  function removeTeam(id: string) {
    if (teams.length <= 2) return;
    setTeams(items => items.filter(team => team.id !== id));
  }
  function startGame() {
    if (teams.length < 2 || teams.some(team => !team.name.trim())) {
      setMessage('Bitte mindestens zwei Teams mit Namen einrichten.');
      return;
    }
    if (!draftPrompt.trim()) {
      setMessage('Bitte zuerst die Aufgabe für die erste Runde eingeben.');
      return;
    }
    setPrompt(draftPrompt.trim());
    setModeratorNote(draftNote.trim());
    setDraftPrompt('');
    setDraftNote('');
    setBuzzedTeamId(null);
    setRounds([]);
    setTeams(items => items.map(team => ({ ...team, score: 0 })));
    setMessage('');
    setPhase('question');
  }
  function openBuzz() {
    if (phase !== 'question') return;
    setBuzzedTeamId(null);
    setPhase('buzz-open');
  }
  function registerBuzz(teamId: string) {
    if (phase !== 'buzz-open' || buzzedTeamId) return;
    setBuzzedTeamId(teamId);
    setPhase('team-locked');
  }
  function reviewAnswer() {
    if (phase === 'team-locked' && buzzedTeamId) setPhase('answer-review');
  }
  function scoreAnswer(correct: boolean) {
    if (phase !== 'answer-review' || !buzzedTeamId) return;
    const points = correct ? pointsCorrect : (penaltyEnabled ? -pointsWrong : 0);
    setTeams(items => items.map(team => team.id === buzzedTeamId ? { ...team, score: team.score + points } : team));
    setRounds(items => [...items, { number: items.length + 1, prompt, note: moderatorNote, teamId: buzzedTeamId, correct, points }]);
    setPhase('round-result');
  }
  function undoLastEvaluation() {
    if (phase !== 'round-result' || !lastRound) return;
    setTeams(items => items.map(team => team.id === lastRound.teamId ? { ...team, score: team.score - lastRound.points } : team));
    setRounds(items => items.slice(0, -1));
    setBuzzedTeamId(lastRound.teamId);
    setShowNote(false);
    setMessage('');
    setPhase('answer-review');
  }

  function nextQuestion() {
    if (!draftPrompt.trim()) {
      setMessage('Bitte die nächste Aufgabe eingeben, bevor du fortfährst.');
      return;
    }
    setPrompt(draftPrompt.trim());
    setModeratorNote(draftNote.trim());
    setDraftPrompt('');
    setDraftNote('');
    setBuzzedTeamId(null);
    setShowNote(false);
    setMessage('');
    setPhase('question');
  }
  function backToSetup() {
    setPhase('setup');
    setMessage('');
    setBuzzedTeamId(null);
  }
  const lastRound = rounds[rounds.length - 1];

  return <main className="shell buzzer-shell">
    <header className="topbar">
      <button className="back-button" onClick={phase === 'setup' ? onExit : backToSetup}><ArrowLeft size={17}/>{phase === 'setup' ? 'Zur Spieleübersicht' : 'Zur Vorbereitung'}</button>
      <a className="brand" href="#" onClick={event => event.preventDefault()}>webgames</a>
      <span className="top-note"><Zap size={15}/> Kämmerei-Buzzer</span>
    </header>

    {phase === 'setup' && <section className="buzzer-layout">
      <div className="buzzer-intro">
        <div className="eyebrow">QUIZ & REAKTION · TEAMWETTBEWERB</div>
        <h1>Wer ist<br/><span>am schnellsten?</span></h1>
        <p>Der Spielmeister zeigt die Aufgabe, öffnet den Buzzer und registriert das Team, das sich zuerst meldet. Die Antwort wird mündlich gegeben und anschließend zentral bewertet.</p>
        <div className="buzzer-feature"><Zap size={18}/><span>Ein Buzzer pro Runde – nach der ersten Meldung sind alle anderen gesperrt.</span></div>
        <div className="buzzer-feature"><Users size={18}/><span>Alle Teams spielen ohne eigene Geräte; der Spielmeister bedient die Oberfläche.</span></div>
      </div>
      <section className="buzzer-panel">
        <div className="panel-heading"><div><div className="eyebrow">SPIELVORBEREITUNG</div><h2>Teams & Wertung</h2></div><Settings2 size={21}/></div>
        <div className="buzzer-team-list">
          {teams.map((team,index)=><div className="buzzer-team-row" key={team.id}><span>{index+1}</span><input aria-label={`Name von ${team.name}`} value={team.name} onChange={event=>renameTeam(team.id,event.target.value)}/><button className="icon-button" disabled={teams.length<=2} onClick={()=>removeTeam(team.id)} aria-label="Team entfernen"><X size={16}/></button></div>)}
        </div>
        <button className="subtle-button" onClick={addTeam}><Plus size={15}/> Team hinzufügen</button>
        <div className="panel-divider"/>
        <div className="buzzer-settings-grid">
          <label>Richtige Antwort · Punkte<input type="number" min="0" max="1000" value={pointsCorrect} onChange={event=>setPointsCorrect(Math.max(0,Math.min(1000,Number(event.target.value)||0)))}/></label>
          <label className="buzzer-toggle"><input type="checkbox" checked={penaltyEnabled} onChange={event=>setPenaltyEnabled(event.target.checked)}/> Falsche Antwort mit Abzug werten</label>
          {penaltyEnabled && <label>Abzug bei falscher Antwort<input type="number" min="0" max="1000" value={pointsWrong} onChange={event=>setPointsWrong(Math.max(0,Math.min(1000,Number(event.target.value)||0)))}/></label>}
        </div>
        <div className="buzzer-callout"><CircleHelp size={17}/><span>Standard: +10 Punkte für richtig, 0 Punkte für falsch. Ein Punktabzug kann optional aktiviert und angepasst werden.</span></div>
        <div className="panel-divider"/>
        <label className="buzzer-prompt-label">Aufgabe für Runde 1<textarea value={draftPrompt} onChange={event=>setDraftPrompt(event.target.value)} placeholder="Aufgabentext hier eingeben …" rows={4}/></label>
        <label className="buzzer-prompt-label">Moderationsnotiz / erwartete Antwort <small>Nur für den Spielmeister</small><textarea value={draftNote} onChange={event=>setDraftNote(event.target.value)} placeholder="Optional – wird nicht auf der Aufgabenfläche angezeigt." rows={2}/></label>
        {message && <p className="editor-error">{message}</p>}
        <button className="primary-button full" onClick={startGame}>Spiel starten <Zap size={16}/></button>
      </section>
    </section>}

    {phase !== 'setup' && <section className="buzzer-play">
      <div className="buzzer-play-heading"><div><div className="eyebrow">KÄMMEREI-BUZZER · SPIELRUNDE</div><h1>{phase === 'finished' ? 'Spiel beendet' : `Runde ${roundNumber}`}</h1></div><div className="buzzer-play-actions"><span>{rounds.length} Runden gewertet</span><button className="subtle-button" onClick={backToSetup}>Spiel beenden</button></div></div>
      <div className="buzzer-leaderboard">{sortedTeams.map((team,index)=><div className="buzzer-score" key={team.id}><span>{index+1}. {team.name}</span><strong>{team.score}</strong><small>Punkte</small></div>)}</div>

      {phase !== 'finished' && <article className="buzzer-question-card"><div className="buzzer-question-kicker">AUFGABE</div><h2>{prompt}</h2>{moderatorNote && <div className="buzzer-moderator-note"><button className="subtle-button" onClick={()=>setShowNote(value=>!value)}>{showNote ? 'Notiz verbergen' : 'Moderationsnotiz anzeigen'}</button>{showNote && <p>{moderatorNote}</p>}</div>}</article>}

      {phase === 'question' && <section className="buzzer-control-panel"><div className="buzzer-state"><span className="buzzer-state-dot idle"/>Noch nicht geöffnet</div><p>Aufgabe vorlesen bzw. anzeigen. Sobald alle bereit sind, die Buzzer-Phase öffnen.</p><button className="primary-button full" onClick={openBuzz}><Zap size={17}/> Buzzer öffnen</button></section>}
      {phase === 'buzz-open' && <section className="buzzer-control-panel buzzer-open"><div className="buzzer-state"><span className="buzzer-state-dot live"/>BUZZER GEÖFFNET</div><p>Welches Team hat sich zuerst gemeldet? Genau ein Team auswählen. Die Auswahl wird sofort gesperrt.</p><div className="buzzer-team-buttons">{teams.map((team,index)=><button key={team.id} onClick={()=>registerBuzz(team.id)}><Zap size={18}/><span>{team.name}</span><small>Team {index+1}</small></button>)}</div><button className="subtle-button" onClick={()=>setPhase('question')}>Buzzer schließen</button></section>}
      {phase === 'team-locked' && <section className="buzzer-control-panel"><div className="buzzer-state"><Lock size={16}/> ERSTE MELDUNG REGISTRIERT</div><div className="buzzer-locked-team"><Zap size={25}/><strong>{buzzedTeam?.name}</strong></div><p>Dieses Team erhält jetzt das Wort. Die anderen Teams bleiben gesperrt.</p><button className="primary-button full" onClick={reviewAnswer}>Antwort bewerten</button><button className="subtle-button" onClick={()=>{setBuzzedTeamId(null);setPhase('buzz-open')}}>Teamzuordnung korrigieren</button></section>}
      {phase === 'answer-review' && <section className="buzzer-control-panel"><div className="buzzer-state"><CircleHelp size={16}/> ANTWORTBEWERTUNG</div><h2>{buzzedTeam?.name}</h2><p>Antwort mündlich entgegennehmen und durch den Spielmeister bewerten.</p><div className="buzzer-verdicts"><button className="buzzer-correct" onClick={()=>scoreAnswer(true)}><Check size={19}/> Richtig · +{pointsCorrect}</button><button className="buzzer-wrong" onClick={()=>scoreAnswer(false)}><X size={19}/> Falsch · {penaltyEnabled ? `−${pointsWrong}` : '0'}</button></div><button className="subtle-button" onClick={()=>setPhase('team-locked')}>Zurück zur Teamzuordnung</button></section>}
      {phase === 'round-result' && lastRound && <section className="buzzer-control-panel"><div className="buzzer-state"><Trophy size={17}/> RUNDE AUSGEWERTET</div><div className="buzzer-result"><strong>{teams.find(team=>team.id===lastRound.teamId)?.name}</strong><span>{lastRound.correct ? 'Richtige Antwort' : 'Falsche Antwort'}</span><b>{lastRound.points > 0 ? '+' : ''}{lastRound.points} Punkte</b></div><div className="buzzer-next"><label>Nächste Aufgabe<textarea value={draftPrompt} onChange={event=>setDraftPrompt(event.target.value)} rows={3} placeholder="Nächsten Aufgabentext eingeben …"/></label><label>Moderationsnotiz <small>Optional</small><textarea value={draftNote} onChange={event=>setDraftNote(event.target.value)} rows={2} placeholder="Erwartete Antwort / Hinweis …"/></label><button className="primary-button full" onClick={nextQuestion}>Nächste Runde <Zap size={16}/></button><button className="subtle-button" onClick={()=>setPhase('finished')}>Spiel beenden & Ergebnis anzeigen</button><button className="subtle-button" onClick={undoLastEvaluation}>Bewertung korrigieren</button></div>{message&&<p className="editor-error">{message}</p>}</section>}
      {phase === 'finished' && <section className="buzzer-control-panel"><div className="buzzer-state"><Flag size={17}/> ENDERGEBNIS</div><h2>Spielstand</h2><div className="buzzer-final-list">{sortedTeams.map((team,index)=><div key={team.id}><span>{index+1}. {team.name}</span><strong>{team.score} Punkte</strong></div>)}</div><p>{rounds.length} ausgewertete Runden</p><button className="primary-button full" onClick={backToSetup}><RotateCcw size={16}/> Neue Partie vorbereiten</button></section>}
      <section className="buzzer-history"><h2>Rundenverlauf</h2>{rounds.length===0 ? <p>Noch keine Runde ausgewertet.</p> : rounds.map(round=><div key={round.number}><span>Runde {round.number}</span><strong>{round.prompt}</strong><small>{teams.find(team=>team.id===round.teamId)?.name || '–'} · {round.correct ? 'Richtig' : 'Falsch'} · {round.points > 0 ? '+' : ''}{round.points} P.</small></div>)}</section>
    </section>}
  </main>;
}
