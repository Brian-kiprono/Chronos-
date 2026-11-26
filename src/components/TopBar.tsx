import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ActiveModal, EraId } from '../types/chronos';

interface TopBarProps {
  currentEraId: EraId;
  activeModal: ActiveModal;
  immersiveMode: boolean;
  onOpenModal: (modal: ActiveModal) => void;
  onPrimaryAction: () => void;
  onLogoClick: () => void;
}

const NAV_LINKS: Array<{ id: ActiveModal; label: string }> = [
  { id: 'navigator', label: 'Explore' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'discoveries', label: 'Discoveries' },
  { id: 'about', label: 'About' },
  { id: 'settings', label: 'Settings' }
];

export const TopBar: React.FC<TopBarProps> = ({
  currentEraId,
  activeModal,
  immersiveMode,
  onOpenModal,
  onPrimaryAction,
  onLogoClick
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (immersiveMode) {
    return null;
  }

  const primaryLabel = currentEraId === 'facility' ? 'Explore History' : 'Time Machine';

  return (
    <header className="fixed top-0 left-0 right-0 z-30 border-b border-white/10 bg-[#060913]/88 px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 sm:gap-8">
      {/* Zone 1: Single text element wordmark */}
      <button
        type="button"
        onClick={onLogoClick}
        className="font-display text-2xl font-bold tracking-[0.14em] text-[#f4f1ea] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 cursor-pointer"
        aria-label="CHRONOS — Return to Time Machine Chamber"
      >
        CHRONOS
      </button>

      {/* Zone 2: 5 concise single-line text navigation links */}
      <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
        {NAV_LINKS.map((link) => {
          const isActive = activeModal === link.id;
          return (
            <button
              key={link.id}
              type="button"
              onClick={() => onOpenModal(isActive ? 'none' : link.id)}
              className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 ${
                isActive
                  ? 'text-white border-sky-400'
                  : 'text-slate-300 border-transparent hover:text-white hover:border-white/30'
              }`}
            >
              {link.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: 1 primary action + mobile menu button */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onPrimaryAction}
          className="px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#f4f1ea] text-[#060913] hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        >
          {primaryLabel}
        </button>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-14 left-0 right-0 bg-[#080c18]/96 border-b border-white/10 px-4 py-3 flex flex-col gap-1 z-40">
          {NAV_LINKS.map((link) => {
            const isActive = activeModal === link.id;
            return (
              <button
                key={link.id}
                type="button"
                onClick={() => {
                  onOpenModal(isActive ? 'none' : link.id);
                  setMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
