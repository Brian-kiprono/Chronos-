import React, { useState } from 'react';
import { X, GitCompare } from 'lucide-react';
import { ERA_MAP, ERAS } from '../data/historicalData';
import type { EraComparisonProfile, EraId } from '../types/chronos';

interface CompareModalProps {
  initialEraId: EraId;
  onTravelToEra: (eraId: EraId) => void;
  onClose: () => void;
}

const DIMENSIONS: Array<{ key: keyof EraComparisonProfile; label: string }> = [
  { key: 'architecture', label: 'Architecture' },
  { key: 'technology', label: 'Technology' },
  { key: 'government', label: 'Government & Society' },
  { key: 'dailyLife', label: 'Daily Life' },
  { key: 'engineering', label: 'Engineering' },
  { key: 'culture', label: 'Culture & Knowledge' }
];

export const CompareModal: React.FC<CompareModalProps> = ({
  initialEraId,
  onTravelToEra,
  onClose
}) => {
  const historicalEras = ERAS.filter((e) => e.id !== 'facility');
  const [eraA, setEraA] = useState<EraId>(
    initialEraId === 'facility' ? 'egypt' : initialEraId
  );
  const [eraB, setEraB] = useState<EraId>(
    initialEraId === 'rome' ? 'industrial' : 'rome'
  );

  const defA = ERA_MAP[eraA];
  const defB = ERA_MAP[eraB];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compare Historical Eras"
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-[#090d18] border border-white/14 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <GitCompare className="w-3.5 h-3.5" />
              <span>Comparative Historiography Matrix</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#f4f1ea]">
              Compare Two Civilizations
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close comparison"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selectors */}
        <div className="px-5 sm:px-7 py-4 border-b border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white/[0.02]">
          <div className="space-y-1.5">
            <label htmlFor="compare-era-a" className="block text-xs font-medium text-slate-400">
              First Period
            </label>
            <div className="flex items-center gap-2">
              <select
                id="compare-era-a"
                value={eraA}
                onChange={(e) => setEraA(e.target.value as EraId)}
                className="flex-1 rounded-lg bg-[#101626] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
              >
                {historicalEras.map((er) => (
                  <option key={er.id} value={er.id}>
                    {er.name} ({er.dateLabel})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  onTravelToEra(eraA);
                  onClose();
                }}
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/16 text-xs font-medium text-white whitespace-nowrap cursor-pointer"
              >
                Visit
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="compare-era-b" className="block text-xs font-medium text-slate-400">
              Second Period
            </label>
            <div className="flex items-center gap-2">
              <select
                id="compare-era-b"
                value={eraB}
                onChange={(e) => setEraB(e.target.value as EraId)}
                className="flex-1 rounded-lg bg-[#101626] border border-white/15 px-3 py-2 text-sm text-white focus:outline-none focus:border-sky-400"
              >
                {historicalEras.map((er) => (
                  <option key={er.id} value={er.id}>
                    {er.name} ({er.dateLabel})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  onTravelToEra(eraB);
                  onClose();
                }}
                className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/16 text-xs font-medium text-white whitespace-nowrap cursor-pointer"
              >
                Visit
              </button>
            </div>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="flex-1 overflow-y-auto chronos-scroll p-5 sm:p-7 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2 border-b border-white/10">
            <div>
              <div className="font-display text-2xl font-semibold text-white">{defA.name}</div>
              <div className="text-xs font-mono-tabular text-slate-400">{defA.dateLabel}</div>
            </div>
            <div>
              <div className="font-display text-2xl font-semibold text-white">{defB.name}</div>
              <div className="text-xs font-mono-tabular text-slate-400">{defB.dateLabel}</div>
            </div>
          </div>

          {DIMENSIONS.map((dim) => (
            <div
              key={dim.key}
              className="rounded-xl border border-white/10 bg-white/[0.025] p-4 space-y-2.5"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                {dim.label}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-200 leading-relaxed">
                <div>{defA.comparison[dim.key]}</div>
                <div className="md:border-l md:border-white/10 md:pl-4">{defB.comparison[dim.key]}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
