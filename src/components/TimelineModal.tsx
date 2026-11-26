import React, { useState } from 'react';
import { X, ArrowRight, ZoomIn } from 'lucide-react';
import { ERAS, formatHistoricalYear } from '../data/historicalData';
import type { EraDefinition, EraId } from '../types/chronos';

interface TimelineModalProps {
  currentEraId: EraId;
  discoveredIds: Set<string>;
  onSelectEra: (eraId: EraId) => void;
  onClose: () => void;
}

type TimelineZoom = 'all' | 'deep' | 'antiquity' | 'postclassical' | 'modern';

const ZOOM_OPTIONS: Array<{ id: TimelineZoom; label: string; rangeLabel: string }> = [
  { id: 'all', label: 'Full Chronology', rangeLabel: '300,000 BCE – 2300+ CE' },
  { id: 'deep', label: 'Deep Time', rangeLabel: '300,000 – 10,000 BCE' },
  { id: 'antiquity', label: 'Antiquity', rangeLabel: '2686 BCE – 476 CE' },
  { id: 'postclassical', label: 'Medieval & Renaissance', rangeLabel: '1000 – 1600 CE' },
  { id: 'modern', label: 'Industrial to Future', rangeLabel: '1760 – 2300+ CE' }
];

export const TimelineModal: React.FC<TimelineModalProps> = ({
  currentEraId,
  discoveredIds,
  onSelectEra,
  onClose
}) => {
  const [zoom, setZoom] = useState<TimelineZoom>('all');

  const chronologicalEras = ERAS.filter((e) => e.id !== 'facility').filter((e) => {
    if (zoom === 'deep') return e.epoch === 'Deep Time';
    if (zoom === 'antiquity') return e.epoch === 'Antiquity';
    if (zoom === 'postclassical') return e.epoch === 'Post-Classical';
    if (zoom === 'modern') return e.epoch === 'Modernity' || e.epoch === 'Speculative';
    return true;
  });

  const activeZoomMeta = ZOOM_OPTIONS.find((z) => z.id === zoom)!;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CHRONOS Interactive Historical Timeline"
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-5xl max-h-[88vh] rounded-2xl bg-[#090d18] border border-white/14 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 sm:px-7 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-mono-tabular text-slate-400">
              Chronological Scale · {activeZoomMeta.rangeLabel}
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#f4f1ea]">
              The CHRONOS Timeline
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close timeline"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Zoom Filter Bar */}
        <div className="px-5 sm:px-7 py-3 border-b border-white/8 flex items-center gap-2 overflow-x-auto chronos-scroll bg-white/[0.02]">
          <ZoomIn className="w-4 h-4 text-slate-400 shrink-0 mr-1" />
          {ZOOM_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setZoom(opt.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                zoom === opt.id
                  ? 'bg-[#f4f1ea] text-[#060913]'
                  : 'bg-white/6 text-slate-300 hover:text-white hover:bg-white/12'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Chronological Rail / List */}
        <div className="flex-1 overflow-y-auto chronos-scroll p-5 sm:p-7">
          <div className="relative space-y-4">
            {chronologicalEras.map((era: EraDefinition) => {
              const isCurrent = era.id === currentEraId;
              const foundCount = era.objects.filter((o) => discoveredIds.has(o.id)).length;
              const startStr = formatHistoricalYear(era.startYear);
              const endStr =
                era.id === 'future'
                  ? '2300+ CE (Speculative)'
                  : era.startYear === era.endYear
                    ? startStr
                    : formatHistoricalYear(era.endYear);

              return (
                <div
                  key={era.id}
                  className={`rounded-xl border p-4 sm:p-5 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                    isCurrent
                      ? 'bg-sky-500/10 border-sky-400/50'
                      : 'bg-white/[0.03] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-400">
                      <span className="font-mono-tabular text-sky-300">
                        {startStr} — {endStr}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{era.epoch}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {foundCount}/{era.objects.length} Artifacts Discovered
                      </span>
                      {era.epistemicStatus === 'speculative' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-teal-300">Speculative Projection</span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-2xl font-semibold text-white">
                      {era.name}
                      {isCurrent && (
                        <span className="ml-2.5 text-xs font-sans font-medium text-sky-300 align-middle">
                          (Current Destination)
                        </span>
                      )}
                    </h3>

                    <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                      {era.tagline}
                    </p>

                    <div className="pt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                      {era.keyDevelopments.slice(0, 3).map((dev) => (
                        <span key={dev.title}>
                          <strong className="text-slate-200 font-medium">{dev.title}</strong> ({dev.dateLabel})
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectEra(era.id);
                      onClose();
                    }}
                    className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      isCurrent
                        ? 'bg-sky-500/25 text-sky-100 border border-sky-400/40'
                        : 'bg-[#f4f1ea] text-[#060913] hover:bg-white'
                    }`}
                  >
                    <span>{isCurrent ? 'Stay Here' : 'Travel to Era'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
