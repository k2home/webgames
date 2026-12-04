import { ArrowLeft, CircleHelp, Clock3, Flag, Play, RotateCcw, Users } from 'lucide-react';
import { useState } from 'react';
import type { GameDefinition } from './gameDefinitions';

type Props = { game: GameDefinition; onExit: () => void };

/** Shared, intentionally content-free shell for future games. */
export default function GameFramework({ game, onExit }: Props) {
  const [stage, setStage] = useState<'setup' | 'play'>('setup');
  return <main className="shell game-shell">
    <header className="topbar">
      <button className="back-button" onClick={stage === 'play' ? () => setStage('setup') : onExit}>
        <ArrowLeft size={17} /> {stage === 'play' ? 'Zur Vorbereitung' : 'Zur Spieleübersicht'}
      </button>
      <a className="brand" href="#" onClick={event => event.preventDefault()}>webgames</a>
      <span className="top-note">Spielmeister-Modus</span>
    </header>
    <section className="framework-layout">
      <div className="framework-heading">
        <div className="eyebrow">{game.kicker}</div><h1>{game.title}</h1><p>{game.description}</p>
        <span className="framework-status">Grundgerüst – Inhalte folgen später</span>
      </div>
      <section className="framework-panel">
        <div className="panel-heading">
          <div><div className="eyebrow">{stage === 'setup' ? 'SPIELVORBEREITUNG' : 'SPIELSTEUERUNG'}</div><h2>{stage === 'setup' ? 'Vorbereitung' : game.title}</h2></div>
          {stage === 'setup' ? <Users size={21}/> : <Flag size={21}/>}
        </div>
        <div className="framework-placeholder">
          {stage === 'setup' ? <CircleHelp size={25}/> : <Clock3 size={27}/>}
          <strong>{stage === 'setup' ? 'Hier entsteht die Spielkonfiguration' : 'Der Spielbereich ist vorbereitet'}</strong>
          <span>{stage === 'setup'
            ? 'Teamverwaltung, Spieloptionen und weitere Einstellungen werden gemäß dem Spielregelwerk ergänzt.'
            : 'Hier werden später die spieltypischen Anzeigen und Aktionen für den Spielmeister eingebaut. Es sind noch keine Aufgaben oder Inhalte hinterlegt.'}</span>
        </div>
        {stage === 'setup'
          ? <button className="primary-button full" onClick={() => setStage('play')}>Spieloberfläche öffnen <Play size={16}/></button>
          : <div className="framework-controls"><button className="subtle-button" onClick={() => setStage('setup')}><RotateCcw size={15}/> Zurück zur Vorbereitung</button><span className="muted">Keine Wertung aktiv</span></div>}
      </section>
    </section>
  </main>;
}
