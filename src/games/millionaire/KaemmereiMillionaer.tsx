import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Check, ChevronRight, Coins, Lightbulb, Phone, RotateCcw, Shield, Sparkles, Users, X } from 'lucide-react';
import type { GeneratedQuestion } from './questions';
import { getRandomQuestions } from './questions';
import './millionaire.css';

type Props = { onExit?: () => void };

const PRIZES = [50, 100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 500000, 1000000];
const LETTERS = ['A', 'B', 'C', 'D'];
type Joker = 'fifty' | 'audience' | 'expert';

const money = (value: number) => value.toLocaleString('de-DE') + ' €';

// Merkt sich die letzten Fragennummern, damit über Runden hinweg keine
// Frage direkt wiederholt wird. LocalStorage ist optional (Privacy-Modus).
const SEEN_KEY = 'webgames-millionaire-seen';
const SEEN_LIMIT = 60;

const readSeen = (): number[] => {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeSeen = (numbers: number[]) => {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(numbers.slice(-SEEN_LIMIT)));
  } catch {
    // LocalStorage nicht verfügbar – Gedächtnis ist nur ein Komfort-Feature.
  }
};

export default function KaemmereiQuiz({ onExit }: Props) {
  const [playerName, setPlayerName] = useState('');
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [usedJokers, setUsedJokers] = useState<Joker[]>([]);
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [audience, setAudience] = useState<number[] | null>(null);
  const [expertHint, setExpertHint] = useState(false);
  const [quitEarly, setQuitEarly] = useState(false);
  const [wonGame, setWonGame] = useState(false);
  const [jokerLog, setJokerLog] = useState<{ joker: Joker; questionNumber: number }[]>([]);
  const revealTimer = useRef<number | null>(null);

  const clearRevealTimer = () => {
    if (revealTimer.current !== null) {
      window.clearTimeout(revealTimer.current);
      revealTimer.current = null;
    }
  };

  useEffect(() => () => clearRevealTimer(), []);

  const question = questions[current];
  const prize = PRIZES[current] ?? 0;
  const secured = score >= 15 ? PRIZES[14] : score >= 10 ? PRIZES[9] : score >= 5 ? PRIZES[4] : 0;
  const safePrize = current >= 10 ? PRIZES[9] : current >= 5 ? PRIZES[4] : 0;
  const displaySecured = Math.max(secured, safePrize);
  const progress = started ? ((current + (revealed ? 1 : 0)) / 15) * 100 : 0;
  const ladder = useMemo(() => PRIZES.map((amount, index) => ({ amount, index })), []);

  const startGame = () => {
    if (!playerName.trim()) return;
    clearRevealTimer();
    const seen = readSeen();
    const round = getRandomQuestions(15, seen);
    writeSeen([...seen, ...round.map(item => item.questionNumber)]);
    setQuestions(round);
    setCurrent(0);
    setSelected(null);
    setRevealed(false);
    setScore(0);
    setUsedJokers([]);
    setHiddenOptions([]);
    setAudience(null);
    setExpertHint(false);
    setQuitEarly(false);
    setWonGame(false);
    setJokerLog([]);
    setFinished(false);
    setStarted(true);
  };

  const answerQuestion = (index: number) => {
    if (selected !== null || revealed || hiddenOptions.includes(index)) return;
    setSelected(index);
    clearRevealTimer();
    revealTimer.current = window.setTimeout(() => {
      revealTimer.current = null;
      setRevealed(true);
      if (index === question.correct) setScore(value => value + 1);
    }, 850);
  };

  const advance = () => {
    clearRevealTimer();
    if (!revealed || selected !== question.correct) {
      setFinished(true);
      return;
    }
    if (current === 14) {
      setWonGame(true);
      setFinished(true);
      return;
    }
    setCurrent(value => value + 1);
    setSelected(null);
    setRevealed(false);
    setHiddenOptions([]);
    setAudience(null);
    setExpertHint(false);
  };

  const useJoker = (joker: Joker) => {
    if (usedJokers.includes(joker) || selected !== null || revealed || !question) return;
    setUsedJokers(value => [...value, joker]);
    setJokerLog(value => [...value, { joker, questionNumber: question.questionNumber }]);
    if (joker === 'fifty') {
      const wrong = question.options.map((_, index) => index).filter(index => index !== question.correct);
      const shuffledWrong = [...wrong].sort(() => Math.random() - 0.5);
      setHiddenOptions(shuffledWrong.slice(0, 2));
    } else if (joker === 'audience') {
      // Die simulierte Abstimmung erfasst nur die noch sichtbaren Optionen,
      // damit sie nach einem 50:50 nicht ausgeblendete Antworten zeigt.
      const visible = question.options.map((_, index) => index).filter(index => !hiddenOptions.includes(index));
      const wrongVisible = visible.filter(index => index !== question.correct);
      const correctShare = 48 + Math.floor(Math.random() * 33);
      const remaining = 100 - correctShare;
      const weights = wrongVisible.map(() => 1 + Math.random() * 2);
      const total = weights.reduce((sum, weight) => sum + weight, 0);
      const votes = wrongVisible.map((_, index) => Math.max(1, Math.floor(remaining * weights[index] / total)));
      let leftover = remaining - votes.reduce((sum, value) => sum + value, 0);
      for (let i = 0; leftover > 0; i = (i + 1) % votes.length) {
        votes[i]++;
        leftover--;
      }
      const result = [0, 0, 0, 0];
      result[question.correct] = correctShare;
      wrongVisible.forEach((optionIndex, index) => {
        result[optionIndex] = votes[index];
      });
      setAudience(result);
    } else {
      setExpertHint(true);
    }
  };

  const cashOut = () => {
    if (current === 0) return;
    setQuitEarly(true);
    setFinished(true);
  };

  // Tastatur: 1–4 wählen eine Antwort, Enter löst auf bzw. geht weiter.
  useEffect(() => {
    if (!started || finished || !question) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key >= '1' && event.key <= '4') {
        const index = Number(event.key) - 1;
        if (!hiddenOptions.includes(index)) answerQuestion(index);
      } else if (event.key === 'Enter' && revealed) {
        advance();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const won = wonGame;
  const lost = revealed && selected !== question?.correct;
  const finalPrize = won ? PRIZES[14] : quitEarly ? (current === 0 ? 0 : PRIZES[current - 1]) : displaySecured;
  const resultLabel = won ? 'Millionär!' : quitEarly ? 'Du hast rechtzeitig aufgehört.' : lost ? 'Leider falsch beantwortet.' : 'Runde beendet';

  return (
    <div className="km-shell">
      <div className="km-top">
        <div><div className="km-brand">★ Kämmerei-Millionär</div><div className="km-sub">Das große Wissensquiz</div></div>
        <div className="km-pill">15 Fragen · 1 Million €</div>
      </div>

      {!started ? (
        <section className="km-start">
          <div className="km-emblem"><Award size={46}/></div>
          <h1 className="km-title">Bist du bereit für die Million?</h1>
          <p className="km-lead">15 Fragen, vier Antwortmöglichkeiten und drei Joker. Mit jeder richtigen Antwort steigst du auf der Gewinnleiter – aber Vorsicht: Eine falsche Antwort kann dich weit zurückwerfen.</p>
          <label htmlFor="km-player" style={{display:'block',fontSize:13,fontWeight:800,color:'#e8bd62',marginBottom:8}}>DEIN NAME</label>
          <input id="km-player" className="km-input" value={playerName} onChange={event=>setPlayerName(event.target.value)} onKeyDown={event=>{if(event.key==='Enter')startGame();}} placeholder="Name eingeben"/>
          <div><button className="km-btn km-primary km-startbtn" onClick={startGame} disabled={!playerName.trim()}><Sparkles size={17} style={{verticalAlign:'middle',marginRight:8}}/>Quiz starten</button></div>
          <div className="km-facts"><span>15 aufsteigende Fragen</span><span>Sicherheitsstufen bei 500 € und 16.000 €</span><span>3 einmalige Joker</span></div>
          <p className="km-small" style={{marginTop:20}}>Die Fragen werden bei jedem Start neu zusammengestellt. Die Antwortpositionen wechseln zufällig. Fragen aus den letzten Runden werden dabei bevorzugt vermieden (gespeichert in diesem Browser).</p>
        </section>
      ) : finished ? (
        <section className="km-final">
          <div className="km-emblem"><Award size={46}/></div>
          <div className="km-brand">SPIEL BEENDET</div>
          <h1 className="km-title">{resultLabel}</h1>
          <p className="km-lead">{playerName}, du hast {score} von 15 Fragen richtig beantwortet.</p>
          <div className="km-finalcard">
            <div className="km-small">DEIN GEWINN</div>
            <div className="km-finalvalue">{money(finalPrize)}</div>
            <div className="km-small">{won ? 'Alle 15 Fragen richtig – die Million gehört dir!' : quitEarly ? 'Du nimmst den Betrag der zuletzt abgeschlossenen Frage mit.' : 'Gesichert ist der Betrag deiner zuletzt erreichten Sicherheitsstufe.'}</div>
          </div>
          {lost && question && (
            <div className="km-card" style={{marginTop:18,maxWidth:720,marginInline:'auto'}}>
              <div className="km-meta"><span>Deine letzte Frage · {question.category}</span><span>Schwierigkeit {question.difficultyLevel} / 5</span></div>
              <h2 className="km-question" style={{fontSize:'clamp(16px,2.4vw,22px)',margin:'12px 0 16px'}}>{question.text}</h2>
              <div className="km-options">
                {question.options.map((option,index)=><div key={index} className={'km-option '+(index===question.correct?'correct':'')+' '+(index===selected&&index!==question.correct?'wrong':'')} style={{cursor:'default'}}><span className="km-letter">{LETTERS[index]}</span><span>{option}</span>{index===question.correct&&<Check size={18} color="#168353"/>}{index===selected&&index!==question.correct&&<X size={18} color="#c13e48"/>}</div>)}
              </div>
              <div className="km-feedback" aria-live="polite" role="status"><strong>Richtige Antwort: {LETTERS[question.correct]}. {question.options[question.correct]}</strong> {question.explanation}</div>
            </div>
          )}
          {jokerLog.length > 0 && (
            <div className="km-finalcard" style={{marginTop:18,maxWidth:720,marginInline:'auto'}}>
              <div className="km-small">EINGESETZTE JOKER</div>
              <div className="km-small" style={{marginTop:6}}>
                {jokerLog.map((entry,index)=><span key={index} style={{marginRight:12}}>{entry.joker==='fifty'?'50:50':entry.joker==='audience'?'Publikum':'Expertenrat'} bei Frage {entry.questionNumber}</span>)}
              </div>
            </div>
          )}
          <div className="km-controls" style={{justifyContent:'center'}}>
            <button className="km-btn km-primary" onClick={startGame}><RotateCcw size={16} style={{verticalAlign:'middle',marginRight:7}}/>Noch einmal spielen</button>
            {onExit && <button className="km-btn km-secondary" onClick={onExit}>Spiel verlassen</button>}
          </div>
        </section>
      ) : question ? (
        <div className="km-layout">
          <main className="km-main">
            <div className="km-status"><span>Spieler: <strong style={{color:'#f5d992'}}>{playerName}</strong></span><span>Frage {current+1} / 15</span></div>
            <div className="km-progress" role="progressbar" aria-label={`Fortschritt: Frage ${current+1} von 15`} aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}><span style={{width:progress+'%'}}/></div>
            <div className="km-jokers" role="group" aria-label="Joker">
              <button className="km-joker" disabled={usedJokers.includes('fifty')||selected!==null} onClick={()=>useJoker('fifty')} aria-label={`50:50-Joker${usedJokers.includes('fifty')?', bereits genutzt':''}`}><Shield size={16} aria-hidden="true"/> 50:50 {usedJokers.includes('fifty')?'✓':''}</button>
              <button className="km-joker" disabled={usedJokers.includes('audience')||selected!==null} onClick={()=>useJoker('audience')} aria-label={`Publikumsjoker${usedJokers.includes('audience')?', bereits genutzt':''}`}><Users size={16} aria-hidden="true"/> Publikum {usedJokers.includes('audience')?'✓':''}</button>
              <button className="km-joker" disabled={usedJokers.includes('expert')||selected!==null} onClick={()=>useJoker('expert')} aria-label={`Expertenrat${usedJokers.includes('expert')?', bereits genutzt':''}`}><Phone size={16} aria-hidden="true"/> Expertenrat {usedJokers.includes('expert')?'✓':''}</button>
            </div>
            <section className="km-card">
              <div className="km-meta"><span>{question.category}</span><span>Schwierigkeit {question.difficultyLevel} / 5</span></div>
              <h2 className="km-question">{question.text}</h2>
              <div className="km-options">
                {question.options.map((option,index)=>{
                  const isCorrect = revealed && index===question.correct;
                  const isWrong = revealed && selected===index && index!==question.correct;
                  const classes = ['km-option',selected===index?'selected':'',isCorrect?'correct':'',isWrong?'wrong':'',hiddenOptions.includes(index)?'hidden':''].filter(Boolean).join(' ');
                  return <button key={index} className={classes} disabled={selected!==null||hiddenOptions.includes(index)} onClick={()=>answerQuestion(index)}><span className="km-letter">{LETTERS[index]}</span><span>{option}</span>{isCorrect&&<Check size={18} color="#168353"/>}{isWrong&&<X size={18} color="#c13e48"/>}</button>;
                })}
              </div>
              {expertHint && !revealed && <div className="km-hint"><Lightbulb size={15} style={{verticalAlign:'middle',marginRight:6}}/>Expertenhinweis: {question.hint}</div>}
              {audience && <div className="km-hint"><strong>Publikumsabstimmung (simuliert)</strong><div className="km-audience">{audience.map((vote,index)=>hiddenOptions.includes(index)?null:<div className="km-vote" key={index} role="img" aria-label={`Option ${LETTERS[index]}: ${vote} Prozent der Stimmen`}><span>{vote}%</span><div className="km-votebar" style={{height:vote+'%'}} aria-hidden="true"/><strong>{LETTERS[index]}</strong></div>)}</div></div>}
              {revealed && <div className={'km-feedback '+(selected===question.correct?'good':'bad')} aria-live="polite" role="status"><strong>{selected===question.correct?'Richtig!':'Leider falsch.'}</strong> {question.explanation}{selected!==question.correct&&<div style={{marginTop:8,fontWeight:800}}>Richtige Antwort: {LETTERS[question.correct]}. {question.options[question.correct]}</div>}</div>}
              <div className="km-controls">
                <span className="km-safety"><Shield size={14} style={{verticalAlign:'middle',marginRight:5}}/>Sicher: {money(current>=10?16000:current>=5?500:0)}</span>
                {revealed ? <button className="km-btn km-primary" onClick={advance}>{selected===question.correct&&current<14?'Nächste Frage':'Ergebnis anzeigen'} <ChevronRight size={16} style={{verticalAlign:'middle'}}/></button> : <button className="km-btn km-secondary" onClick={cashOut} disabled={selected!==null||current===0}><Coins size={16} style={{verticalAlign:'middle',marginRight:6}}/>{current===0?'Ausstieg erst ab Frage 2 möglich':'Ausstieg mit '+money(PRIZES[current-1])}</button>}
              </div>
            </section>
          </main>
          <aside className="km-side">
            <div className="km-sidehead">Gewinnleiter</div>
            <div className="km-ladder">{ladder.slice().reverse().map(({amount,index})=><div key={index} className={'km-rung '+(index===current?'current':'')+([4,9].includes(index)?' safe':'')}><span>{index+1}.</span><span>{money(amount)}</span></div>)}</div>
            <p className="km-small" style={{marginTop:12}}><span className="km-safety">★ Sicherheitsstufen:</span><br/>500 € nach Frage 5<br/>16.000 € nach Frage 10</p>
            <div style={{borderTop:'1px solid #ffffff18',marginTop:12,paddingTop:12}}><div className="km-sidehead">Dein Punktestand</div><div style={{fontSize:26,fontWeight:900,color:'#f2d48e'}}>{score} <span style={{fontSize:12,color:'#aab5c8',fontWeight:500}}>/ 15 richtig</span></div></div>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
