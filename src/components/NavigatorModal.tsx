import React, { useState } from 'react';
import { X, ArrowRight, Compass } from 'lucide-react';
import { ERAS } from '../data/historicalData';
import type { EraDefinition, EraId } from '../types/chronos';

interface NavigatorModalProps {
  currentEraId: EraId;
  discoveredIds: Set<string>;
  onSelectEra: (eraId: EraId) => void;
  onClose: () => void;
}

const EPOCH_FILTERS: Array<EraDefinition['epoch'] | 'All'> = [
  'All',
  'Deep Time',
  'Antiquity',
  'Post-Classical',
  'Modernity',
  'Speculative'
];

export const NavigatorModal: React.FC<NavigatorModalProps> = ({
  currentEraId,
  discoveredIds,
  onSelectEra,
  onClose
}) => {
  const [epochFilter, setEpochFilter] = useState<EraDefinition['epoch'] | 'All'>('All');

  const eras = ERAS.filter((e) =>
    epochFilter === 'All' ? true : e.epoch === epochFilter
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Time Travel Destination Navigator"
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-[#090d18] border border-white/14 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5" />
              <span>10 Historical & Speculative Destinations · 1 Calibration Hub</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#f4f1ea] mt-0.5">
              Time Travel Navigator
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigator"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 sm:px-7 py-3 border-b border-white/8 flex items-center gap-2 overflow-x-auto chronos-scroll bg-white/[0.02]">
          {EPOCH_FILTERS.map((ep) => (
            <button
              key={ep}
              type="button"
              onClick={() => setEpochFilter(ep)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                epochFilter === ep
                  ? 'bg-[#f4f1ea] text-[#060913]'
                  : 'bg-white/6 text-slate-300 hover:text-white hover:bg-white/12'
              }`}
            >
              {ep === 'All' ? 'All Destinations' : ep}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto chronos-scroll p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {eras.map((era) => {
            const isCurrent = era.id === currentEraId;
            const foundCount = era.objects.filter((o) => discoveredIds.has(o.id)).length;
            return (
              <div
                key={era.id}
                className={`rounded-xl border p-4 flex flex-col justify-between gap-4 transition-colors ${
                  isCurrent
                    ? 'bg-sky-500/10 border-sky-400/50'
                    : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                    <span className="font-mono-tabular truncate">{era.dateLabel}</span>
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: era.atmosphere.accentHex }}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-white leading-tight">
                    {era.name}
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{era.tagline}</p>
                </div>

                <div className="pt-3 border-t border-white/8 flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400 tabular-nums">
                    {foundCount}/{era.objects.length} Discovered
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectEra(era.id);
                      onClose();
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-sky-500/25 text-sky-100 border border-sky-400/40'
                        : 'bg-[#f4f1ea] text-[#060913] hover:bg-white'
                    }`}
                  >
                    <span>{isCurrent ? 'Active' : 'Enter Era'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
