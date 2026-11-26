import React, { useState } from 'react';
import { BookOpen, ChevronRight, ChevronLeft, X } from 'lucide-react';
import type { EraDefinition, GuidedTour } from '../types/chronos';

interface EraInfoBarProps {
  era: EraDefinition;
  immersiveMode: boolean;
  hoveredObjectName: string | null;
  activeTour: GuidedTour | null;
  tourStepIndex: number;
  onNextTourStep: () => void;
  onPrevTourStep: () => void;
  onExitTour: () => void;
}

export const EraInfoBar: React.FC<EraInfoBarProps> = ({
  era,
  immersiveMode,
  hoveredObjectName,
  activeTour,
  tourStepIndex,
  onNextTourStep,
  onPrevTourStep,
  onExitTour
}) => {
  const [dossierOpen, setDossierOpen] = useState(false);

  if (immersiveMode) return null;

  const currentStep = activeTour ? activeTour.steps[tourStepIndex] : null;

  return (
    <>
      {/* Top-Left Compact Era Context Card */}
      <div className="fixed top-16 sm:top-20 left-3 sm:left-6 z-20 max-w-[min(370px,calc(100vw-1.5rem))] space-y-2.5 pointer-events-none">
        <div className="pointer-events-auto rounded-xl bg-[#080c18]/88 border border-white/12 px-4 py-3 shadow-lg">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-[11px] font-mono-tabular text-slate-400 truncate">
                {era.dateLabel} · {era.location}
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#f4f1ea] leading-tight truncate">
                {era.name}
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setDossierOpen((v) => !v)}
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-medium text-slate-100 flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{dossierOpen ? 'Hide Notes' : 'Era Notes'}</span>
            </button>
          </div>

          {era.epistemicStatus === 'speculative' && era.id !== 'facility' && (
            <p className="mt-1.5 text-[11px] text-teal-300/95">
              Speculative horizon grounded in contemporary engineering studies, not documented history.
            </p>
          )}
        </div>

        {/* Expandable Historical Dossier */}
        {dossierOpen && (
          <div className="pointer-events-auto rounded-xl bg-[#080c18]/94 border border-white/12 p-4 shadow-2xl max-h-[54vh] overflow-y-auto chronos-scroll space-y-3.5 text-xs sm:text-sm text-slate-200">
            <p className="leading-relaxed text-slate-200">{era.overview}</p>
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Key Developments
              </div>
              {era.keyDevelopments.map((dev) => (
                <div key={dev.title} className="space-y-0.5">
                  <div className="font-semibold text-white">
                    {dev.title}{' '}
                    <span className="font-normal text-slate-400 font-mono-tabular">
                      · {dev.dateLabel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{dev.description}</p>
                </div>
              ))}
            </div>
            <div className="space-y-1 pt-2 border-t border-white/10">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Archival & Museum References
              </div>
              <ul className="space-y-1 text-[11px] text-slate-400">
                {era.sources.map((src) => (
                  <li key={src}>{src}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Active Guided Tour Narration Banner */}
        {activeTour && currentStep && (
          <div className="pointer-events-auto rounded-xl bg-[#0b1325]/94 border border-sky-400/30 p-3.5 shadow-xl space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold text-sky-300">
                {activeTour.title} · Stop {tourStepIndex + 1} of {activeTour.steps.length}
              </div>
              <button
                type="button"
                onClick={onExitTour}
                aria-label="Exit guided tour"
                className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{currentStep.narration}</p>
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={onPrevTourStep}
                disabled={tourStepIndex === 0}
                className="px-2.5 py-1 rounded bg-white/8 hover:bg-white/14 disabled:opacity-40 text-xs text-white flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={onNextTourStep}
                className="px-3 py-1 rounded bg-sky-500/25 hover:bg-sky-500/35 border border-sky-400/35 text-xs font-medium text-sky-100 flex items-center gap-1 cursor-pointer"
              >
                <span>{tourStepIndex + 1 === activeTour.steps.length ? 'Finish Tour' : 'Next Stop'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Hover Prompt (only when hovering an interactive 3D object) */}
      {hoveredObjectName && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-20 pointer-events-none px-3.5 py-1.5 rounded-lg bg-[#080c18]/90 border border-white/15 text-xs font-medium text-white shadow-lg whitespace-nowrap">
          Inspect: {hoveredObjectName}
        </div>
      )}
    </>
  );
};
