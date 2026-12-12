import { useMemo, useState } from 'react';
import { Check, FileDown, Lock, Plus, RotateCcw, Shield, Users, X } from 'lucide-react';

type Team = { id: string; name: string };
type Question = { 
  id: string; 
  text: string; 
  options: [string,string,string,string]; 
  correct: number; 
  note: string;
  category?: string; // Kategorie-Tag
  difficulty?: 'easy' | 'medium' | 'hard' | ''; // Schwierigkeitsschätzwert (leer = default)
};
type Run = { teamId: string; level: number; secured: number; status: 'waiting'|'playing'|'won'|'lost' };

const uid = () => Math.random().toString(36).slice(2,10);
const blankQuestion = (): Question => ({ id: uid(), text: '', options: ['','','',''], correct: -1, note: '', category: 'Allgemeinwissen', difficulty: 'medium' });

export default function KaemmereiMillionaer({onExit}:{onExit:()=>void}) {
  const [teams,setTeams] = useState<Team[]>([{id:uid(),name:'Team 1'},{id:uid(),name:'Team 2'}]);
  const [questions,setQuestions] = useState<Question[]>(Array.from({length:10},()=>blankQuestion()));
  const [runs,setRuns] = useState<Run[]>([]);
  const [activeTeam,setActiveTeam] = useState(0);
  const [phase,setPhase] = useState<'setup'|'question'|'locked'|'reveal'|'team-result'|'finished'>('setup');
  const [selected,setSelected] = useState<number|null>(null);
  const [hiddenOptions,setHiddenOptions] = useState<number[]>([]);
  const [usedFiftyFifty,setUsedFiftyFifty] = useState<string[]>([]);
  const [showNote,setShowNote] = useState(false);
  const [darkMode,setDarkMode] = useState(true); // Dark Mode aktiv per Default
  const [message,setMessage] = useState('');
  const [wrongSignaled,setWrongSignaled] = useState(false); // Falsch-Signal-Status

  const currentRun = runs[activeTeam];
  const currentQuestion = questions[(currentRun?.level ?? 1)-1];
  const ranking = useMemo(()=>[...runs].sort((a,b)=>b.secured-a.secured || b.level-a.level),[runs]);
  const themeClass = darkMode ? 'dark-theme' : '';

  // Export CSV Funktion
  const exportCSV = () => {
    const header = ['Team','Gesicherte Stufen','Status'].join(',');
    const rows = ranking.map(r => [
      teams.find(t=>t.id===r.teamId)?.name || 'Unknown',
      r.secured,
      r.status
    ]).map(c => c.join(','));
    const csvContent = [header,...rows].join('\n');
    const blob = new Blob([csvContent], {type: 'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kaemmerei-millionaer_ergebnis_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const patchQuestion = (index:number, patch:Partial<Question>) => setQuestions(old=>old.map((q,i)=>i===index?{...q,...patch}:q));
  const patchOption = (index:number, option:number, value:string) => setQuestions(old=>old.map((q,i)=>i===index?{...q,options:q.options.map((o,j)=>j===option?value:o) as Question['options']} : q));

  const start = () => {
    if(teams.length<2 || teams.some(t=>!t.name.trim())) return setMessage('Bitte mindestens zwei Teams mit Namen eintragen.');
    const missing=questions.findIndex(q=>!q.text.trim()||q.options.some(o=>!o.trim())||q.correct<0);
    if(missing>=0) return setMessage(`Bitte Stufe ${missing+1}: Frage, vier Antwortmöglichkeiten und richtige Antwort vollständig pflegen.`);
    const duplicate=questions.findIndex(q=>new Set(q.options.map(o=>o.trim().toLocaleLowerCase('de'))).size!==4);
    if(duplicate>=0) return setMessage(`Bitte Stufe ${duplicate+1}: Alle vier Antwortmöglichkeiten müssen unterschiedlich sein.`);
    setRuns(teams.map(t=>({teamId:t.id,level:1,secured:0,status:'waiting'})));
    setActiveTeam(0);setSelected(null);setHiddenOptions([]);setUsedFiftyFifty([]);setMessage('');
    setWrongSignaled(false);
  };

  const chooseTeam = (index:number) => { 
    setActiveTeam(index); 
    setSelected(null); 
    setHiddenOptions([]); 
    setShowNote(false); 
    setPhase('question'); 
    setWrongSignaled(false);
  };

  const useFiftyFifty = () => { if(!currentRun||selected!==null||usedFiftyFifty.includes(currentRun.teamId))return;const wrong=currentQuestion.options.map((_,i)=>i).filter(i=>i!==currentQuestion.correct).slice(0,2);setHiddenOptions(wrong);setUsedFiftyFifty(old=>[...old,currentRun.teamId]); };
  const lockAnswer = () => { if(selected!==null)setPhase('locked'); };
  const reveal = () => { if(selected===null)return;const correct=selected===currentQuestion.correct;setRuns(old=>old.map((r,i)=>i!==activeTeam?r:correct ? {...r,secured:r.level===10?10:r.level===5?5:r.secured,status:r.level===10?'won':'playing'} : {...r,status:'lost'}));setPhase('reveal'); };
  const continueTeam = () => { const run=runs[activeTeam];if(run.status==='won'||run.status==='lost'){const next=runs.findIndex((r,i)=>i>activeTeam&&r.status==='waiting');if(next>=0)chooseTeam(next);else setPhase('finished');}else{setRuns(old=>old.map((r,i)=>i===activeTeam?{...r,level:r.level+1}:r));setSelected(null);setHiddenOptions([]);setShowNote(false);setPhase('question');setWrongSignaled(false);}};
  const currentStatus=runs[activeTeam]?.status;

  return (
    <main className={`shell millionaire-shell ${themeClass}`} aria-label="Kämmerei-Millionär Quiz">
      {/* Header */}
      <header className="topbar" role="banner">
        <button className="back-button" onClick={phase==='setup'?onExit:()=>setPhase('setup')}>Zur Vorbereitung</button>
        <a className="brand" href="#" onClick={e=>e.preventDefault()}>webgames</a>
        <div className="header-actions">
          <span className="top-note">Kämmerei-Millionär</span>
          {/* Dark Mode Toggle */}
          <button 
            className="icon-button"
            onClick={() => setDarkMode(d => !d)}
            aria-label={darkMode ? 'Helles Modus aktivieren' : 'Dunkles Modus aktivieren'}
            title={darkMode ? 'Heller Modus' : 'Dunkler Modus'}
          >
            <></>
          </button>
        </div>
      </header>

      {phase==='setup'&&<section className="millionaire-layout" aria-label="Spielvorbereitung">
        <div className="millionaire-intro">
          <div className="eyebrow">QUIZSHOW · TEAMTURNIER</div>
          <h1>Die nächste<br/><span>Stufe wartet.</span></h1>
          <p>Jedes Team spielt dieselbe Zehner-Leiter nacheinander. Die Spielleitung präsentiert die Frage, fixiert die Teamantwort und löst anschließend auf.</p>
          <div className="millionaire-rule"><Shield><span>Sicherheitsstufen nach Stufe 5 und 10. Bei einer falschen Antwort bleibt der zuletzt erreichte Sicherheitsstand erhalten.</span></Shield></div>
          <div className="millionaire-rule"><Users><span>Die Teams beraten sich mündlich. Es werden keine Teilnehmergeräte benötigt.</span></Users></div>
        </div>

        <section className="millionaire-panel" aria-labelledby="prep-heading">
          <div className="panel-heading">
            <div><div className="eyebrow" id="prep-heading">VORBEREITUNG</div><h2>Teams & Fragen</h2></div>
            <Users />
          </div>
          
          {/* Teams */}
          <div className="millionaire-teams" role="list">{teams.map((t,i)=><div key={t.id} role="listitem" className="millionaire-team">
              <span aria-hidden="true">{i+1}</span>
              <input aria-label={`Teamname Team ${i+1}`} value={t.name} onChange={e=>setTeams(old=>old.map(x=>x.id===t.id?{...x,name:e.target.value}:x))}/>
              <button className="icon-button" disabled={teams.length<=2} onClick={()=>setTeams(old=>old.filter(x=>x.id!==t.id))} aria-label="Team entfernen"><X /></button>
            </div>)}</div>
          <button className="subtle-button" onClick={()=>setTeams(old=>[...old,{id:uid(),name:'Team '+(old.length+1)}])}><Plus /> Team hinzufügen</button>

          {/* Fragen */}
          <div className="millionaire-ladder" aria-label="Fragenleiter">
            {questions.map((q,i)=><div key={q.id} role="listitem" className="millionaire-level">
              <div className="millionaire-level-title">
                <strong>Stufe {i+1}</strong>
                {i===4||i===9?<span aria-hidden="true"><Shield /> Sicherheitsstufe</span>:null}
                
                {/* Kategorie */}
                <select 
                  id={`category-${i}`}
                  value={q.category || 'Allgemeinwissen'} 
                  onChange={e=>patchQuestion(i,{category:e.target.value})}
                  aria-label={`Kategorie für Frage ${i+1}`}
                  style={{fontSize:'10px',margin:'4px'}}
                >
                  <option value="Allgemeinwissen">Allgemeinwissen</option>
                  <option value="Hagen">Hagen</option>
                  <option value="Haushaltsführung">Haushaltsführung</option>
                  <option value="Verwaltungsalltag">Verwaltungsalltag</option>
                  <option value="Humor">Humor</option>
                </select>

                {/* Schwierigkeit */}
                <select 
                  id={`difficulty-${i}`}
                  value={q.difficulty || 'medium'}
                  onChange={e=>patchQuestion(i,{difficulty:e.target.value===''?'':(e.target.value as 'easy' | 'medium' | 'hard')})}
                  aria-label={`Schwierigkeit für Frage ${i+1}`}
                  style={{fontSize:'10px',margin:'4px'}}
                >
                  <option value="easy">Leicht</option>
                  <option value="medium">Mittel</option>
                  <option value="hard">Schwer</option>
                </select>

              </div>
              <label htmlFor={`question-${i}`} className="sr-only">Frage für Stufe {i+1}</label>
              <textarea 
                id={`question-${i}`}
                rows={2} 
                value={q.text} 
                onChange={e=>patchQuestion(i,{text:e.target.value})} 
                placeholder="Frage eingeben …"
                aria-label={`Frage für Stufe ${i+1}`}
              />
              
              {/* Antwortoptionen */}
              <div className="millionaire-options">
                {q.options.map((o,j)=><label key={j} htmlFor={`option-${i}-${j}`}>
                  <span>{String.fromCharCode(65+j)}: </span>
                  <input id={`option-${i}-${j}`} value={o} onChange={e=>patchOption(i,j,e.target.value)} placeholder={'Antwort '+String.fromCharCode(65+j)}/>
                  <input aria-label={`Richtige Antwort auswählen für Frage ${i+1}`} type="radio" name={`correct-${q.id}`} id={`correct-${i}-${j}`} checked={q.correct===j} onChange={()=>patchQuestion(i,{correct:j})}/>
                </label>)}
              </div>

              {/* Kategorie anzeigen */}
              {q.category && <span className="category-badge" aria-label={`Kategorie: ${q.category}`} style={{fontSize:'8px'}}>{q.category}</span>}
              
              <label htmlFor={`note-${i}`} className="sr-only">Moderationsnotiz für Frage</label>
              <textarea 
                id={`note-${i}`}
                rows={1} 
                value={q.note} 
                onChange={e=>patchQuestion(i,{note:e.target.value})} 
                placeholder="Optional, nur für die Spielleitung"
                aria-label="Moderationsnotiz"
              />
            </div>)}
          </div>

          <p className="millionaire-help">Die markierte Antwort ist korrekt. Fragen und Lösungen werden nicht vorbefüllt; alle zehn Stufen müssen vor Spielbeginn gepflegt sein.</p>
          
          {/* Export CSV Button */}
          <button 
            className="subtle-button" 
            onClick={exportCSV} 
            disabled={(phase as string)!=='finished'}
            title="Ergebnis als CSV exportieren"
            aria-label="Ergebnis als CSV exportieren"
          >
            <FileDown /> Ergebnis exportieren (nur nach Spielende)
          </button>

          {message&&<p className="editor-error">{message}</p>}
          <button className="primary-button full" onClick={start}>Quiz starten</button>
        </section>
      </section>}

      {phase!=='setup'&&<section className="millionaire-play" aria-label="Spielablauf">
        <div className="millionaire-play-head">
          <div><div className="eyebrow">KÄMMEREI-MILLIONÄR · TEAMTURNIER</div><h1>{phase==='finished'?'Endergebnis':teams.find(t=>t.id===currentRun?.teamId)?.name}</h1></div>
          <span>Team {activeTeam+1} von {teams.length}</span>
        </div>

        {/* Teamstatus-Leiter */}
        <div className="millionaire-board">{teams.map((t,i)=>{const r=runs[i];return <div key={t.id} className={i===activeTeam?'active':''}><span>{t.name}</span><strong>{r?.status==='waiting'?'Noch offen':r?.status==='won'?'10/10':r?.status==='lost'?r.secured+'/10':r?.level-1+'/10'}</strong></div>})}</div>

        <div className="millionaire-progress">
          <div className="millionaire-question-meta">
            <span>STUFE {Math.min(currentRun.level,10)} VON 10</span>
            <span>{currentRun.secured} gesicherte Stufen</span>
          </div>
          <div className="millionaire-rungs">{Array.from({length:10},(_,i)=>10-i).map(n=><div key={n} className={(n===currentRun.level?'current ':'')+(n===5||n===10?'safe ':'')+(n<currentRun.level?'passed':'')}>{n===5||n===10?<Shield />:null}{n}</div>)}</div>
        </div>

        <article className="millionaire-question" aria-label={`Frage ${currentRun.level}`}>
          <div className="millionaire-question-kicker">FRAGE {currentRun.level}</div>
          <h2>{currentQuestion.text}</h2>
          
          {/* Kategorie anzeigen */}
          {currentQuestion.category && <span className="category-badge" aria-label={`Kategorie: ${currentQuestion.category}`} style={{fontSize:'10px'}}>{currentQuestion.category}</span>}

          {phase==='question'&&<button 
            className="subtle-button millionaire-help-button" 
            disabled={selected!==null||usedFiftyFifty.includes(currentRun.teamId)} 
            onClick={useFiftyFifty}
          >50:50-Hilfe einsetzen</button>}
          
          <div className="millionaire-answer-grid" role="list">
            {currentQuestion.options.map((option,i)=><button key={i} 
              id={`answer-${i}`}
              role="listitem"
              className={(selected===i?'selected ':'')+(hiddenOptions.includes(i)?'eliminated ':'')+(phase==='reveal'&&i===currentQuestion.correct?'correct ':'')+(phase==='reveal'&&selected===i&&selected!==currentQuestion.correct?'wrong':'')} 
              disabled={phase!=='question'||hiddenOptions.includes(i)} 
              onClick={()=>setSelected(i)}>
              <b>{String.fromCharCode(65+i)}</b>
              {hiddenOptions.includes(i) ? 'Ausgeblendet' : option}
              {phase==='reveal'&&i===currentQuestion.correct?<Check />:null}
            </button>)}
          </div>

          {currentQuestion.note&&<div className="millionaire-note">
            <button 
              className="subtle-button" 
              onClick={()=>setShowNote(v=>!v)}
              aria-expanded={showNote}
              aria-controls={`note-${currentRun.level}`}
            >{showNote?'Notiz verbergen':'Moderationsnotiz anzeigen'}</button>
            {showNote&&<p id={`note-${currentRun.level}`}>{currentQuestion.note}</p>}
          </div>}
          
          {/* Falsch signalisieren Button */}
          {phase==='question' && currentRun.level < 5 && currentRun.level < 10 && (
            <button 
              className="danger-button" 
              onClick={() => setWrongSignaled(true)}
              disabled={wrongSignaled}
              style={{marginLeft: '8px',padding:'4px 8px'}}
              aria-label="Falsch signalisieren - nur für Spielleitung"
            >
              ❌ Falsch signalisieren (Spielleitung)
            </button>
          )}

        </article>

        {phase==='question'&&<section className="millionaire-actions">
          <p>Antwort des Teams markieren. Erst mit „Antwort fixieren" wird die Auswahl verbindlich.</p>
          <button className="primary-button full" disabled={selected===null} onClick={lockAnswer}><Lock /> Antwort fixieren</button>
        </section>}

        {phase==='locked'&&<section className="millionaire-actions">
          <p>Finale Auswahl: <strong>{String.fromCharCode(65+selected!)} – {currentQuestion.options[selected!]}</strong>. Die Antwort kann noch korrigiert werden.</p>
          <div className="millionaire-action-row">
            <button className="subtle-button" onClick={()=>setPhase('question')}>Antwort korrigieren</button>
            <button className="primary-button" onClick={reveal}>Endgültig auflösen</button>
          </div>
        </section>}

        {phase==='reveal'&&<section className="millionaire-actions">
          <div className="millionaire-verdict">
            {wrongSignaled ? (
              <>❌ Falsch signalisiert! Gesichert bleiben {currentRun.secured} Stufen.</>
            ) : (
              selected===currentQuestion.correct ? <>✅ Richtig! {currentRun.level===5||currentRun.level===10?'Sicherheitsstufe erreicht.':'Nächste Stufe freigeschaltet.'}</> : <>❌ Leider falsch. Gesichert bleiben {currentRun.secured} Stufen.</>
            )}
          </div>
          <button className="primary-button full" onClick={continueTeam}>{currentStatus==='won'||currentStatus==='lost'?'Nächstes Team / Ergebnis':'Nächste Frage'}</button>
        </section>}

        {phase==='finished'&&<section className="millionaire-actions" aria-label="Ergebnisübersicht">
          <h2>Ergebnisübersicht</h2>
          <div className="millionaire-results">{ranking.map((r,i)=><div key={r.teamId}><strong>{i+1}. {teams.find(t=>t.id===r.teamId)?.name}</strong><span>{r.status==='won'?'Alle 10 Stufen':r.status==='lost'?'Sicher bis Stufe '+r.secured:'Nicht beendet'}</span><b>{r.secured}/10</b></div>)}</div>
          
          {/* Export CSV Button */}
          <button className="primary-button full" onClick={exportCSV}><FileDown /> Ergebnis als CSV exportieren</button>
          <br/><br/>
          
          <button className="primary-button full" onClick={()=>setPhase('setup')}><RotateCcw /> Neue Partie vorbereiten</button>
        </section>}

      </section>}
    </main>
  );
}
