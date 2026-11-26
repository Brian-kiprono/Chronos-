import React, { useMemo, useState } from 'react';
import { X, Route, HelpCircle, Search, ArrowRight, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import {
  ALL_OBJECTS,
  ERA_MAP,
  ERAS,
  GUIDED_TOURS,
  QUIZ_QUESTIONS
} from '../data/historicalData';
import type { EraId, GuidedTour, HistoricalObject } from '../types/chronos';

// ---------------------------------------------------------------------------
// GUIDED TOURS MODAL
// ---------------------------------------------------------------------------
interface ToursModalProps {
  onStartTour: (tour: GuidedTour) => void;
  onClose: () => void;
}

export const ToursModal: React.FC<ToursModalProps> = ({ onStartTour, onClose }) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Curated Guided Historical Tours"
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-4xl max-h-[86vh] rounded-2xl bg-[#090d18] border border-white/14 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Route className="w-3.5 h-3.5" />
              <span>Curated Multi-Era Sequences</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#f4f1ea]">
              Guided Historical Tours
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tours"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto chronos-scroll p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-4">
          {GUIDED_TOURS.map((tour) => (
            <div
              key={tour.id}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="text-xs text-slate-400 tabular-nums">
                  {tour.steps.length} Stops · ~{tour.durationMinutes} min
                </div>
                <h3 className="font-display text-2xl font-semibold text-white">{tour.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{tour.subtitle}</p>
                <div className="pt-2 text-xs text-slate-400">
                  Route:{' '}
                  {Array.from(new Set(tour.steps.map((s) => ERA_MAP[s.eraId].shortName))).join(' → ')}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onStartTour(tour);
                  onClose();
                }}
                className="w-full py-2.5 px-4 rounded-lg bg-[#f4f1ea] text-[#060913] hover:bg-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <span>Begin Guided Tour</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// EDUCATIONAL QUIZ CHALLENGE MODAL
// ---------------------------------------------------------------------------
interface QuizModalProps {
  onTravelToEra: (eraId: EraId) => void;
  onClose: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({ onTravelToEra, onClose }) => {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = QUIZ_QUESTIONS[idx];

  const handleChoose = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    if (optIdx === q.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= QUIZ_QUESTIONS.length) {
      setFinished(true);
    } else {
      setIdx((i) => i + 1);
      setSelected(null);
    }
  };

  const handleRestart = () => {
    setIdx(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Historical Knowledge Challenge"
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-2xl max-h-[88vh] rounded-2xl bg-[#090d18] border border-white/14 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Evidence-Based Historical Challenge</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#f4f1ea]">
              Archive Knowledge Check
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto chronos-scroll p-5 sm:p-7 space-y-5">
          {finished ? (
            <div className="space-y-4 text-center py-6">
              <div className="font-display text-4xl font-semibold text-white tabular-nums">
                {score} / {QUIZ_QUESTIONS.length} Correct
              </div>
              <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Every question in this challenge draws directly from the archaeological and primary-source exhibits inside CHRONOS.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="px-4 py-2 rounded-lg bg-[#f4f1ea] text-[#060913] text-sm font-semibold flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Try Again</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/16 text-white text-sm font-medium cursor-pointer"
                >
                  Return to Scene
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-xs text-slate-400 tabular-nums">
                <span>
                  Question {idx + 1} of {QUIZ_QUESTIONS.length} · {ERA_MAP[q.eraId].name}
                </span>
                <span>Score: {score}</span>
              </div>

              <h3 className="text-lg sm:text-xl font-medium text-white leading-snug">
                {q.question}
              </h3>

              <div className="space-y-2.5">
                {q.options.map((opt, optIdx) => {
                  const answered = selected !== null;
                  const isCorrect = optIdx === q.correctIndex;
                  const isChosen = optIdx === selected;
                  let style = 'bg-white/[0.04] border-white/12 hover:bg-white/[0.09] text-slate-200';
                  if (answered) {
                    if (isCorrect) {
                      style = 'bg-emerald-500/18 border-emerald-400/60 text-emerald-100';
                    } else if (isChosen) {
                      style = 'bg-rose-500/18 border-rose-400/60 text-rose-100';
                    } else {
                      style = 'bg-white/[0.02] border-white/8 text-slate-400';
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={answered}
                      onClick={() => handleChoose(optIdx)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer ${style}`}
                    >
                      <span>{opt}</span>
                      {answered && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {answered && isChosen && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <div className="p-4 rounded-xl bg-white/[0.04] border border-white/12 space-y-2">
                  <div className="text-xs font-semibold text-sky-300">
                    {selected === q.correctIndex ? 'Verified Answer' : 'Historical Clarification'}
                  </div>
                  <p className="text-sm text-slate-200 leading-relaxed">{q.explanation}</p>
                  <div className="text-[11px] text-slate-400">Reference: {q.sourceNote}</div>
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onTravelToEra(q.eraId);
                        onClose();
                      }}
                      className="text-xs text-sky-300 hover:text-sky-200 underline cursor-pointer"
                    >
                      Explore {ERA_MAP[q.eraId].name} in 3D
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      className="px-4 py-2 rounded-lg bg-[#f4f1ea] text-[#060913] text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>{idx + 1 >= QUIZ_QUESTIONS.length ? 'View Results' : 'Next Question'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// FULL-TEXT HISTORICAL SEARCH MODAL
// ---------------------------------------------------------------------------
interface SearchModalProps {
  onSelectEra: (eraId: EraId) => void;
  onSelectArtifact: (obj: HistoricalObject) => void;
  onClose: () => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  onSelectEra,
  onSelectArtifact,
  onClose
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchedEras = ERAS.filter((era) => {
      if (!q) return era.id !== 'facility';
      return (
        era.name.toLowerCase().includes(q) ||
        era.overview.toLowerCase().includes(q) ||
        era.tagline.toLowerCase().includes(q) ||
        era.dateLabel.toLowerCase().includes(q) ||
        era.keyDevelopments.some(
          (d) => d.title.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)
        )
      );
    }).slice(0, 6);

    const matchedObjects = ALL_OBJECTS.filter((obj) => {
      if (!q) return false;
      return (
        obj.name.toLowerCase().includes(q) ||
        obj.category.toLowerCase().includes(q) ||
        obj.summary.toLowerCase().includes(q) ||
        obj.significance.toLowerCase().includes(q)
      );
    }).slice(0, 10);

    return { matchedEras, matchedObjects };
  }, [query]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Historical Archive"
      className="fixed inset-0 z-40 bg-black/75 flex items-start justify-center pt-16 sm:pt-24 p-3 sm:p-6"
    >
      <div className="w-full max-w-2xl max-h-[78vh] rounded-2xl bg-[#090d18] border border-white/14 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-4 py-3.5 border-b border-white/10 flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search eras, monuments, inventions, figures (e.g. Giza, Gutenberg, Watt)..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto chronos-scroll p-4 space-y-5">
          {results.matchedEras.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Historical Eras
              </div>
              {results.matchedEras.map((era) => (
                <button
                  key={era.id}
                  type="button"
                  onClick={() => {
                    onSelectEra(era.id);
                    onClose();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/8 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{era.name}</div>
                    <div className="text-xs text-slate-400 truncate">
                      {era.dateLabel} · {era.tagline}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.matchedObjects.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Artifacts & Landmarks
              </div>
              {results.matchedObjects.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => {
                    onSelectArtifact(obj);
                    onClose();
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/8 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">{obj.name}</div>
                    <div className="text-xs text-slate-400 truncate">
                      {ERA_MAP[obj.eraId].shortName} · {obj.category} · {obj.dateLabel}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {results.matchedEras.length === 0 && results.matchedObjects.length === 0 && (
            <div className="py-10 text-center text-sm text-slate-400">
              No matching records found for “{query}”. Try searching “Pyramid”, “Printing”, “Steam”, or “Democracy”.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
