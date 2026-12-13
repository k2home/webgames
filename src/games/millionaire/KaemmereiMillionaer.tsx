import { useState, useEffect } from 'react';
import { Check, RotateCcw, Award } from 'lucide-react';

import type { GeneratedQuestion } from './questions';
import { getRandomQuestions } from './questions';

// Quiz-Spiel: 15 zufällige Fragen aus Katalog (kein Team-Multiplayer)
// Design-Konformität: Dark-Theme #10121b, DM Sans/Manrope Fonts, Gold-Accents

type Props = { onExit?: () => void };

export default function KaemmereiQuiz({ onExit }: Props) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [questions, setQuestions] = useState<GeneratedQuestion[]>([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [score, setScore] = useState(0);

  // Zufällige 15 Fragen beim Spielstart auswählen
  const startQuiz = () => {
    if (!playerName.trim()) return;
    const randomQuestions = getRandomQuestions(15);
    setQuestions(randomQuestions);
    setCurrentQuestionIndex(0);
    setSelectedAnswer(null);
    setShowResult(false);
    setScore(0);
    setGameStarted(true);
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null || showResult) return;
    setSelectedAnswer(index);
    
    setTimeout(() => {
      setShowResult(true);
      if (index === questions[currentQuestionIndex].correct) {
        setScore(prev => prev + 1);
      }
    }, 500);
  };

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowResult(false);
    } else {
      // Spiel beendet - Score anzeigen
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const correctAnswer = currentQuestion.correct;

  // Design-Konforme Farben: #10121b background, #f3f4fa text, gold accents
  return (
    <div style={{ 
      fontFamily: 'DM Sans, Manrope, system-ui, sans-serif',
      padding: '20px',
      maxWidth: '850px',
      margin: 'auto',
      backgroundColor: '#10121b',
      minHeight: '500px',
      borderRadius: '12px'
    }}>
      {!gameStarted ? (
        /* Start-Screen im Dark-Design */
        <div style={{ 
          textAlign: 'center', 
          padding: '60px 40px',
          color: '#f3f4fa'
        }}>
          <h1 style={{ 
            fontSize: 'clamp(42px, 6vw, 56px)',
            lineHeight: 1.1,
            letterSpacing: '-0.8px',
            marginBottom: '16px',
            color: '#f7f7fb'
          }}>
            🎯 Kaemmerei Quiz-Spiel
          </h1>
          <p style={{ 
            fontSize: '18px',
            color: '#a8a9ba',
            marginBottom: '32px'
          }}>
            {playerName.trim() ? `Willkommen, ${playerName}!` : 'Starte das Quiz und finde heraus, wie gut du weißt!'}
          </p>
          
          <label style={{ 
            display: 'block', 
            marginBottom: '12px',
            fontSize: '14px',
            color: '#8b70ff',
            fontWeight: '500'
          }}>
            Deinen Namen
          </label>
          
          <input 
            type="text" 
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="z.B. Hans Mustermann"
            style={{ 
              padding: '12px 16px',
              fontSize: '16px',
              border: '2px solid #ffffff14',
              borderRadius: '10px',
              backgroundColor: '#1a1d28',
              color: '#f3f4fa',
              width: '280px',
              outline: 'none',
            }}
          />
          
          <button 
            onClick={startQuiz}
            style={{
              display: 'inline-block',
              marginTop: '20px',
              padding: '14px 32px',
              fontSize: '17px',
              fontWeight: '600',
              color: '#10121b',
              backgroundColor: '#8b70ff',
              border: 'none',
              borderRadius: '11px',
              cursor: 'pointer',
              transition: 'transform 0.1s, box-shadow 0.2s',
            }}
          >
            🎲 Quiz starten (15 Zufallsfragen)
          </button>
          
          <p style={{ marginTop: '24px', fontSize: '13px', color: '#6a6c7b' }}>
            💡 15 Fragen werden zufällig aus dem Katalog (~65+) ausgewählt. Keine Sicherheitsstufen, einfache Quiz-Abfolge.
          </p>

          <div style={{ 
            marginTop: '40px',
            display: 'flex',
            justifyContent: 'center',
            gap: '12px',
            flexWrap: 'wrap'
          }}>
            {/* Kategorie-Preview */}
            <span style={{ 
              padding: '8px 14px',
              backgroundColor: '#5e4ab938',
              borderRadius: '20px',
              fontSize: '12px',
              color: '#a795ff'
            }}>
              Kategorien: Allgemeinwissen, Hagen, Haushaltsführung, Verwaltungsalltag, Humor
            </span>
            <span style={{ 
              padding: '8px 14px',
              backgroundColor: '#5e4ab938',
              borderRadius: '20px',
              fontSize: '12px',
              color: '#a795ff'
            }}>
              Schwierigkeit: ⭐-⭐⭐⭐⭐
            </span>
          </div>
        </div>
      ) : (
        /* Spiel-Ablauf im Dark-Design */
        <>
          {/* Kopfzeile mit Spielerinfo und Fortschritt */}
          <header style={{ 
            marginBottom: '16px', 
            textAlign: 'center',
            borderBottom: '1px solid #ffffff14',
            paddingBottom: '8px'
          }}>
            <h2 style={{ margin: '0 0 4px', color: '#f7f7fb', fontSize: '22px', fontWeight: '700' }}>
              🎯 Quiz-Frage
            </h2>
            <p style={{ margin: 0, color: '#a8a9ba', fontSize: '13px' }}>
              <span style={{ color: '#8b70ff' }}>{playerName}</span> — 
              Frage {currentQuestionIndex + 1} von {questions.length} · 
              <span style={{ color: '#c6b99f', marginLeft: '8px' }}>Score: {score}</span>
            </p>
          </header>

          {/* Frage-Karte mit goldenem Rahmen */}
          <main style={{ 
            padding: '16px',
            margin: '4px',
            borderRadius: '12px',
            backgroundColor: '#f9f4e9',
            border: '1px solid #d7b56e'
          }}>
            {/* Kategorien & Schwierigkeit */}
            <div style={{ 
              marginBottom: '12px', 
              fontSize: '13px',
              color: '#c8b9a4',
              display: 'flex',
              justifyContent: 'space-between',
              gap: '8px'
            }}>
              <span style={{ 
                backgroundColor: '#d7b56e',
                color: '#10121b',
                padding: '4px 10px',
                borderRadius: '20px',
                fontWeight: '500'
              }}>
                {currentQuestion.category}
              </span>
              
              <span style={{ 
                backgroundColor: currentQuestion.difficultyLevel === 1 ? '#c8e6d4' : currentQuestion.difficultyLevel === 3 ? '#ffddaa' : currentQuestion.difficultyLevel === 5 ? '#ffcdd2' : '#d7b56e',
                color: currentQuestion.difficultyLevel === 1 ? '#10121b' : '#8b4513',
                padding: '4px 10px',
                borderRadius: '20px',
                fontWeight: '500',
                fontSize: '12px'
              }}>
                ⭐ Schwierigkeit {currentQuestion.difficultyLevel}/5
              </span>
            </div>

            {/* Frage-Text */}
            <h3 style={{ 
              margin: '8px 0',
              color: '#10121b',
              fontSize: 'clamp(20px, 4vw, 24px)',
              fontWeight: '600',
              lineHeight: 1.4,
              textAlign: 'left'
            }}>
              {currentQuestion.text}
            </h3>

            {/* Antwort-Optionen */}
            <div style={{ 
              display: 'grid', 
              gap: '8px',
              margin: '20px 0'
            }}>
              {currentQuestion.options.map((option, i) => {
                const isSelected = selectedAnswer === i;
                const isCorrect = i === correctAnswer;
                
                return (
                  <button
                    key={i}
                    onClick={() => handleAnswer(i)}
                    disabled={selectedAnswer !== null || showResult}
                    style={{
                      padding: '14px 16px',
                      fontSize: '15px',
                      border: isSelected ? '2px solid #d7b56e' : '2px solid transparent',
                      borderRadius: '10px',
                      backgroundColor: showResult 
                        ? (isCorrect ? '#c8e6d4' : isSelected && !isCorrect ? '#ffcdd2' : '#f3e8d8')
                        : '#fff8e9',
                      cursor: selectedAnswer === null || !showResult ? 'pointer' : 'default',
                      opacity: showResult ? 0.7 : 1,
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span style={{ fontWeight: '500' }}>
                      {String.fromCharCode(65 + i)}. {option}
                    </span>
                    
                    {showResult && isCorrect && (
                      <Check size={18} color="#2e7d32" style={{ marginLeft: '8px' }} />
                    )}
                    {showResult && isSelected && !isCorrect && (
                      <RotateCcw size={16} color="#c62828" style={{ marginLeft: '8px' }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Ergebnis-Anzeige */}
            {showResult && (
              <div style={{ 
                marginTop: '12px', 
                padding: '12px 16px', 
                borderRadius: '8px',
                fontWeight: '500'
              }}>
                {selectedAnswer === correctAnswer ? (
                  <span style={{ color: '#2e7d32', backgroundColor: '#c8e6d4', display: 'inline-block', padding: '4px 12px', borderRadius: '20px' }}>
                    ✅ Korrekt! +1 Punkt
                  </span>
                ) : (
                  <span style={{ color: '#c62828', backgroundColor: '#ffcdd2', display: 'inline-block', padding: '4px 12px', borderRadius: '20px' }}>
                    ❌ Falsch – die richtige Antwort war: {correctAnswer + 1}. {currentQuestion.options[correctAnswer]}
                  </span>
                )}
              </div>
            )}

            {/* Fortschrittsanzeige */}
            <div style={{ 
              marginTop: '20px',
              height: '8px',
              background: '#d7b56e33',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div 
                style={{ 
                  width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`,
                  height: '100%',
                  background: score === currentQuestionIndex ? '#8b70ff' : '#d7b56e',
                  transition: 'width 0.3s ease'
                }}
              />
            </div>

            {/* Fortschritts-Info */}
            <p style={{ 
              marginTop: '6px',
              fontSize: '12px',
              color: '#c8b9a4',
              textAlign: 'center',
              fontStyle: 'italic'
            }}>
              {currentQuestionIndex + 1}/{questions.length} Fragen abgeschlossen
            </p>

            {/* Nächste Frage-Button */}
            <button 
              onClick={nextQuestion}
              disabled={!showResult}
              style={{
                marginTop: '20px',
                padding: '14px 28px',
                fontSize: '16px',
                fontWeight: '500',
                color: '#fff',
                backgroundColor: showResult ? '#d7b56e' : '#a8a9ba33',
                border: 'none',
                borderRadius: '11px',
                cursor: showResult ? 'pointer' : 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: showResult ? '0 4px 12px rgba(215,181,110,0.3)' : 'none',
              }}
            >
              {isLastQuestion ? '🏆 Spiel beenden' : '➡️ Nächste Frage'}
            </button>

          </main>

          {/* Ende-Anzeige */}
          <div style={{ 
            marginTop: '20px', 
            padding: '16px', 
            backgroundColor: '#e3dedb',
            borderRadius: '12px',
            textAlign: 'center',
            border: '1px solid #d7b56e'
          }}>
            {isLastQuestion && showResult && (
              <>
                <Award size={36} style={{ display: 'block', margin: '0 auto 8px', color: '#d7b56e' }} />
                <h3 style={{ margin: '0 0 12px', color: '#8b4513', fontSize: '20px' }}>🎉 Spiel beend!</h3>
                
                {/* Score-Karte mit Goldenem Design */}
                <div style={{ 
                  backgroundColor: '#fff8e9',
                  padding: '16px',
                  borderRadius: '8px',
                  display: 'inline-block',
                  border: '2px solid #d7b56e'
                }}>
                  <div style={{ color: '#c8b9a4', fontSize: '12px', marginBottom: '4px' }}>FINALE SCORE</div>
                  <div style={{ fontSize: 'clamp(24px, 5vw, 32px)', fontWeight: '700', color: '#8b4513' }}>
                    {score} / {questions.length}
                  </div>
                  <div style={{ 
                    color: score === questions.length ? '#2e7d32' : score > questions.length * 0.7 ? '#f9a825' : '#c62828',
                    fontSize: '14px',
                    fontWeight: '500',
                    marginTop: '4px'
                  }}>
                    {score === questions.length && '⭐️ Perfekt! Alle Fragen korrekt!'}
                    {score > questions.length * 0.7 && '⭐ Gut gemacht! Du bist ein Quiz-Meister!' }
                    {score > questions.length * 0.5 && '👍 Solider Score! Weiter so!'}
                    {score !== questions.length && score > questions.length * 0.3 && '🙂 Nicht schlecht! Probier\'s nochmal!'}
                  </div>
                </div>

                <p style={{ marginTop: '16px', color: '#8b4513', fontSize: '14px' }}>
                  Danke für das Spielen! 🎲
                </p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
