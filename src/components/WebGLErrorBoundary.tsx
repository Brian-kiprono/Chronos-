import React from 'react';
import { ERAS } from '../data/historicalData';
import type { EraId, HistoricalObject } from '../types/chronos';

interface FallbackProps {
  reason?: string;
  currentEraId: EraId;
  onSelectEra: (eraId: EraId) => void;
  onSelectArtifact: (obj: HistoricalObject) => void;
}

export const AccessibleEncyclopediaFallback: React.FC<FallbackProps> = ({
  reason,
  currentEraId,
  onSelectEra,
  onSelectArtifact
}) => {
  const current = ERAS.find((e) => e.id === currentEraId) || ERAS[1];

  return (
    <div className="fixed inset-0 pt-14 pb-28 overflow-y-auto chronos-scroll bg-[#070b14] px-4 sm:px-8 py-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-100">
          3D WebGL viewport is currently unavailable ({reason || 'hardware acceleration disabled'}). The complete CHRONOS historical archive, timeline, comparisons, tours, and artifact catalog remain fully accessible below.
        </div>

        <div className="flex flex-wrap gap-2">
          {ERAS.map((era) => (
            <button
              key={era.id}
              type="button"
              onClick={() => onSelectEra(era.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border ${
                era.id === current.id
                  ? 'bg-[#f4f1ea] text-[#060913] border-[#f4f1ea]'
                  : 'bg-white/5 text-slate-300 border-white/10 hover:text-white'
              }`}
            >
              {era.shortName}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-white/12 bg-white/[0.03] p-6 space-y-4">
          <div className="text-xs font-mono-tabular text-slate-400">
            {current.dateLabel} · {current.location}
          </div>
          <h2 className="font-display text-4xl font-semibold text-white">{current.name}</h2>
          <p className="text-slate-200 leading-relaxed max-w-3xl">{current.overview}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {current.objects.map((obj) => (
              <button
                key={obj.id}
                type="button"
                onClick={() => onSelectArtifact(obj)}
                className="p-4 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] text-left space-y-1 cursor-pointer"
              >
                <div className="text-xs text-slate-400">{obj.category} · {obj.dateLabel}</div>
                <div className="font-display text-xl font-semibold text-white">{obj.name}</div>
                <div className="text-xs text-slate-300">{obj.summary}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Scene rendering interrupted' };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}
