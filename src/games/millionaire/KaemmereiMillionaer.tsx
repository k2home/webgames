import { useMemo, useState } from 'react';
import { Award, Check, ChevronRight, CircleHelp, Coins, Lightbulb, Phone, RotateCcw, Shield, Sparkles, Users, X } from 'lucide-react';
import type { GeneratedQuestion } from './questions';
import { getRandomQuestions } from './questions';

type Props = { onExit?: () => void };

const PRIZES = [50, 100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 500000, 1000000];
const LETTERS = ['A', 'B', 'C', 'D'];
type Joker = 'fifty' | 'audience' | 'expert';

const money = (value: number) => value.toLocaleString('de-DE') + ' €';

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

  const question = questions[current];
  const prize = PRIZES[current] ?? 0;
  const secured = score >= 15 ? PRIZES[14] : score >= 10 ? PRIZES[9] : score >= 5 ? PRIZES[4] : 0;
  const safePrize = current >= 10 ? PRIZES[9] : current >= 5 ? PRIZES[4] : 0;
  const displaySecured = Math.max(secured, safePrize);
  const progress = started ? ((current + (revealed ? 1 : 0)) / 15) * 100 : 0;
  const ladder = useMemo(() => PRIZES.map((amount, index) => ({ amount, index })), []);

  const startGame = () => {
    if (!playerName.trim()) return;
    setQuestions(getRandomQuestions(15));
    setCurrent(0);
    setSelected(null);
    setRevealed(false);
    setScore(0);
    setUsedJokers([]);
    setHiddenOptions([]);
    setAudience(null);
    setExpertHint(false);
    setQuitEarly(false);
    setFinished(false);
    setStarted(true);
  };

  const answerQuestion = (index: number) => {
    if (selected !== null || revealed || hiddenOptions.includes(index)) return;
    setSelected(index);
    window.setTimeout(() => {
      setRevealed(true);
      if (index === question.correct) setScore(value => value + 1);
    }, 850);
  };

  const advance = () => {
    if (!revealed || selected !== question.correct) {
      setFinished(true);
      return;
    }
    if (current === 14) {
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
    if (joker === 'fifty') {
      const wrong = question.options.map((_, index) => index).filter(index => index !== question.correct);
      const shuffledWrong = [...wrong].sort(() => Math.random() - 0.5);
      setHiddenOptions(shuffledWrong.slice(0, 2));
    } else if (joker === 'audience') {
      const correctShare = 48 + Math.floor(Math.random() * 33);
      const remaining = 100 - correctShare;
      const weights = [1, 1, 1].map(() => 1 + Math.random() * 2);
      const total = weights.reduce((sum, weight) => sum + weight, 0);
      const votes = [0, 0, 0].map((_, index) => Math.floor(remaining * weights[index] / total));
      votes[2] += remaining - votes.reduce((sum, value) => sum + value, 0);
      const result = [0, 0, 0, 0];
      result[question.correct] = correctShare;
      let wrongIndex = 0;
      result.forEach((_, index) => {
        if (index !== question.correct) result[index] = votes[wrongIndex++];
      });
      setAudience(result);
    } else {
      setExpertHint(true);
    }
  };

  const cashOut = () => {
    setQuitEarly(true);
    setFinished(true);
  };

  const won = score === 15;
  const lost = revealed && selected !== question?.correct;
  const finalPrize = won ? PRIZES[14] : quitEarly ? (current === 0 ? 0 : PRIZES[current - 1]) : displaySecured;
  const resultLabel = won ? 'Millionär!' : quitEarly ? 'Du hast rechtzeitig aufgehört.' : lost ? 'Leider falsch beantwortet.' : 'Runde beendet';

  return (
    <div className="km-shell">
      <style>{`
        .km-shell{--gold:#e8bd62;--gold2:#f8df9b;--ink:#101522;--panel:#192235;--panel2:#222e45;--muted:#aab5c8;--green:#43c58a;color:#f7f4ec;background:radial-gradient(ellipse at 50% -20%,#344568 0%,#151e30 48%,#0d1320 100%);border:1px solid #3c4960;border-radius:22px;padding:clamp(14px,3vw,30px);max-width:1120px;margin:0 auto;min-height:640px;box-shadow:0 24px 80px #05091488;font-family:Inter,system-ui,sans-serif}
        .km-shell *{box-sizing:border-box}.km-top{display:flex;align-items:center;justify-content:space-between;gap:12px;border-bottom:1px solid #ffffff18;padding-bottom:16px;margin-bottom:20px}.km-brand{font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--gold);font-size:clamp(12px,2vw,15px)}.km-sub{color:var(--muted);font-size:12px;margin-top:4px}.km-pill{border:1px solid #e8bd6255;border-radius:999px;padding:8px 12px;color:var(--gold2);font-size:12px;font-weight:700}
        .km-start{max-width:650px;margin:44px auto;text-align:center}.km-emblem{width:88px;height:88px;border-radius:50%;margin:0 auto 20px;display:grid;place-items:center;background:linear-gradient(145deg,#ffe4a0,#bb842d);color:#182033;box-shadow:0 0 0 8px #e8bd6218,0 12px 40px #0006}.km-title{font-size:clamp(32px,6vw,54px);line-height:1.04;margin:0 0 12px;letter-spacing:-.04em}.km-lead{color:var(--muted);line-height:1.6;max-width:520px;margin:0 auto 28px}.km-input{width:min(100%,360px);padding:14px 16px;border:1px solid #64718a;border-radius:12px;background:#111a2a;color:#fff;font-size:16px;outline:none}.km-input:focus{border-color:var(--gold);box-shadow:0 0 0 3px #e8bd6225}.km-btn{border:0;border-radius:12px;padding:13px 20px;font-weight:800;font-size:14px;cursor:pointer;transition:transform .15s,filter .15s}.km-btn:hover:not(:disabled){transform:translateY(-2px);filter:brightness(1.08)}.km-btn:disabled{opacity:.42;cursor:not-allowed}.km-primary{background:linear-gradient(135deg,#ffe5a2,#d4a449);color:#171d2a;box-shadow:0 8px 24px #d4a44933}.km-secondary{background:#ffffff12;border:1px solid #ffffff24;color:#e9edf5}.km-danger{background:#8e3945;color:white}.km-startbtn{margin-top:16px;min-width:220px}.km-facts{display:flex;justify-content:center;flex-wrap:wrap;gap:9px;margin-top:26px}.km-facts span{background:#ffffff0b;border:1px solid #ffffff17;border-radius:999px;padding:8px 12px;color:#c5ccda;font-size:12px}
        .km-layout{display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:18px}.km-main{min-width:0}.km-status{display:flex;justify-content:space-between;gap:10px;align-items:center;color:var(--muted);font-size:13px;margin-bottom:14px}.km-progress{height:5px;background:#ffffff16;border-radius:99px;overflow:hidden;margin-bottom:22px}.km-progress>span{display:block;height:100%;background:linear-gradient(90deg,#bd8735,#ffe6a3);transition:width .35s}.km-card{background:linear-gradient(145deg,#f9f4e9,#e9dfcd);color:#172033;border:1px solid #f4d28a;border-radius:18px;padding:clamp(18px,3vw,28px);box-shadow:0 16px 38px #0003}.km-meta{display:flex;justify-content:space-between;gap:10px;align-items:center;color:#79643e;font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:.06em}.km-question{font-size:clamp(20px,3vw,29px);line-height:1.35;margin:22px 0 24px;font-weight:800;letter-spacing:-.02em}.km-options{display:grid;grid-template-columns:1fr 1fr;gap:12px}.km-option{min-height:68px;display:flex;align-items:center;text-align:left;gap:12px;padding:13px 15px;border-radius:12px;border:1px solid #c9bda9;background:#fffdf8;color:#182238;font-weight:650;font-size:15px;cursor:pointer;transition:all .16s}.km-option:hover:not(:disabled){border-color:#b7832f;background:#fff8e8;transform:translateY(-1px)}.km-option:disabled{cursor:default}.km-letter{width:30px;height:30px;flex:0 0 30px;border-radius:50%;display:grid;place-items:center;background:#e9dfcd;color:#80602d;font-size:12px;font-weight:900}.km-option.selected{border:2px solid #d29b3d;background:#fff0c8}.km-option.correct{border:2px solid #2a9c6a;background:#d9f4e7}.km-option.wrong{border:2px solid #d04c55;background:#fde1e1}.km-option.hidden{visibility:hidden}.km-feedback{margin-top:18px;padding:14px 16px;border-radius:12px;background:#e9e1d3;color:#263047;line-height:1.5}.km-feedback.good{background:#d9f4e7}.km-feedback.bad{background:#fde1e1}.km-hint{margin-top:12px;padding:12px;border-radius:10px;background:#fff4d8;color:#644b20;font-size:13px}.km-side{background:#111a2a99;border:1px solid #ffffff17;border-radius:16px;padding:14px;height:max-content}.km-sidehead{font-size:12px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);font-weight:800;margin:2px 0 10px}.km-rung{display:flex;justify-content:space-between;align-items:center;padding:7px 9px;border-radius:7px;font-size:12px;color:#bdc6d5}.km-rung.current{background:#e8bd62;color:#172033;font-weight:900}.km-rung.safe{color:#f4d78e}.km-jokers{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 16px}.km-joker{display:flex;align-items:center;gap:7px;background:#26344c;color:#f3e7c7;border:1px solid #d5ad5b66;border-radius:10px;padding:10px 12px;font-size:12px;font-weight:800;cursor:pointer}.km-joker:disabled{opacity:.35;cursor:not-allowed}.km-audience{display:flex;gap:8px;align-items:end;height:86px;margin-top:10px}.km-vote{flex:1;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:4px;font-size:11px;color:#4b5364}.km-votebar{width:100%;max-width:44px;background:linear-gradient(#e9c66e,#bb8431);border-radius:5px 5px 0 0;min-height:4px}.km-controls{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:18px}.km-final{max-width:650px;margin:45px auto;text-align:center}.km-finalvalue{font-size:clamp(32px,7vw,58px);font-weight:950;color:var(--gold2);margin:14px 0}.km-finalcard{background:#ffffff0b;border:1px solid #e8bd6255;border-radius:18px;padding:24px;margin:24px 0}.km-small{color:var(--muted);font-size:12px;line-height:1.5}.km-safety{color:#f1d38b;font-size:11px;font-weight:800}.km-exit{background:transparent;color:#9da9bb;border:0;cursor:pointer;font-size:12px}@media(max-width:760px){.km-layout{grid-template-columns:1fr}.km-side{order:-1}.km-ladder{display:grid;grid-template-columns:repeat(5,1fr);gap:3px}.km-rung{justify-content:center;padding:6px 2px;font-size:10px}.km-sidehead{margin-bottom:6px}.km-options{grid-template-columns:1fr}.km-option{min-height:58px}.km-top{align-items:flex-start}.km-controls .km-btn{flex:1}.km-shell{border-radius:14px;min-height:0}}@media(prefers-reduced-motion:reduce){.km-shell *{transition:none!important;animation:none!important}}
      `}</style>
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
          <p className="km-small" style={{marginTop:20}}>Die Fragen werden bei jedem Start neu zusammengestellt. Die Antwortpositionen wechseln zufällig.</p>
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
          <div className="km-controls" style={{justifyContent:'center'}}>
            <button className="km-btn km-primary" onClick={startGame}><RotateCcw size={16} style={{verticalAlign:'middle',marginRight:7}}/>Noch einmal spielen</button>
            {onExit && <button className="km-btn km-secondary" onClick={onExit}>Spiel verlassen</button>}
          </div>
        </section>
      ) : question ? (
        <div className="km-layout">
          <main className="km-main">
            <div className="km-status"><span>Spieler: <strong style={{color:'#f5d992'}}>{playerName}</strong></span><span>Frage {current+1} / 15</span></div>
            <div className="km-progress"><span style={{width:progress+'%'}}/></div>
            <div className="km-jokers">
              <button className="km-joker" disabled={usedJokers.includes('fifty')||selected!==null} onClick={()=>useJoker('fifty')}><Shield size={16}/> 50:50 {usedJokers.includes('fifty')?'✓':''}</button>
              <button className="km-joker" disabled={usedJokers.includes('audience')||selected!==null} onClick={()=>useJoker('audience')}><Users size={16}/> Publikum {usedJokers.includes('audience')?'✓':''}</button>
              <button className="km-joker" disabled={usedJokers.includes('expert')||selected!==null} onClick={()=>useJoker('expert')}><Phone size={16}/> Expertenrat {usedJokers.includes('expert')?'✓':''}</button>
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
              {audience && <div className="km-hint"><strong>Publikumsabstimmung (simuliert)</strong><div className="km-audience">{audience.map((vote,index)=><div className="km-vote" key={index}><span>{vote}%</span><div className="km-votebar" style={{height:vote+'%'}}/><strong>{LETTERS[index]}</strong></div>)}</div></div>}
              {revealed && <div className={'km-feedback '+(selected===question.correct?'good':'bad')}><strong>{selected===question.correct?'Richtig!':'Leider falsch.'}</strong> {question.explanation}{selected!==question.correct&&<div style={{marginTop:8,fontWeight:800}}>Richtige Antwort: {LETTERS[question.correct]}. {question.options[question.correct]}</div>}</div>}
              <div className="km-controls">
                <span className="km-safety"><Shield size={14} style={{verticalAlign:'middle',marginRight:5}}/>Sicher: {money(current>=10?16000:current>=5?500:0)}</span>
                {revealed ? <button className="km-btn km-primary" onClick={advance}>{selected===question.correct&&current<14?'Nächste Frage':'Ergebnis anzeigen'} <ChevronRight size={16} style={{verticalAlign:'middle'}}/></button> : <button className="km-btn km-secondary" onClick={cashOut} disabled={selected!==null}><Coins size={16} style={{verticalAlign:'middle',marginRight:6}}/>Ausstieg mit {money(current===0?0:PRIZES[current-1])}</button>}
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
