import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download, FileUp, Plus, Search, Save, Settings, Shuffle, Trophy, Users, X } from 'lucide-react';
import Papa from 'papaparse';
import questionCsv from './questions.csv?raw';
import { scoreEstimates } from './scoring.js';

type Question = { id: string; category: string; question: string; reference_value: string; unit: string; difficulty: string; explanation: string; source: string; source_url: string; kind: string };
type Team = { id: string; name: string; total: number };
type Estimate = { teamId: string; value: string };
type Round = { question: Question; estimates: { teamId: string; value: number; points: number; deviation: number; rank: number }[] };
const HEADERS = ['id','category','question','reference_value','unit','difficulty','explanation','source','source_url','kind'];
const CATEGORIES: Record<string,string> = { budget:'Haushalt & Finanzen', municipal:'Kommunale Verwaltung', hagen:'Stadt Hagen', daily:'Verwaltungsalltag', general:'Allgemeinwissen', funny:'Kurios & humorvoll' };
const DIFFICULTIES: Record<string,string> = { leicht:'Leicht', mittel:'Mittel', schwer:'Schwer' };
const parseQuestions = (csv: string): Question[] => {
  const parsed = Papa.parse<Record<string,string>>(csv, { header: true, skipEmptyLines: true });
  if (!HEADERS.every(header => parsed.meta.fields?.includes(header))) return [];
  return parsed.data.filter(row => row.id && row.question && row.reference_value !== undefined).map(row => ({
    id: row.id, category: row.category, question: row.question, reference_value: row.reference_value, unit: row.unit,
    difficulty: row.difficulty, explanation: row.explanation, source: row.source, source_url: row.source_url, kind: row.kind || 'fact'
  }));
};
const toCsv = (questions: Question[]) => Papa.unparse(questions, { columns: HEADERS, quotes: true });
const newId = () => 'SM' + Date.now().toString(36).toUpperCase();

