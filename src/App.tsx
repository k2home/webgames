import { lazy, Suspense, useEffect, useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Gamepad2, RefreshCw, Sparkles, UploadCloud, Users, X } from 'lucide-react';
import GameFramework from './games/framework/GameFramework';
import { newGames, type GameDefinition, type GameId } from './games/framework/gameDefinitions';

const TabuGame = lazy(() => import('./games/tabu/TabuGame'));
const Schaetzmeister = lazy(() => import('./games/schaetzmeister/Schaetzmeister'));
const KaemmereiBuzzer = lazy(() => import('./games/buzzer/KaemmereiBuzzer'));
const KaemmereiMillionaer = lazy(() => import('./games/millionaire/KaemmereiMillionaer'));
const KaemmereiKrakel = lazy(() => import('./games/krakel/KaemmereiKrakel'));
const MissionHaushaltsrettung = lazy(() => import('./games/mission/MissionHaushaltsrettung'));
const HundertKaemmereimitarbeiter = lazy(() => import('./games/survey/HundertKaemmereimitarbeiter'));

function GameLoading() {
  return <main className="shell game-shell" role="status" aria-live="polite">
    <div className="framework-placeholder">
      <RefreshCw size={24} className="update-spin" />
      <strong>Spiel wird geladen …</strong>
      <span>Die Spieloberfläche wird vorbereitet.</span>
    </div>
  </main>;
}

