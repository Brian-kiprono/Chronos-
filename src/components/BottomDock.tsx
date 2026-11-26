import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Compass,
  GitCompare,
  HelpCircle,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  Volume2,
  VolumeX,
  Sparkles,
  Route
} from 'lucide-react';
import type { ActiveModal, EraDefinition, HistoricalObject } from '../types/chronos';

interface BottomDockProps {
  currentEra: EraDefinition;
  selectedObjectId: string | null;
  discoveredIds: Set<string>;
  dockCollapsed: boolean;
  immersiveMode: boolean;
  isTransitioning: boolean;
  soundEnabled: boolean;
  isFullscreen: boolean;
  onToggleCollapse: () => void;
  onExitImmersive: () => void;
  onPrevEra: () => void;
  onNextEra: () => void;
  onActivateMachine: () => void;
  onSelectObject: (obj: HistoricalObject) => void;
  onOpenModal: (modal: ActiveModal) => void;
  onToggleSound: () => void;
  onToggleFullscreen: () => void;
  onResetCamera: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  currentEra,
  selectedObjectId,
  discoveredIds,
  dockCollapsed,
  immersiveMode,
  isTransitioning,
  soundEnabled,
  isFullscreen,
  onToggleCollapse,
  onExitImmersive,
  onPrevEra,
  onNextEra,
  onActivateMachine,
  onSelectObject,
  onOpenModal,
  onToggleSound,
  onToggleFullscreen,
  onResetCamera
}) => {
  if (immersiveMode) {
    return (
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30">
        <button
          type="button"
          onClick={onExitImmersive}
          className="px-4 py-2 rounded-lg bg-[#080c18]/90 border border-white/15 text-xs font-medium text-slate-200 hover:text-white hover:border-white/30 transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <ChevronUp className="w-3.5 h-3.5" />
          <span>Show Controls (H)</span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-30 w-[min(960px,95vw)] flex flex-col items-center pointer-events-none">
      {/* Collapse Handle */}
      <button
        type="button"
        onClick={onToggleCollapse}
        className="pointer-events-auto mb-1.5 px-3 py-1 rounded-md bg-[#080c18]/90 border border-white/12 text-[11px] font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        aria-label={dockCollapsed ? 'Show bottom controls' : 'Hide bottom controls for immersive mode'}
      >
        {dockCollapsed ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        <span>{dockCollapsed ? 'Show Controls' : 'Hide Controls'}</span>
      </button>

      {!dockCollapsed && (
        <div className="pointer-events-auto w-full rounded-xl bg-[#080c18]/92 border border-white/12 shadow-2xl overflow-hidden">
          {/* Interactive Artifacts Strip for Current Era */}
          {currentEra.objects.length > 0 && (
            <div className="px-3 py-2 border-b border-white/8 flex items-center gap-1.5 overflow-x-auto chronos-scroll">
              <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0 mr-1">
                Artifacts:
              </span>
              {currentEra.objects.map((obj) => {
                const isSelected = selectedObjectId === obj.id;
                const isFound = discoveredIds.has(obj.id);
                return (
                  <button
                    key={obj.id}
                    type="button"
                    onClick={() => onSelectObject(obj)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border ${
                      isSelected
                        ? 'bg-white text-[#060913] border-white'
                        : isFound
                          ? 'bg-white/10 text-slate-100 border-white/15 hover:bg-white/16'
                          : 'bg-transparent text-slate-300 border-white/10 hover:text-white hover:border-white/25'
                    }`}
                  >
                    {obj.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* Main Control Row */}
          <div className="px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
            {/* Era Stepper & Current Era Identity */}
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={onPrevEra}
                disabled={isTransitioning}
                aria-label="Previous Era"
                className="p-2 rounded-lg bg-white/6 hover:bg-white/12 disabled:opacity-40 text-slate-200 transition-colors cursor-pointer shrink-0 min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('timeline')}
                className="px-2.5 py-1 rounded-lg hover:bg-white/8 text-left transition-colors cursor-pointer min-w-0"
                title="Open Interactive Timeline"
              >
                <div className="text-xs sm:text-sm font-semibold text-white truncate max-w-[160px] sm:max-w-[230px]">
                  {currentEra.name}
                </div>
                <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
                  {currentEra.dateLabel}
                </div>
              </button>

              <button
                type="button"
                onClick={onNextEra}
                disabled={isTransitioning}
                aria-label="Next Era"
                className="p-2 rounded-lg bg-white/6 hover:bg-white/12 disabled:opacity-40 text-slate-200 transition-colors cursor-pointer shrink-0 min-w-[36px] min-h-[36px] flex items-center justify-center"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Action & Feature Controls */}
            <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-end">
              {currentEra.id === 'facility' ? (
                <button
                  type="button"
                  onClick={onActivateMachine}
                  disabled={isTransitioning}
                  className="px-3 py-1.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 hover:bg-sky-500/30 text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Activate Time Machine</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenModal('navigator')}
                  className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-slate-100 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Destinations</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onOpenModal('tours')}
                className="px-2.5 py-1.5 rounded-lg bg-white/6 hover:bg-white/14 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                title="Guided Historical Tours"
              >
                <Route className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Tours</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('compare')}
                className="px-2.5 py-1.5 rounded-lg bg-white/6 hover:bg-white/14 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                title="Compare Civilizations"
              >
                <GitCompare className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Compare</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('quiz')}
                className="px-2.5 py-1.5 rounded-lg bg-white/6 hover:bg-white/14 text-slate-200 text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                title="Knowledge Challenge"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Quiz</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenModal('search')}
                aria-label="Search Historical Archive"
                title="Search (Ctrl+K)"
                className="p-2 rounded-lg bg-white/6 hover:bg-white/14 text-slate-200 transition-colors cursor-pointer shrink-0"
              >
                <Search className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onResetCamera}
                aria-label="Reset Camera View"
                title="Reset Camera View"
                className="p-2 rounded-lg bg-white/6 hover:bg-white/14 text-slate-200 transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
                title={soundEnabled ? 'Mute Audio' : 'Enable Audio'}
                className="p-2 rounded-lg bg-white/6 hover:bg-white/14 text-slate-200 transition-colors cursor-pointer shrink-0"
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-sky-300" /> : <VolumeX className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={onToggleFullscreen}
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                className="hidden sm:flex p-2 rounded-lg bg-white/6 hover:bg-white/14 text-slate-200 transition-colors cursor-pointer shrink-0 items-center justify-center"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
