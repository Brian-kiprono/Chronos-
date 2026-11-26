import React from 'react';
import { X, ArrowRight, BookOpen } from 'lucide-react';
import { ERA_MAP, OBJECT_MAP } from '../data/historicalData';
import type { HistoricalObject } from '../types/chronos';

interface ArtifactDrawerProps {
  artifact: HistoricalObject | null;
  onClose: () => void;
  onNavigateObject: (obj: HistoricalObject) => void;
}

const EPISTEMIC_LABEL: Record<HistoricalObject['epistemicStatus'], string> = {
  documented: 'Documented Historical Record',
  interpreted: 'Archaeological Interpretation',
  speculative: 'Speculative Projection'
};

export const ArtifactDrawer: React.FC<ArtifactDrawerProps> = ({
  artifact,
  onClose,
  onNavigateObject
}) => {
  if (!artifact) return null;

  const era = ERA_MAP[artifact.eraId];
  const relatedObjects = artifact.relatedIds
    .map((id) => OBJECT_MAP[id])
    .filter((o): o is HistoricalObject => Boolean(o));

  return (
    <aside
      aria-label="Artifact Information Panel"
      className="fixed z-30 right-3 sm:right-6 left-3 sm:left-auto top-auto sm:top-20 bottom-28 sm:bottom-32 max-h-[52vh] sm:max-h-none sm:w-[390px] rounded-xl bg-[#090d18]/94 border border-white/12 shadow-2xl flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-white/10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {/* Zero-pill metadata line with clean typographic separators */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 mb-1.5">
            <span>{artifact.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{artifact.dateLabel}</span>
          </div>
          <h2 className="font-display text-2xl sm:text-[26px] font-semibold leading-tight text-[#f4f1ea]">
            {artifact.name}
          </h2>
          <div className="mt-1 text-xs text-slate-400">
            <span>{era.name}</span>
            <span aria-hidden="true"> · </span>
            <span className={artifact.epistemicStatus === 'speculative' ? 'text-teal-300' : 'text-amber-300/90'}>
              {EPISTEMIC_LABEL[artifact.epistemicStatus]}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close artifact panel"
          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto chronos-scroll px-5 py-4 space-y-5 text-sm leading-relaxed text-slate-200">
        <p className="text-[15px] text-white/95 font-medium leading-relaxed">{artifact.summary}</p>

        <section className="space-y-1.5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Historical Significance
          </h3>
          <p className="text-slate-300">{artifact.significance}</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Key Observations
          </h3>
          <ul className="space-y-2 text-slate-300">
            {artifact.details.map((detail, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="text-slate-500 mt-0.5 shrink-0 font-mono-tabular text-xs">0{i + 1}.</span>
                <span>{detail}</span>
              </li>
            ))}
          </ul>
        </section>

        {artifact.scholarlyNote && (
          <section className="p-3.5 rounded-lg bg-white/[0.04] border border-white/10 space-y-1">
            <div className="text-xs font-semibold text-amber-200/90">
              Scholarly Interpretation & Debate
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{artifact.scholarlyNote}</p>
          </section>
        )}

        <section className="pt-2 border-t border-white/10 flex items-start gap-2 text-xs text-slate-400">
          <BookOpen className="w-3.5 h-3.5 mt-0.5 shrink-0 text-slate-400" />
          <span>Source: {artifact.sourceReference}</span>
        </section>

        {relatedObjects.length > 0 && (
          <section className="pt-2 border-t border-white/10 space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Related Discoveries
            </h3>
            <div className="space-y-1.5">
              {relatedObjects.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onNavigateObject(rel)}
                  className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-white/8 text-left transition-colors flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100 truncate">{rel.name}</div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {ERA_MAP[rel.eraId].shortName} · {rel.dateLabel}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
};
