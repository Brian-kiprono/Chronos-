import React, { useState } from 'react';
import { X, ArrowRight, CheckCircle2, Circle } from 'lucide-react';
import { ALL_OBJECTS, ERA_MAP, ERAS } from '../data/historicalData';
import type { EraId, HistoricalObject } from '../types/chronos';

interface DiscoveriesModalProps {
  discoveredIds: Set<string>;
  onSelectArtifact: (obj: HistoricalObject) => void;
  onClose: () => void;
}

export const DiscoveriesModal: React.FC<DiscoveriesModalProps> = ({
  discoveredIds,
  onSelectArtifact,
  onClose
}) => {
  const [filterEra, setFilterEra] = useState<EraId | 'all'>('all');

  const totalCount = ALL_OBJECTS.length;
  const discoveredCount = ALL_OBJECTS.filter((o) => discoveredIds.has(o.id)).length;
  const pct = totalCount > 0 ? Math.round((discoveredCount / totalCount) * 100) : 0;

  const visibleObjects = ALL_OBJECTS.filter((o) =>
    filterEra === 'all' ? true : o.eraId === filterEra
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Historical Discovery Journal"
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-[#090d18] border border-white/14 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-white/10 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400 tabular-nums">
              Personal Field Archive · {discoveredCount} of {totalCount} Artifacts Recorded ({pct}%)
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#f4f1ea]">
              Historical Discovery Journal
            </h2>
            <div className="mt-2.5 w-64 sm:w-80 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-sky-400 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close discovery journal"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-7 py-3 border-b border-white/8 flex items-center gap-1.5 overflow-x-auto chronos-scroll bg-white/[0.02]">
          <button
            type="button"
            onClick={() => setFilterEra('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              filterEra === 'all'
                ? 'bg-[#f4f1ea] text-[#060913]'
                : 'bg-white/6 text-slate-300 hover:text-white'
            }`}
          >
            All Eras
          </button>
          {ERAS.map((era) => (
            <button
              key={era.id}
              type="button"
              onClick={() => setFilterEra(era.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                filterEra === era.id
                  ? 'bg-[#f4f1ea] text-[#060913]'
                  : 'bg-white/6 text-slate-300 hover:text-white'
              }`}
            >
              {era.shortName}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto chronos-scroll p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {visibleObjects.map((obj) => {
            const found = discoveredIds.has(obj.id);
            const era = ERA_MAP[obj.eraId];
            return (
              <div
                key={obj.id}
                className={`rounded-xl border p-4 flex items-start justify-between gap-3 ${
                  found
                    ? 'bg-white/[0.04] border-white/15'
                    : 'bg-white/[0.015] border-white/8 opacity-80'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    {found ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    )}
                    <span className="truncate">
                      {era.shortName} · {obj.dateLabel}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-white truncate">
                    {obj.name}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
                    {obj.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectArtifact(obj);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/18 text-xs font-medium text-white flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                >
                  <span>{found ? 'Revisit' : 'Inspect'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
