import { useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronRight, Lock, Plus, RotateCcw, Shield, Trophy, Users, X } from 'lucide-react';

type Team = { id: string; name: string };
type Question = { id: string; text: string; options: [string,string,string,string]; correct: number; note: string };
type Run = { teamId: string; level: number; secured: number; status: 'waiting'|'playing'|'won'|'lost' };
const uid = () => Math.random().toString(36).slice(2,10);
const blankQuestion = (): Question => ({ id: uid(), text: '', options: ['','','',''], correct: -1, note: '' });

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
  const [message,setMessage] = useState('');
  const currentRun = runs[activeTeam];
  const currentQuestion = questions[(currentRun?.level ?? 1)-1];
  const ranking = useMemo(()=>[...runs].sort((a,b)=>b.secured-a.secured || b.level-a.level),[runs]);
  const patchQuestion = (index:number, patch:Partial<Question>) => setQuestions(old=>old.map((q,i)=>i===index?{...q,...patch}:q));
  const patchOption = (index:number, option:number, value:string) => setQuestions(old=>old.map((q,i)=>i===index?{...q,options:q.options.map((o,j)=>j===option?value:o) as Question['options']} : q));
  const start = () => {
    if(teams.length<2 || teams.some(t=>!t.name.trim())) return setMessage('Bitte mindestens zwei Teams mit Namen eintragen.');
    const missing=questions.findIndex(q=>!q.text.trim()||q.options.some(o=>!o.trim())||q.correct<0);
    if(missing>=0) return setMessage(`Bitte Stufe ${missing+1}: Frage, vier Antwortmöglichkeiten und richtige Antwort vollständig pflegen.`);
    const duplicate=questions.findIndex(q=>new Set(q.options.map(o=>o.trim().toLocaleLowerCase('de'))).size!==4);
    if(duplicate>=0) return setMessage(`Bitte Stufe ${duplicate+1}: Alle vier Antwortmöglichkeiten müssen unterschiedlich sein.`);
    setRuns(teams.map(t=>({teamId:t.id,level:1,secured:0,status:'waiting'})));
    setActiveTeam(0);setSelected(null);setHiddenOptions([]);setUsedFiftyFifty([]);setMessage('');setPhase('question');
  };
  const chooseTeam = (index:number) => { setActiveTeam(index);setSelected(null);setHiddenOptions([]);setShowNote(false);setPhase('question'); };
  const useFiftyFifty = () => { if(!currentRun||selected!==null||usedFiftyFifty.includes(currentRun.teamId))return;const wrong=currentQuestion.options.map((_,i)=>i).filter(i=>i!==currentQuestion.correct).slice(0,2);setHiddenOptions(wrong);setUsedFiftyFifty(old=>[...old,currentRun.teamId]); };
  const lockAnswer = () => { if(selected!==null)setPhase('locked'); };
  const reveal = () => {
    if(selected===null)return;
    const correct=selected===currentQuestion.correct;
    setRuns(old=>old.map((r,i)=>i!==activeTeam?r:correct
      ? {...r,secured:r.level===10?10:r.level===5?5:r.secured,status:r.level===10?'won':'playing'}
      : {...r,status:'lost'}));
    setPhase('reveal');
  };
  const continueTeam = () => {
    const run=runs[activeTeam];
    if(run.status==='won'||run.status==='lost') { 
      const next=runs.findIndex((r,i)=>i>activeTeam&&r.status==='waiting');
      if(next>=0)chooseTeam(next); else setPhase('finished');
    } else { setRuns(old=>old.map((r,i)=>i===activeTeam?{...r,level:r.level+1}:r));setSelected(null);setHiddenOptions([]);setShowNote(false);setPhase('question'); }
  };
  const currentStatus=runs[activeTeam]?.status;
  return <main className="shell millionaire-shell">
    <header className="topbar"><button className="back-button" onClick={phase==='setup'?onExit:()=>setPhase('setup')}><ArrowLeft size={17}/>{phase==='setup'?'Zur Spieleübersicht':'Zur Vorbereitung'}</button><a className="brand" href="#" onClick={e=>e.preventDefault()}>webgames</a><span className="top-note"><Trophy size={15}/> Kämmerei-Millionär</span></header>
    {phase==='setup'&&<section className="millionaire-layout">
      <div className="millionaire-intro"><div className="eyebrow">QUIZSHOW · TEAMTURNIER</div><h1>Die nächste<br/><span>Stufe wartet.</span></h1><p>Jedes Team spielt dieselbe Zehner-Leiter nacheinander. Die Spielleitung präsentiert die Frage, fixiert die Teamantwort und löst anschließend auf.</p><div className="millionaire-rule"><Shield size={18}/><span>Sicherheitsstufen nach Stufe 5 und 10. Bei einer falschen Antwort bleibt der zuletzt erreichte Sicherheitsstand erhalten.</span></div><div className="millionaire-rule"><Users size={18}/><span>Die Teams beraten sich mündlich. Es werden keine Teilnehmergeräte benötigt.</span></div></div>
      <section className="millionaire-panel"><div className="panel-heading"><div><div className="eyebrow">VORBEREITUNG</div><h2>Teams & Fragen</h2></div><Users size={21}/></div>
        <div className="millionaire-teams">{teams.map((t,i)=><div className="millionaire-team" key={t.id}><span>{i+1}</span><input aria-label="Teamname" value={t.name} onChange={e=>setTeams(old=>old.map(x=>x.id===t.id?{...x,name:e.target.value}:x))}/><button className="icon-button" disabled={teams.length<=2} onClick={()=>setTeams(old=>old.filter(x=>x.id!==t.id))} aria-label="Team entfernen"><X size={15}/></button></div>)}</div>
        <button className="subtle-button" onClick={()=>setTeams(old=>[...old,{id:uid(),name:'Team '+(old.length+1)}])}><Plus size={15}/> Team hinzufügen</button>
        <div className="millionaire-ladder">{questions.map((q,i)=><div className="millionaire-level" key={q.id}><div className="millionaire-level-title"><strong>Stufe {i+1}</strong>{i===4||i===9?<span><Shield size={12}/> Sicherheitsstufe</span>:null}</div><label>Frage<textarea rows={2} value={q.text} onChange={e=>patchQuestion(i,{text:e.target.value})} placeholder="Frage eingeben …"/></label><div className="millionaire-options">{q.options.map((o,j)=><label key={j}><span>{String.fromCharCode(65+j)}</span><input value={o} onChange={e=>patchOption(i,j,e.target.value)} placeholder={'Antwort '+String.fromCharCode(65+j)}/><input aria-label="Richtige Antwort auswählen" type="radio" name={'correct-'+q.id} checked={q.correct===j} onChange={()=>patchQuestion(i,{correct:j})}/></label>)}</div><label>Moderationsnotiz <textarea rows={1} value={q.note} onChange={e=>patchQuestion(i,{note:e.target.value})} placeholder="Optional, nur für die Spielleitung"/></label></div>)}</div>
        <p className="millionaire-help">Die markierte Antwort ist korrekt. Fragen und Lösungen werden nicht vorbefüllt; alle zehn Stufen müssen vor Spielbeginn gepflegt sein.</p>
        {message&&<p className="editor-error">{message}</p>}<button className="primary-button full" onClick={start}>Quiz starten <ChevronRight size={17}/></button>
      </section>
    </section>}
    {phase!=='setup'&&<section className="millionaire-play">
      <div className="millionaire-play-head"><div><div className="eyebrow">KÄMMEREI-MILLIONÄR · TEAMTURNIER</div><h1>{phase==='finished'?'Endergebnis':teams.find(t=>t.id===currentRun?.teamId)?.name}</h1></div><span>Team {activeTeam+1} von {teams.length}</span></div>
      <div className="millionaire-board">{teams.map((t,i)=>{const r=runs[i];return <div key={t.id} className={i===activeTeam?'active':''}><span>{t.name}</span><strong>{r?.status==='waiting'?'Noch offen':r?.status==='won'?'10/10':r?.status==='lost'?r.secured+'/10':r?.level-1+'/10'}</strong></div>})}</div>
      {phase!=='finished'&&<><div className="millionaire-progress"><div className="millionaire-question-meta"><span>STUFE {Math.min(currentRun.level,10)} VON 10</span><span>{currentRun.secured} gesicherte Stufen</span></div><div className="millionaire-rungs">{Array.from({length:10},(_,i)=>10-i).map(n=><div key={n} className={(n===currentRun.level?'current ':'')+(n===5||n===10?'safe ':'')+(n<currentRun.level?'passed':'')}>{n===5||n===10?<Shield size={12}/>:null}{n}</div>)}</div></div>
      {phase!=='team-result'&&<article className="millionaire-question"><div className="millionaire-question-kicker">FRAGE {currentRun.level}</div><h2>{currentQuestion.text}</h2>{phase==='question'&&<button className="subtle-button millionaire-help-button" disabled={selected!==null||usedFiftyFifty.includes(currentRun.teamId)} onClick={useFiftyFifty}>50:50-Hilfe einsetzen</button>}<div className="millionaire-answer-grid">{currentQuestion.options.map((option,i)=><button key={i} className={(selected===i?'selected ':'')+(hiddenOptions.includes(i)?'eliminated ':'')+(phase==='reveal'&&i===currentQuestion.correct?'correct ':'')+(phase==='reveal'&&selected===i&&selected!==currentQuestion.correct?'wrong':'')} disabled={phase!=='question'||hiddenOptions.includes(i)} onClick={()=>setSelected(i)}><b>{String.fromCharCode(65+i)}</b>{hiddenOptions.includes(i)?'Ausgeblendet':option}{phase==='reveal'&&i===currentQuestion.correct?<Check size={17}/>:null}</button>)}</div>{currentQuestion.note&&<div className="millionaire-note"><button className="subtle-button" onClick={()=>setShowNote(v=>!v)}>{showNote?'Notiz verbergen':'Moderationsnotiz anzeigen'}</button>{showNote&&<p>{currentQuestion.note}</p>}</div>}</article>}
      {phase==='question'&&<section className="millionaire-actions"><p>Antwort des Teams markieren. Erst mit „Antwort fixieren“ wird die Auswahl verbindlich.</p><button className="primary-button full" disabled={selected===null} onClick={lockAnswer}><Lock size={16}/> Antwort fixieren</button></section>}
      {phase==='locked'&&<section className="millionaire-actions"><p>Finale Auswahl: <strong>{String.fromCharCode(65+selected!)} – {currentQuestion.options[selected!]}</strong>. Die Antwort kann noch korrigiert werden.</p><div className="millionaire-action-row"><button className="subtle-button" onClick={()=>setPhase('question')}>Antwort korrigieren</button><button className="primary-button" onClick={reveal}>Endgültig auflösen</button></div></section>}
      {phase==='reveal'&&<section className="millionaire-actions"><div className="millionaire-verdict">{selected===currentQuestion.correct?<><Check size={19}/> Richtig! {currentRun.level===5||currentRun.level===10?'Sicherheitsstufe erreicht.':'Nächste Stufe freigeschaltet.'}</>:<><X size={19}/> Leider falsch. Gesichert bleiben {currentRun.secured} Stufen.</>}</div><button className="primary-button full" onClick={continueTeam}>{currentStatus==='won'||currentStatus==='lost'?'Nächstes Team / Ergebnis':'Nächste Frage' } <ChevronRight size={16}/></button></section>}
      </>}
      {phase==='finished'&&<section className="millionaire-actions"><h2>Ergebnisübersicht</h2><div className="millionaire-results">{ranking.map((r,i)=><div key={r.teamId}><strong>{i+1}. {teams.find(t=>t.id===r.teamId)?.name}</strong><span>{r.status==='won'?'Alle 10 Stufen':r.status==='lost'?'Sicher bis Stufe '+r.secured:'Nicht beendet'}</span><b>{r.secured}/10</b></div>)}</div><button className="primary-button full" onClick={()=>setPhase('setup')}><RotateCcw size={16}/> Neue Partie vorbereiten</button></section>}
    </section>}
  </main>;
}