function GameCover({ id }: { id: GameId }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (id) {
    case 'kaemmerei-buzzer':
      return <svg viewBox="0 0 320 215" aria-hidden="true" className="game-cover buzzer-cover">
        <ellipse cx="160" cy="177" rx="76" ry="12" fill="#17172a" opacity=".22"/>
        <path d="M92 132 Q92 112 112 106 L208 106 Q228 112 228 132 L218 166 Q160 184 102 166Z" fill="#49345d"/>
        <path d="M103 123 Q103 105 121 101 L199 101 Q217 105 217 123 L210 150 Q160 165 110 150Z" fill="#f3e8d8"/>
        <ellipse cx="160" cy="103" rx="51" ry="18" fill="#b84c58"/>
        <ellipse cx="160" cy="96" rx="43" ry="15" fill="#f27c78"/>
        <path d="M160 82V62 M147 72L160 59L173 72" {...common} stroke="#f8d7a1"/>
      </svg>;
    case 'kaemmerei-millionaer':
      return <svg viewBox="0 0 320 215" aria-hidden="true" className="game-cover millionaire-cover">
        <rect x="94" y="34" width="132" height="148" rx="13" fill="#f3e8d8" transform="rotate(4 160 108)"/>
        <rect x="106" y="25" width="132" height="148" rx="13" fill="#fff8e9" stroke="#d7b56e" strokeWidth="3" transform="rotate(-4 172 99)"/>
        <circle cx="172" cy="79" r="29" fill="#e7bd63"/>
        <path d="M162 69 Q163 57 175 58 Q190 59 187 72 Q186 80 174 86 L174 91" {...common} stroke="#5b4528" strokeWidth="5"/>
        <circle cx="174" cy="101" r="3" fill="#5b4528"/>
        <path d="M132 127H211 M143 141H199" stroke="#c6b99f" strokeWidth="5" strokeLinecap="round"/>
        <path d="M88 57L98 47 M235 153L246 163" stroke="#e7bd63" strokeWidth="5" strokeLinecap="round"/>
      </svg>;
    case 'kaemmerei-krakel':
      return <svg viewBox="0 0 320 215" aria-hidden="true" className="game-cover krakel-cover">
        <rect x="66" y="35" width="188" height="145" rx="12" fill="#f5f0e7" transform="rotate(-3 160 107)"/>
        <path d="M99 130 C112 75 140 159 158 104 S197 73 211 116 S232 135 239 91" fill="none" stroke="#48a9b5" strokeWidth="8" strokeLinecap="round"/>
        <path d="M104 71L119 57L131 69L116 84Z" fill="#e2a95c"/>
        <path d="M110 78L88 102L100 111L122 86Z" fill="#d58a48"/>
        <path d="M88 102L82 119L100 111Z" fill="#493b37"/>
        <circle cx="225" cy="57" r="7" fill="#e2a95c"/>
      </svg>;
    case 'schaetzmeister':
      return <svg viewBox="0 0 320 215" aria-hidden="true" className="game-cover estimate-cover">
        <path d="M160 42V165 M113 70H207 M125 70L103 118H147Z M195 70L173 118H217Z" {...common} stroke="#d9e8d7"/>
        <path d="M160 42L146 55H174Z" fill="#d9e8d7"/>
        <path d="M90 119Q125 145 160 119Q195 145 230 119" fill="none" stroke="#d9e8d7" strokeWidth="5"/>
        <path d="M116 166H204" stroke="#d9e8d7" strokeWidth="8" strokeLinecap="round"/>
        <circle cx="160" cy="41" r="9" fill="#f0c77b"/>
        <path d="M250 52V150 M242 65H258 M242 87H253 M242 109H258 M242 131H253" stroke="#f0c77b" strokeWidth="4" strokeLinecap="round"/>
      </svg>;
    case 'mission-haushaltsrettung':
      return <svg viewBox="0 0 320 215" aria-hidden="true" className="game-cover mission-cover">
        <path d="M83 55Q83 43 96 43H151L169 60H224Q237 60 237 73V160Q237 172 224 172H96Q83 172 83 160Z" fill="#f3e8d8"/>
        <path d="M101 79H219V157H101Z" fill="#f9f4e9"/>
        <path d="M119 103H184 M119 121H199 M119 139H174" stroke="#c8b9a4" strokeWidth="6" strokeLinecap="round"/>
        <path d="M208 47L238 77L208 107L178 77Z" fill="#d78a58" stroke="#f5d6b7" strokeWidth="4"/>
        <path d="M195 77L205 87L222 67" fill="none" stroke="#fff4e5" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>;
    case '100-kaemmereimitarbeiter':
      return <svg viewBox="0 0 320 215" aria-hidden="true" className="game-cover survey-cover">
        <rect x="79" y="37" width="162" height="145" rx="12" fill="#f5f0e7"/>
        <rect x="95" y="54" width="130" height="28" rx="6" fill="#d9c8d4"/>
        <rect x="95" y="94" width="58" height="29" rx="5" fill="#e7a5bd"/>
        <rect x="161" y="94" width="64" height="29" rx="5" fill="#d9c8d4"/>
        <rect x="95" y="135" width="84" height="29" rx="5" fill="#d9c8d4"/>
        <path d="M110 68H197 M107 108H139 M173 108H211 M107 149H165" stroke="#72556a" strokeWidth="5" strokeLinecap="round"/>
        <circle cx="211" cy="149" r="15" fill="#c75e8a"/>
        <path d="M205 149L210 154L219 143" stroke="#fff5f8" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>;
  }
}
function NewGameCard({ game, onSelect }: { game: GameDefinition; onSelect: (id: GameId) => void }) {
  const ready = game.id === 'schaetzmeister' || game.id === 'kaemmerei-buzzer' || game.id === 'kaemmerei-millionaer' || game.id === 'kaemmerei-krakel' || game.id === 'mission-haushaltsrettung' || game.id === '100-kaemmereimitarbeiter';
  return <button className="game-card" onClick={() => onSelect(game.id)}>
    <div className={`card-art framework-card-art art-${game.id}`}>
      <GameCover id={game.id} />
    </div>
    <div className="card-body">
      <div className="card-title"><h3>{game.title}</h3><span className={ready ? 'available' : 'soon'}>{ready ? 'SPIELBEREIT' : 'VORBEREITET'}</span></div>
      <p>{game.cardDescription}</p>
      <div className="card-meta"><span><Users size={15}/> Spielmeister-Modus</span><strong>{ready ? 'Spielen' : 'Öffnen'} <ArrowRight size={15}/></strong></div>
    </div>
  </button>;
}


type UpdateStatus = {
  branch: string;
  localCommit: string;
  remoteCommit: string;
  updateAvailable: boolean;
  updating: boolean;
  lastLog: string;
};

