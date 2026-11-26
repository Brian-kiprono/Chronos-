import React from 'react';
import { X, Volume2, Sliders, Info, RotateCcw } from 'lucide-react';
import type { ChronosSettings, GraphicsQuality } from '../types/chronos';

interface SettingsModalProps {
  settings: ChronosSettings;
  onUpdateSettings: (patch: Partial<ChronosSettings>) => void;
  onResetDiscoveries: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetDiscoveries,
  onClose
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="CHRONOS Settings"
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#090d18] border border-white/14 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-300" />
            <h2 className="font-display text-2xl font-semibold text-[#f4f1ea]">Settings</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 text-sm text-slate-200 max-h-[75vh] overflow-y-auto chronos-scroll">
          {/* Audio */}
          <section className="space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Sound & Atmosphere</span>
            </div>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs text-slate-300">
                <span>Master Volume</span>
                <span className="font-mono-tabular">{Math.round(settings.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(settings.masterVolume * 100)}
                onChange={(e) => onUpdateSettings({ masterVolume: Number(e.target.value) / 100 })}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-slate-200">Historical Ambient Soundscapes</span>
              <input
                type="checkbox"
                checked={settings.ambientEnabled}
                onChange={(e) => onUpdateSettings({ ambientEnabled: e.target.checked })}
                className="w-4 h-4 accent-sky-400"
              />
            </label>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <span className="text-slate-200">Interface & Transition Sound Effects</span>
              <input
                type="checkbox"
                checked={settings.sfxEnabled}
                onChange={(e) => onUpdateSettings({ sfxEnabled: e.target.checked })}
                className="w-4 h-4 accent-sky-400"
              />
            </label>
          </section>

          {/* Rendering & Motion */}
          <section className="space-y-3 pt-3 border-t border-white/10">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Visuals & Accessibility
            </div>

            <div className="space-y-1.5">
              <div className="text-xs text-slate-300">Rendering Resolution Profile</div>
              <div className="grid grid-cols-3 gap-2">
                {(['auto', 'high', 'balanced'] as GraphicsQuality[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onUpdateSettings({ graphicsQuality: q })}
                    className={`py-2 px-3 rounded-lg text-xs font-medium capitalize cursor-pointer border ${
                      settings.graphicsQuality === q
                        ? 'bg-[#f4f1ea] text-[#060913] border-[#f4f1ea]'
                        : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between py-1 cursor-pointer">
              <div>
                <div className="text-slate-200">Reduced Motion Mode</div>
                <div className="text-xs text-slate-400">Minimizes camera sweeps and particle velocity</div>
              </div>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => onUpdateSettings({ reducedMotion: e.target.checked })}
                className="w-4 h-4 accent-sky-400"
              />
            </label>
          </section>

          {/* Data Reset */}
          <section className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-slate-200">Discovery Journal Storage</div>
              <div className="text-xs text-slate-400">Stored locally in your browser</div>
            </div>
            <button
              type="button"
              onClick={onResetDiscoveries}
              className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-rose-500/20 hover:text-rose-200 border border-white/10 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Clear Progress</span>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};

interface AboutModalProps {
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ onClose }) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="About CHRONOS"
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-3 sm:p-6"
    >
      <div className="w-full max-w-2xl max-h-[86vh] rounded-2xl bg-[#090d18] border border-white/14 shadow-2xl flex flex-col overflow-hidden">
        <div className="px-5 sm:px-7 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" />
              <span>Curatorial Note & Methodology</span>
            </div>
            <h2 className="font-display text-3xl font-semibold text-[#f4f1ea]">
              About CHRONOS
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto chronos-scroll p-5 sm:p-7 space-y-5 text-sm text-slate-300 leading-relaxed">
          <p className="text-slate-100 text-[15px]">
            CHRONOS is an interactive 3D historical museum experience built to connect architectural reconstruction, atmospheric sound design, and museum-grade historiography across ten civilizational eras.
          </p>

          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Historical Accuracy & Epistemic Transparency
            </h3>
            <p>
              Every exhibit distinguishes clearly between <strong className="text-white">Documented Historical Records</strong> (attested by archaeology, epigraphy, and archival collections), <strong className="text-white">Archaeological Interpretations</strong> (where multiple scholarly hypotheses remain active), and <strong className="text-teal-300">Speculative Projections</strong> (clearly flagged in the Future destination).
            </p>
          </section>

          <section className="space-y-2 pt-2 border-t border-white/10">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Navigation & Keyboard Shortcuts
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/8 flex justify-between">
                <span>Drag / Touch</span>
                <span className="text-slate-400">Orbit 3D camera</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/8 flex justify-between">
                <span>Scroll / Pinch</span>
                <span className="text-slate-400">Zoom in & out</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/8 flex justify-between">
                <span>Arrow Left / Right</span>
                <span className="text-slate-400">Previous / Next Era</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/8 flex justify-between">
                <span>Key H</span>
                <span className="text-slate-400">Toggle Immersive Mode</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/8 flex justify-between">
                <span>Key / or Ctrl+K</span>
                <span className="text-slate-400">Search Archive</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/8 flex justify-between">
                <span>Escape</span>
                <span className="text-slate-400">Close active panel</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