export default function Schaetzmeister({ onExit }: { onExit: () => void }) {
  const [questions, setQuestions] = useState<Question[]>(() => parseQuestions(questionCsv));
  const [teams, setTeams] = useState<Team[]>([{id:'team-1',name:'Team 1',total:0},{id:'team-2',name:'Team 2',total:0}]);
  const [stage, setStage] = useState<'setup'|'play'|'editor'>('setup');
  const [current, setCurrent] = useState<Question | null>(null);
  const [estimates, setEstimates] = useState<Estimate[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    let active = true;
    fetch('/api/schaetzmeister/questions').then(response => response.ok ? response.text() : Promise.reject()).then(csv => {
      if (active) { const loaded = parseQuestions(csv); if (loaded.length) setQuestions(loaded); }
    }).catch(() => { /* The bundled GitHub CSV is the offline/default source. */ });
    return () => { active = false; };
  }, []);

  const available = useMemo(() => questions.filter(q => categoryFilter === 'all' || q.category === categoryFilter), [questions, categoryFilter]);
  const leaderboard = [...teams].sort((a,b) => b.total-a.total);
  const completed = rounds.length;
  const allEntered = teams.length > 0 && estimates.length === teams.length && estimates.every(item => item.value.trim() !== '' && Number.isFinite(Number(item.value)));

  function addTeam() { setTeams(items => [...items, {id:'team-'+Date.now()+'-'+items.length,name:'Team '+(items.length+1),total:0}]); }
  function updateTeam(id:string, name:string) { setTeams(items => items.map(team => team.id===id?{...team,name}:team)); }
  function removeTeam(id:string) { if (teams.length <= 1) return; setTeams(items=>items.filter(team=>team.id!==id)); }
  function chooseQuestion(previousUsed = usedIds, roundHistory = rounds) {
    const pool = available.filter(q => !previousUsed.includes(q.id));
    const candidates = pool.length ? pool : available;
    if (!candidates.length) { setMessage('Für diese Auswahl sind keine Fragen vorhanden.'); return; }
    const categoryCounts = roundHistory.reduce<Record<string,number>>((acc,round)=>{acc[round.question.category]=(acc[round.question.category]||0)+1;return acc;},{});
    const difficultyCounts = roundHistory.reduce<Record<string,number>>((acc,round)=>{acc[round.question.difficulty]=(acc[round.question.difficulty]||0)+1;return acc;},{});
    const leastCategory = Math.min(...candidates.map(q=>categoryCounts[q.category]||0));
    const categoryPool = candidates.filter(q=>(categoryCounts[q.category]||0)===leastCategory);
    const leastDifficulty = Math.min(...categoryPool.map(q=>difficultyCounts[q.difficulty]||0));
    const balancedPool = categoryPool.filter(q=>(difficultyCounts[q.difficulty]||0)===leastDifficulty);
    const picked = balancedPool[Math.floor(Math.random()*balancedPool.length)];
    setCurrent(picked); setUsedIds(pool.length ? [...previousUsed,picked.id] : [picked.id]);
    setEstimates(teams.map(team=>({teamId:team.id,value:''}))); setRevealed(false); setMessage('');
  }
  function begin() { if (teams.length < 2) {setMessage('Bitte mindestens zwei Teams anlegen.');return;} if (!available.length) {setMessage('Keine Fragen für die gewählten Themen vorhanden.');return;} setRounds([]);setUsedIds([]);setTeams(items=>items.map(t=>({...t,total:0})));setStage('play');chooseQuestion([],[]); }
  function setEstimate(teamId:string,value:string) { setEstimates(items=>items.map(item=>item.teamId===teamId?{...item,value}:item)); }
  function reveal() {
    if (!current || !allEntered) return;
    const scored = scoreEstimates(estimates.map(item=>({teamId:item.teamId,value:Number(item.value)})),Number(current.reference_value));
    const result = scored.map(item=>({...item,value:Number(estimates.find(e=>e.teamId===item.teamId)?.value)}));
    setRounds(items=>[...items,{question:current,estimates:result}]);
    setTeams(items=>items.map(team=>({...team,total:team.total+(result.find(item=>item.teamId===team.id)?.points||0)})));
    setRevealed(true);
  }
  function nextRound() { chooseQuestion(); }
  function updateQuestion(id:string,field:keyof Question,value:string) { setQuestions(items=>items.map(q=>q.id===id?{...q,[field]:value}:q));setMessage('Nicht gespeicherte Änderungen'); }
  function addQuestion() { setQuestions(items=>[{id:newId(),category:'budget',question:'Neue Schätzfrage eingeben',reference_value:'0',unit:'Einheit',difficulty:'mittel',explanation:'',source:'',source_url:'',kind:'fact'},...items]);setMessage('Neue Frage angelegt – bitte Felder ausfüllen.'); }
  function deleteQuestion(id:string) { setQuestions(items=>items.filter(q=>q.id!==id));setMessage('Frage entfernt.'); }
  function downloadCsv() {
    const blob = new Blob([toCsv(questions)],{type:'text/csv;charset=utf-8'});
    const url = URL.createObjectURL(blob);const link = document.createElement('a');link.href=url;link.download='schaetzmeister-fragen.csv';link.click();URL.revokeObjectURL(url);
  }
  function importCsv(file?:File) {
    if (!file) return;
    file.text().then(text=>{const parsed=parseQuestions(text);if(!parsed.length)throw new Error('Die Datei enthält keine gültigen Fragen.');setQuestions(parsed);setMessage(parsed.length+' Fragen importiert. Bitte anschließend speichern.');}).catch(error=>setMessage(error instanceof Error?error.message:'Import fehlgeschlagen.'));
  }
  async function saveCsv() {
    const ids=questions.map(q=>q.id.trim());
    const duplicateIds=ids.some((id,index)=>!id||ids.indexOf(id)!==index);
    const invalid=questions.find(q=>!q.id.trim()||!q.question.trim()||!q.unit.trim()||!Number.isFinite(Number(q.reference_value)));
    if(duplicateIds){setMessage('Jede Frage benötigt eine eindeutige, nicht leere ID.');return;}
    if(invalid){setMessage('Bitte ID, Frage, Einheit und einen gültigen Zahlenwert für alle Fragen eintragen.');return;}
    const password=window.prompt('Bitte das Server-Kennwort für die Fragenverwaltung eingeben:');if(password===null)return;
    setSaving(true);setMessage('');
    try{
      const response=await fetch('/api/schaetzmeister/questions',{method:'PUT',headers:{'Content-Type':'application/json','Authorization':'Bearer '+password},body:JSON.stringify({csv:toCsv(questions)})});
      const result=await response.json();if(!response.ok)throw new Error(result.error||'Speichern fehlgeschlagen.');
      setMessage('CSV gespeichert und Webgames neu veröffentlicht.'); 
    }catch(error){setMessage(error instanceof Error?error.message:'Speichern fehlgeschlagen.');}
    finally{setSaving(false);}
  }
  const filteredQuestions=questions.filter(q=>!query.trim()||[q.id,q.category,q.question,q.source].join(' ').toLocaleLowerCase('de').includes(query.toLocaleLowerCase('de')));

  return <main className="shell schaetz-shell">
    <header className="topbar"><button className="back-button" onClick={stage==='setup'?onExit:()=>setStage('setup')}><ArrowLeft size={17}/>{stage==='setup'?'Zur Spieleübersicht':'Zur Vorbereitung'}</button><a className="brand" href="#" onClick={e=>e.preventDefault()}>webgames</a><span className="top-note"><Trophy size={15}/> Schätzmeister</span></header>
    {stage==='setup' && <section className="schaetz-layout">
      <div className="schaetz-intro"><div className="eyebrow">SCHÄTZRUNDE · TEAMWETTBEWERB</div><h1>Wer liegt<br/><span>am nächsten?</span></h1><p>Alle Teams schätzen dieselbe Zahl. Erst wenn alle Tipps eingetragen sind, wird die Auflösung gezeigt und die Punkte werden automatisch vergeben.</p>
        <div className="schaetz-summary"><strong>{questions.length}</strong><span>Fragen im Katalog</span><strong>{teams.length}</strong><span>Teams eingerichtet</span></div>
        <button className="subtle-button" onClick={()=>setStage('editor')}><Settings size={16}/> Fragen bearbeiten</button>
      </div>
      <section className="schaetz-panel">
        <div className="panel-heading"><div><div className="eyebrow">SPIELVORBEREITUNG</div><h2>Teams & Themen</h2></div><Users size={21}/></div>
        <div className="schaetz-team-list">{teams.map((team,index)=><div className="schaetz-team-row" key={team.id}><span>{index+1}</span><input aria-label={'Name von '+team.name} value={team.name} onChange={e=>updateTeam(team.id,e.target.value)}/><button className="icon-button" disabled={teams.length<=1} onClick={()=>removeTeam(team.id)} aria-label="Team entfernen"><X size={16}/></button></div>)}</div>
        <button className="subtle-button" onClick={addTeam}><Plus size={15}/> Team hinzufügen</button>
        <div className="panel-divider"/>
        <label className="schaetz-field">Themenauswahl<select value={categoryFilter} onChange={e=>setCategoryFilter(e.target.value)}><option value="all">Alle Themen – ausgewogen gemischt</option>{Object.entries(CATEGORIES).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <div className="schaetz-info"><Shuffle size={16}/> Zufällige Auswahl ohne Wiederholung bis alle Fragen des gewählten Bereichs gespielt wurden.</div>
        {message&&<p className="editor-error">{message}</p>}
        <button className="primary-button full" onClick={begin}>Spiel starten <Trophy size={16}/></button>
      </section>
    </section>}
    {stage==='play' && <section className="schaetz-play">
      <div className="schaetz-play-heading"><div><div className="eyebrow">SCHÄTZMEISTER · SPIELRUNDE</div><h1>Runde {completed+1}</h1></div><div className="schaetz-round-meta">{completed} Runden abgeschlossen <button className="subtle-button" onClick={()=>setStage('setup')}>Spiel beenden</button></div></div>
      <div className="schaetz-leaderboard">{leaderboard.map((team,index)=><div className="schaetz-score" key={team.id}><span>{index+1}. {team.name}</span><strong>{team.total}</strong><small>Punkte</small></div>)}</div>
      {current&&<><article className="schaetz-question-card"><div className="schaetz-question-meta"><span>{CATEGORIES[current.category]||current.category}</span><span>{DIFFICULTIES[current.difficulty]||current.difficulty}</span></div><h2>{current.question}</h2><p>Deine Schätzung in <strong>{current.unit}</strong></p></article>
      <aside className="schaetz-info-card" aria-label="Informationen zur Frage"><div className="schaetz-info-heading"><strong>Info</strong><span>{current.kind==='fiction'?'Fiktive Modellannahme':'Datengrundlage'}</span></div><p>{current.kind==='fiction'?'Diese Frage ist eine fiktive Schätzfrage. Der Referenzwert ist eine Spielannahme und keine amtlich erhobene Kennzahl.':current.source||'Für diese Frage ist keine Quelle hinterlegt.'}</p>{current.source_url&&<a href={current.source_url} target="_blank" rel="noreferrer">Quelle und Bezugsdaten öffnen ↗</a>}</aside>
      {!revealed?<section className="schaetz-estimates"><h2>Schätzungen erfassen</h2><div className="schaetz-estimate-grid">{teams.map(team=><label className="schaetz-estimate" key={team.id}><span>{team.name}</span><div><input type="number" step="any" value={estimates.find(item=>item.teamId===team.id)?.value??''} onChange={e=>setEstimate(team.id,e.target.value)} placeholder="Zahl eingeben"/><small>{current.unit}</small></div></label>)}</div><button className="primary-button full" disabled={!allEntered} onClick={reveal}>Alle Tipps abschließen & aufdecken</button></section>
      :<section className="schaetz-reveal"><div className="eyebrow">DIE AUFLÖSUNG</div><strong className="schaetz-reference">{Number(current.reference_value).toLocaleString('de-DE',{maximumFractionDigits:4})} <small>{current.unit}</small></strong><p>{current.explanation}</p><div className="schaetz-results">{[...rounds[rounds.length-1].estimates].sort((a,b)=>a.rank-b.rank).map(item=><div className="schaetz-result-row" key={item.teamId}><span>{teams.find(t=>t.id===item.teamId)?.name}</span><span>{item.value.toLocaleString('de-DE')} {current.unit}</span><strong>{item.deviation.toLocaleString('de-DE',{maximumFractionDigits:2})}{Number(current.reference_value)===0?' absolute Abweichung':'% Abweichung'}</strong><b>+{item.points}</b></div>)}</div><div className="schaetz-source"><strong>{current.kind==='fiction'?'Fiktive Schätzfrage':'Quelle'}:</strong> {current.source} {current.source_url&&<a href={current.source_url} target="_blank" rel="noreferrer">Quelle öffnen ↗</a>}</div><button className="primary-button full" onClick={nextRound}>Nächste Schätzfrage <ArrowLeft size={16}/></button></section>}</>}
      <div className="schaetz-history"><h2>Bisherige Runden</h2>{rounds.map((round,index)=><div key={round.question.id}><span>Runde {index+1}</span><strong>{round.question.question}</strong><small>{round.question.reference_value} {round.question.unit}</small></div>)}</div>
    </section>}
    {stage==='editor' && <section className="schaetz-editor">
      <div className="editor-heading"><div><div className="eyebrow">FRAGENKATALOG · CSV</div><h1>Fragen <span>bearbeiten.</span></h1><p>Fragen direkt in der Weboberfläche pflegen, als CSV exportieren oder eine CSV importieren. Das Speichern auf dem Server erfordert das Administrationskennwort.</p></div><button className="subtle-button" onClick={()=>setStage('setup')}><ArrowLeft size={16}/> Zurück</button></div>
      <div className="editor-toolbar"><label className="editor-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Fragen suchen …"/></label><span className="muted">{filteredQuestions.length} von {questions.length} Fragen</span><button className="subtle-button" onClick={addQuestion}><Plus size={15}/> Neue Frage</button><button className="subtle-button" onClick={downloadCsv}><Download size={15}/> CSV exportieren</button><label className="subtle-button"><FileUp size={15}/> CSV importieren<input type="file" accept=".csv,text/csv" hidden onChange={e=>importCsv(e.target.files?.[0])}/></label><button className="primary-button" disabled={saving} onClick={saveCsv}><Save size={15}/>{saving?'Speichere …':'Auf Server speichern'}</button></div>
      {message&&<p className={message.includes('gespeichert')?'editor-success':'editor-error'}>{message}</p>}
      <div className="schaetz-question-list">{filteredQuestions.map(q=><article className="schaetz-question-edit" key={q.id}><div className="schaetz-edit-head"><span>{q.id}</span><button className="icon-button" onClick={()=>deleteQuestion(q.id)} aria-label="Frage löschen"><X size={16}/></button></div><div className="schaetz-edit-grid">
        <label>ID<input value={q.id} onChange={e=>updateQuestion(q.id,'id',e.target.value)}/></label>
        <label>Thema<select value={q.category} onChange={e=>updateQuestion(q.id,'category',e.target.value)}>{Object.entries(CATEGORIES).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
        <label className="wide">Frage<textarea value={q.question} onChange={e=>updateQuestion(q.id,'question',e.target.value)}/></label>
        <label>Referenzwert<input type="number" step="any" value={q.reference_value} onChange={e=>updateQuestion(q.id,'reference_value',e.target.value)}/></label>
        <label>Einheit<input value={q.unit} onChange={e=>updateQuestion(q.id,'unit',e.target.value)}/></label>
        <label>Schwierigkeit<select value={q.difficulty} onChange={e=>updateQuestion(q.id,'difficulty',e.target.value)}><option value="leicht">Leicht</option><option value="mittel">Mittel</option><option value="schwer">Schwer</option></select></label>
        <label>Art<select value={q.kind} onChange={e=>updateQuestion(q.id,'kind',e.target.value)}><option value="fact">Faktenfrage</option><option value="fiction">Fiktive Spaßfrage</option></select></label>
        <label className="wide">Erklärung<textarea value={q.explanation} onChange={e=>updateQuestion(q.id,'explanation',e.target.value)}/></label>
        <label>Quelle<input value={q.source} onChange={e=>updateQuestion(q.id,'source',e.target.value)}/></label>
        <label>Quellen-URL<input value={q.source_url} onChange={e=>updateQuestion(q.id,'source_url',e.target.value)}/></label>
      </div></article>)}</div>
      <div className="editor-bottom"><button className="subtle-button" onClick={()=>setStage('setup')}>Zurück zur Vorbereitung</button><button className="primary-button" onClick={saveCsv} disabled={saving}><Save size={15}/> Auf Server speichern</button></div>
    </section>}
  </main>;
}