function UpdateManager({ onClose }: { onClose: () => void }) {
  const [token, setToken] = useState('');
  const [status, setStatus] = useState<UpdateStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function checkStatus() {
    if (!token.trim()) { setError('Bitte das Server-Kennwort eingeben.'); return; }
    setBusy(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/update/status', { headers: { Authorization: `Bearer ${token.trim()}` }, cache: 'no-store' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Versionsprüfung fehlgeschlagen.');
      setStatus(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Server nicht erreichbar.');
    } finally { setBusy(false); }
  }

  async function startUpdate() {
    if (busy || status?.updating || !token.trim()) return;
    // First attempt may fail while server is restarting from status check, retry automatically
    const maxRetries = 2;
    let retryCount = 0;
    while (retryCount < maxRetries) {
      try {
        setBusy(true); setError(''); setMessage('');
        if (!window.confirm('Den aktuellen Stand aus GitHub (main) jetzt laden, bauen und veröffentlichen? Lokale Serveränderungen werden überschrieben. Die Webseite ist währenddessen kurz nicht erreichbar.')) return;
        const response = await fetch('/api/update', { method: 'POST', headers: { Authorization: `Bearer ${token.trim()}` } });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Update konnte nicht gestartet werden.');
        setMessage(data.message || 'Update aus GitHub wurde gestartet.');
        setStatus({ branch: 'main', localCommit: status?.localCommit || 'wird ermittelt', remoteCommit: status?.remoteCommit || 'wird ermittelt', updateAvailable: false, updating: true, lastLog: status?.lastLog || '' });
        break; // Success, exit retry loop
      } catch (err) {
        if (retryCount < maxRetries - 1) {
          setError(`Zu früh geklickt? Server noch am Starten… (${retryCount+1}/${maxRetries})`);
        } else {
          throw err; // Max retries exhausted
        }
      } finally {
        retryCount++;
        if (retryCount < maxRetries) await new Promise(r => setTimeout(r, 2000));
        if (!status?.updating || status?.updateAvailable) setBusy(false);
      }
    }
  }

  useEffect(() => {
    if (!status?.updating || !token) return;
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch('/api/update/status', { headers: { Authorization: `Bearer ${token.trim()}` }, cache: 'no-store' });
        if (response.ok) setStatus(await response.json());
      } catch { /* Verbindung kann während des API-Neustarts kurz ausfallen. */ }
    }, 4000);
    return () => window.clearInterval(timer);
  }, [status?.updating, token]);

  return <div className="update-overlay" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="update-dialog" role="dialog" aria-modal="true" aria-labelledby="update-title">
      <div className="update-dialog-head">
        <div><div className="eyebrow">SERVERVERWALTUNG</div><h2 id="update-title">Webgames aktualisieren</h2></div>
        <button className="icon-button" onClick={onClose} aria-label="Schließen"><X size={19}/></button>
      </div>
      <p className="update-description">Der Button lädt immer den neuesten Stand des Branches main aus dem verbundenen GitHub-Repository, baut die Anwendung und veröffentlicht sie auf diesem Server. Dafür ist das Server-Kennwort erforderlich.</p>
      <label className="update-token-label">Server-Kennwort
        <input type="password" autoComplete="current-password" value={token} onChange={event => setToken(event.target.value)} placeholder="Kennwort aus /etc/webgames.env" />
      </label>
      <div className="update-actions">
        <button className="subtle-button" onClick={checkStatus} disabled={busy || !token.trim()}><RefreshCw size={15} className={busy ? 'update-spin' : ''}/> Version prüfen</button>
        {!status?.updating && <button className="primary-button" onClick={startUpdate} disabled={busy || !token.trim()}><UploadCloud size={16}/> Aktuelles GitHub-Update laden</button>}
        {status?.updating && <span className="update-running"><RefreshCw size={14} className="update-spin"/> Update läuft …</span>}
        {status && !status.updating && <button className="subtle-button" onClick={() => window.location.reload()}><RefreshCw size={15}/> Seite neu laden</button>}
      </div>
      {status && <div className="update-version-card">
        <div><span>Installiert</span><strong>{status.localCommit.slice(0, 10)}</strong></div>
        <div><span>GitHub · {status.branch}</span><strong>{status.remoteCommit.slice(0, 10)}</strong></div>
        <p>{status.updating ? 'Die neue Version wird gerade gebaut und veröffentlicht.' : status.updateAvailable ? 'Eine neuere Version ist verfügbar.' : 'Der Server ist auf dem aktuellen GitHub-Stand.'}</p>
      </div>}
      {message && <div className="update-message"><CheckCircle2 size={16}/>{message}</div>}
      {error && <div className="update-error"><AlertCircle size={16}/>{error}</div>}
      {status?.lastLog && <details className="update-log"><summary>Letztes Update-Protokoll</summary><pre>{status.lastLog}</pre></details>}
      <p className="update-security-note">Geschützter Serverzugriff. Kennwort wird nicht gespeichert. Bei Zugriff über öffentliche Netze ausschließlich HTTPS verwenden.</p>
    </section>
  </div>;
}

