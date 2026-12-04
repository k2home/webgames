import { useState } from 'react';
import { ArrowRight, Gamepad2, Landmark, Pencil, Sparkles, Target, Trophy, Users, Zap } from 'lucide-react';
import TabuGame from './games/tabu/TabuGame';
import GameFramework from './games/framework/GameFramework';
import Schaetzmeister from './games/schaetzmeister/Schaetzmeister';
import { newGames, type GameDefinition, type GameId } from './games/framework/gameDefinitions';

function GameIcon({ icon }: { icon: string }) {
  const props = { size: 58, strokeWidth: 1.45 };
  switch (icon) {
    case 'zap': return <Zap {...props} />;
    case 'trophy': return <Trophy {...props} />;
    case 'pencil': return <Pencil {...props} />;
    case 'target': return <Target {...props} />;
    case 'landmark': return <Landmark {...props} />;
    default: return <Users {...props} />;
  }
}

function NewGameCard({ game, onSelect }: { game: GameDefinition; onSelect: (id: GameId) => void }) {
  const ready = game.id === 'schaetzmeister';
  return <button className="game-card" onClick={() => onSelect(game.id)}>
    <div className={`card-art framework-card-art art-${game.id}`}>
      <span className="art-orbit"><GameIcon icon={game.icon} /></span>
      <span className="art-kicker">{game.kicker}</span>
      <span className="framework-card-label">{ready ? 'SPIELBEREIT' : 'SPIELGERÜST'}</span>
      <span className="art-spark art-spark-one" />
      <span className="art-spark art-spark-two" />
    </div>
    <div className="card-body">
      <div className="card-title"><h3>{game.title}</h3><span className={ready ? 'available' : 'soon'}>{ready ? 'SPIELBEREIT' : 'VORBEREITET'}</span></div>
      <p>{game.cardDescription}</p>
      <div className="card-meta"><span><Users size={15}/> Spielmeister-Modus</span><strong>{ready ? 'Spielen' : 'Öffnen'} <ArrowRight size={15}/></strong></div>
    </div>
  </button>;
}

export default function App() {
  const [tabu, setTabu] = useState(false);
  const [selectedGame, setSelectedGame] = useState<GameId | null>(null);
  const game = newGames.find(item => item.id === selectedGame);

  if (tabu) return <TabuGame onExit={() => setTabu(false)} />;
  if (selectedGame === 'schaetzmeister') return <Schaetzmeister onExit={() => setSelectedGame(null)} />;
  if (game) return <GameFramework game={game} onExit={() => setSelectedGame(null)} />;

  return <main className="shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Gamepad2 /></span>webgames</a>
      <span className="top-note"><Sparkles size={15}/> Gemeinsam spielen</span>
    </header>
    <section className="hero">
      <div className="eyebrow">DEINE SPIELEZENTRALE</div>
      <h1>Ein guter Abend<br/><span>beginnt mit einem Spiel.</span></h1>
      <p>Wähle ein Spiel aus und leg direkt los – ganz ohne Accounts oder komplizierte Einrichtung.</p>
    </section>
    <div className="section-heading">
      <div><div className="eyebrow">SPIELEBIBLIOTHEK</div><h2>Was spielen wir heute?</h2></div>
      <span className="muted">7 Spiele · 2 spielbereit</span>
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
    <footer>webgames <span>•</span> Lokal gespeichert auf diesem Gerät</footer>
  </main>;
}
