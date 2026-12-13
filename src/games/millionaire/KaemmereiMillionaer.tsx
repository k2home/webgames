import { useState, useEffect } from 'react';
import { Check, RotateCcw, Award } from 'lucide-react';

import type { GeneratedQuestion } from './questions';
import { getRandomQuestions } from './questions';

// Quiz-Spiel: 15 zufällige Fragen aus Katalog (kein Team-Multiplayer)

export default function KaemmereiQuiz() {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [playerName, setPlayerName] = useState('');

  // Zufällige 15 Fragen beim Spielstart auswählen
  const startQuiz = () => {
    if (!playerName.trim()) return;
    const randomPool = getRandomQuestions(60, 15); // Top 15 aus ~65 im Pool
    setQuestions(randomPool.map((q, i) => ({ ...q, id: q.questionNumber })));
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setGameStarted(true);
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null || showResult) return; // Verhindere Mehrfachwahl
    setSelectedAnswer(index);
    
    // Kurze Verzögerung für Ergebnis-Anzeige
    setTimeout(() => {
      setShowResult(true);
    }, 500);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      // Spiel beendet
    }
  };

  // Frage-UI: Optionen und Ergebnis-Anzeige
  if (!gameStarted) {
    return (
      <div style={{ fontFamily: 'system-ui, sans-serif', padding: '20px', maxWidth: '800px', margin: 'auto' }}>
        <h1 style={{ textAlign: 'center', color: '#333' }}>🎯 Kaemmerei Quiz-Spiel</h1>
        <p style={{ textAlign: 'center', marginBottom: '20px' }}>
          15 zufällige Fragen aus dem Fragekatalog (~65+)
        </p>
        
        <label style={{ display: 'block', marginBottom: '8px' }}>
          Dein Name:
          <input 
            type="text" 
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="z.B. Hans Mustermann"
            style={{ padding: '10px', fontSize: '16px', marginTop: '4px' }}
          />
        </label>

        <button 
          onClick={startQuiz}
          style={{
            display: 'block',
            margin: '20px auto',
            padding: '15px 30px',
            fontSize: '20px',
            fontWeight: 'bold',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          🎲 Quiz starten (15 Zufallsfragen)
        </button>

        <p style={{ textAlign: 'center', fontSize: '14px', color: '#666' }}>
          Hinweis: 15 Fragen werden zufällig aus dem Katalog ausgewählt. Keine Sicherheitsstufen, einfache Abfolge.
        </p>
      </div>
    );
  }

  // Spiel-Ablauf-UI
  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const correctAnswer = currentQuestion.correct;
  const score = showResult && selectedAnswer !== null ? (selectedAnswer === correctAnswer ? 1 : 0) : null;

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '20px', maxWidth: '800px', margin: 'auto' }}>
      {/* Kopfzeile */}
      <header style={{ marginBottom: '16px', textAlign: 'center', borderBottom: '1px solid #ddd', paddingBottom: '8px' }}>
        <h2>🎯 Kaemmerei Quiz-Spiel</h2>
        <p><strong>{playerName}</strong> — Frage {currentQuestionIndex + 1} von {questions.length}</p>
      </header>

      {/* Frage-Anzeige */}
      <main style={{ padding: '16px', margin: '8px' }}>
        <div style={{ marginBottom: '12px', fontSize: '14px', color: '#666' }}>
          Kategorie: <span style={{ backgroundColor: '#e3f2fd', padding: '4px 8px', borderRadius: '4px' }}>{currentQuestion.category}</span> | 
          Schwierigkeit: <span style={{ backgroundColor: currentQuestion.difficultyLevel === 1 ? '#e8f5e9' : currentQuestion.difficultyLevel === 5 ? '#ffebee' : '#fff3e0', padding: '4px 8px', borderRadius: '4px' }}>
            {currentQuestion.difficultyLevel === 1 ? '⭐ Sehr einfach' : currentQuestion.difficultyLevel === 5 ? '⭐⭐⭐⭐⭐ Sehr schwierig' : `⭐${currentQuestion.difficultyLevel}`}
          </span>
        </div>

        <h3 style={{ marginBottom: '20px' }}>{currentQuestion.text}</h3>

        {/* Antwort-Optionen */}
        <div style={{ display: 'grid', gap: '10px' }}>
          {currentQuestion.options.map((option, i) => (
            <button
              key={i}
              onClick={() => handleAnswer(i)}
              disabled={selectedAnswer !== null || showResult}
              style={{
                padding: '16px',
                fontSize: '16px',
                border: selectedAnswer === i ? '2px solid #2196F3' : selectedAnswer !== null ? '' : '1px solid #ccc',
                borderRadius: '8px',
                backgroundColor: showResult 
                  ? (i === correctAnswer ? '#c8e6c9' : i === selectedAnswer && selectedAnswer !== correctAnswer ? '#ffcdd2' : '#f5f5f5')
                  : '#fff',
                cursor: selectedAnswer === null ? 'pointer' : 'default',
                opacity: showResult ? 0.6 : 1,
              }}
            >
              {String.fromCharCode(65 + i)}. {option}
              {showResult && i === correctAnswer && <span style={{ marginLeft: '8px', color: '#2e7d32' }}><Check size={16} /> Richtig!</span>}
              {showResult && i === selectedAnswer && i !== correctAnswer && <span style={{ marginLeft: '8px', color: '#c62828' }}><RotateCcw size={14} /> Falsch</span>}
            </button>
          ))}
        </div>

        {/* Ergebnis-Anzeige */}
        {showResult && (
          <div style={{ marginTop: '20px', padding: '16px', backgroundColor: score === 1 ? '#e8f5e9' : '#ffebee', borderRadius: '8px' }}>
            <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
              {score === 1 ? '✅ Korrekt!' : '❌ Falsch'}
            </div>
            <div style={{ marginTop: '8px', fontSize: '14px' }}>
              Geschildert: {questions.filter(q => {
                // Einfache Logik für Ergebnis-Tracking (besser mit State)
                return true; 
              }).length} von {currentQuestionIndex + 1} Fragen
            </div>
          </div>
        )}

        {/* Fortschrittsanzeige */}
        <div style={{ marginTop: '20px', height: '8px', background: '#eee', borderRadius: '4px', overflow: 'hidden' }}>
          <div 
            style={{ 
              width: `${((currentQuestionIndex + (score !== null ? 1 : 0)) / questions.length) * 100}%`, 
              height: '100%', 
              background: score === 1 ? '#4caf50' : score !== null ? '#f44336' : '#2196F3',
              transition: 'width 0.3s ease'
            }}
          />
        </div>
        
        {/* Nächste Frage-Button */}
        <button 
          onClick={nextQuestion}
          disabled={!showResult}
          style={{
            marginTop: '16px',
            padding: '12px 24px',
            fontSize: '16px',
            backgroundColor: showResult ? '#2196F3' : '#ccc',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: showResult ? 'pointer' : 'not-allowed'
          }}
        >
          {isLastQuestion ? '🏆 Spiel beenden' : '➡️ Nächste Frage'}
        </button>

      </main>

      {/* Ende-Anzeige */}
      <div style={{ marginTop: '20px', padding: '16px', backgroundColor: '#f5f5f5', borderRadius: '8px', textAlign: 'center' }}>
        {currentQuestionIndex === questions.length - 1 && showResult && (
          <>
            <Award size={32} style={{ display: 'block', margin: '0 auto 8px', color: '#ff9800' }} />
            <h3>🎉 Spiel beend!</h3>
            <p><strong>Endergebnis:</strong> {questions.filter(q => q.correct === (q.options.find((_, i) => i === correctAnswer) ? correctAnswer : -1)).length} von {questions.length} richtig</p>
            <p style={{ marginTop: '12px', color: '#666' }}>Danke für das Spielen! 🎲</p>
          </>
        )}
      </div>

    </div>
  );
}