export default function App() {
  const [tabu, setTabu] = useState(false);
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const [showUpdater, setShowUpdater] = useState(false);
  const game = newGames.find(item => item.id === selectedGame);

  if (tabu) return <Suspense fallback={<GameLoading />}><TabuGame onExit={() => setTabu(false)} /></Suspense>;
  if (selectedGame === 'schaetzmeister') return <Suspense fallback={<GameLoading />}><Schaetzmeister onExit={() => setSelectedGame(null)} /></Suspense>;
  if (selectedGame === 'kaemmerei-buzzer') return <Suspense fallback={<GameLoading />}><KaemmereiBuzzer onExit={() => setSelectedGame(null)} /></Suspense>;
  if (selectedGame === 'kaemmerei-millionaer') return <Suspense fallback={<GameLoading />}><KaemmereiMillionaer onExit={() => setSelectedGame(null)} /></Suspense>;
  if (selectedGame === 'kaemmerei-krakel') return <Suspense fallback={<GameLoading />}><KaemmereiKrakel onExit={() => setSelectedGame(null)} /></Suspense>;
  if (selectedGame === 'mission-haushaltsrettung') return <Suspense fallback={<GameLoading />}><MissionHaushaltsrettung onExit={() => setSelectedGame(null)} /></Suspense>;
  if (selectedGame === '100-kaemmereimitarbeiter') return <Suspense fallback={<GameLoading />}><HundertKaemmereimitarbeiter onExit={() => setSelectedGame(null)} /></Suspense>;
  if (game) return <GameFramework game={game} onExit={() => setSelectedGame(null)} />;

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Gamepad2 /></span>webgames</a>
      <div className="topbar-actions"><button className="update-open-button" onClick={() => setShowUpdater(true)}><RefreshCw size={14}/> Update</button><span className="top-note"><Sparkles size={15}/> Gemeinsam spielen</span></div>
    </header>
    <section className="hero">
      <div className="eyebrow">DEINE SPIELEZENTRALE</div>
      <h1>Ein guter Abend<br/><span>beginnt mit einem Spiel.</span></h1>
      <p>Wähle ein Spiel aus und leg direkt los – ganz ohne Accounts oder komplizierte Einrichtung.</p>
    </section>
    <div className="section-heading">
      <div><div className="eyebrow">SPIELEBIBLIOTHEK</div><h2>Was spielen wir heute?</h2></div>
      <span className="muted">7 Spiele · 7 spielbereit</span>
    </div>
    <section className="game-grid">
      <button className="game-card" onClick={() => setTabu(true)}>
        <div className="card-art">
          <div className="word-tile back">ERKLÄREN</div><div className="word-tile front">TABU<small>WORT · TEAM · SPASS</small></div><Users className="art-icon"/>
        </div>
        <div className="card-body">
          <div className="card-title"><h3>Tabu</h3><span className="available">SPIELBEREIT</span></div>
          <p>Erklärt den gesuchten Begriff, ohne die verbotenen Wörter zu benutzen. Welches Team sammelt die meisten Punkte?</p>
          <div className="card-meta"><span><Users size={15}/> Unbegrenzt viele Teams</span><strong>Spielen <ArrowRight size={15}/></strong></div>
        </div>
      </button>
      {newGames.map(item => <NewGameCard key={item.id} game={item} onSelect={setSelectedGame} />)}
    </section>
    <footer>webgames <span>•</span> Zentrale Spielleitung · Keine Teilnehmerkonten erforderlich</footer>
    {showUpdater && <UpdateManager onClose={() => setShowUpdater(false)} />}
  </main>;
}
