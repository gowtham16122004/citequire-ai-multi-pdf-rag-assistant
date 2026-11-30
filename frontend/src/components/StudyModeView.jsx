import React, { useState } from 'react';
import { GraduationCap, Sparkles, HelpCircle, Check, X, RotateCw, Loader2, BookOpen } from 'lucide-react';
import { marked } from 'marked';
import { apiService } from '../services/api';
import { MarkdownText } from './MarkdownText';

export const StudyModeView = ({ hasDocuments, onOpenUpload }) => {
  const [topic, setTopic] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [isLoading, setIsLoading] = useState(false);
  const [studyPack, setStudyPack] = useState(null);
  const [flippedCards, setFlippedCards] = useState({});
  const [quizAnswers, setQuizAnswers] = useState({});
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setError(null);
    setFlippedCards({});
    setQuizAnswers({});
    try {
      const data = await apiService.studyMode(topic || null, numQuestions);
      setStudyPack(data);
    } catch (err) {
      setError(err.message || 'Failed to generate study materials');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFlip = (index) => {
    setFlippedCards((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const selectQuizOption = (qIdx, opt) => {
    setQuizAnswers((prev) => ({ ...prev, [qIdx]: opt }));
  };

  if (!hasDocuments) {
    return (
      <div className="feature-empty-state">
        <GraduationCap size={40} className="feature-empty-icon" />
        <h3 className="feature-empty-title">
          No Documents Available for Study Mode
        </h3>
        <p className="feature-empty-desc">
          Upload PDF study materials or research documents in the sidebar to generate revision packs, active recall flashcards, and quizzes.
        </p>
        <button type="button" className="btn-primary" onClick={onOpenUpload}>
          Upload Materials
        </button>
      </div>
    );
  }

  return (
    <div className="feature-workspace">
      {/* Workspace Header */}
      <div className="feature-header">
        <div>
          <h2 className="feature-title">Interactive Study & Revision Pack</h2>
          <p className="feature-subtitle">
            Generate grounded revision notes, active recall flashcards, and practice quizzes from your documents.
          </p>
        </div>
      </div>

      {/* Control Box */}
      <div className="feature-card">
        <div className="feature-controls-grid">
          <div className="feature-control-group">
            <label className="feature-label">Focus Topic (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Core Methodology, Specific Theorems, Key Findings…"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="feature-input"
            />
          </div>

          <div className="feature-control-group">
            <label className="feature-label">Practice Questions</label>
            <select
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              className="feature-select"
            >
              <option value={3}>3 Questions (Quick Check)</option>
              <option value={5}>5 Questions (Standard Practice)</option>
              <option value={8}>8 Questions (In-Depth Review)</option>
            </select>
          </div>

          <div className="feature-action-col">
            <button
              type="button"
              className="btn-primary feature-submit-btn"
              onClick={handleGenerate}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 size={14} className="spinner" />
                  <span>Synthesizing Pack…</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>Generate Study Pack</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="feature-alert-error">
          {error}
        </div>
      )}

      {/* Output Sections */}
      {studyPack && (
        <div className="feature-result-container">
          {/* Section 1: Study Notes / Overview */}
          {studyPack.notes && (
            <div className="feature-card">
              <h3 className="section-block-title">Key Concepts & Revision Notes</h3>
              <div className="markdown-prose feature-prose">
                <MarkdownText content={studyPack.notes} />
              </div>
            </div>
          )}

          {/* Section 2: Flashcards */}
          {studyPack.flashcards && studyPack.flashcards.length > 0 && (
            <div className="feature-card">
              <h3 className="section-block-title">
                Active Recall Flashcards ({studyPack.flashcards.length})
              </h3>
              <div className="flashcards-grid">
                {studyPack.flashcards.map((card, idx) => {
                  const isFlipped = !!flippedCards[idx];
                  return (
                    <div
                      key={idx}
                      className={`flashcard-tile ${isFlipped ? 'is-flipped' : ''}`}
                      onClick={() => toggleFlip(idx)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleFlip(idx);
                        }
                      }}
                    >
                      <div className="flashcard-badge-row">
                        <span className="badge-pill">Card {idx + 1}</span>
                        <span className="flashcard-flip-hint">
                          <RotateCw size={11} /> {isFlipped ? 'Show Front' : 'Flip'}
                        </span>
                      </div>
                      <div className="flashcard-body-text">
                        {isFlipped ? card.back || card.answer : card.front || card.question}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section 3: Interactive Practice Quiz */}
          {studyPack.quiz && studyPack.quiz.length > 0 && (
            <div className="feature-card">
              <h3 className="section-block-title">
                Practice Quiz ({studyPack.quiz.length} Questions)
              </h3>
              <div className="quiz-list">
                {studyPack.quiz.map((q, qIdx) => {
                  const selectedOpt = quizAnswers[qIdx];
                  const hasAnswered = selectedOpt !== undefined;
                  const isCorrect = hasAnswered && selectedOpt === q.answer;

                  return (
                    <div key={qIdx} className="quiz-item-card">
                      <div className="quiz-question-row">
                        <span className="quiz-index-badge">{qIdx + 1}</span>
                        <span className="quiz-question-text">{q.question}</span>
                      </div>

                      <div className="quiz-options-grid">
                        {q.options && q.options.map((opt, optIdx) => {
                          let optClass = 'quiz-option-btn';
                          if (hasAnswered) {
                            if (opt === q.answer) {
                              optClass += ' opt-correct';
                            } else if (opt === selectedOpt) {
                              optClass += ' opt-incorrect';
                            }
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              className={optClass}
                              onClick={() => !hasAnswered && selectQuizOption(qIdx, opt)}
                              disabled={hasAnswered}
                            >
                              <span className="opt-letter">
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span className="opt-text">{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {hasAnswered && q.explanation && (
                        <div className="quiz-explanation-box">
                          <strong>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StudyModeView;
