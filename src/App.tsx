import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/SoundEngine';
import { ArtifactDrawer } from './components/ArtifactDrawer';
import { BottomDock } from './components/BottomDock';
import { CompareModal } from './components/CompareModal';
import { DiscoveriesModal } from './components/DiscoveriesModal';
import { EraInfoBar } from './components/EraInfoBar';
import { NavigatorModal } from './components/NavigatorModal';
import { AboutModal, SettingsModal } from './components/SettingsAboutModals';
import { TimelineModal } from './components/TimelineModal';
import { TopBar } from './components/TopBar';
import { QuizModal, SearchModal, ToursModal } from './components/ToursQuizSearchModals';
import { AccessibleEncyclopediaFallback, WebGLErrorBoundary } from './components/WebGLErrorBoundary';
import { ERA_MAP, ERAS, OBJECT_MAP } from './data/historicalData';
import { ChronosEngine } from './three/ChronosEngine';
import type {
  ActiveModal,
  ChronosSettings,
  EraId,
  GuidedTour,
  HistoricalObject
} from './types/chronos';

const STORAGE_DISCOVERIES_KEY = 'chronos_discoveries_v1';
const STORAGE_SETTINGS_KEY = 'chronos_settings_v1';

function loadDiscoveries(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_DISCOVERIES_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function loadSettings(): ChronosSettings {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const defaults: ChronosSettings = {
    masterVolume: 0.55,
    ambientEnabled: true,
    sfxEnabled: true,
    graphicsQuality: 'auto',
    reducedMotion: Boolean(prefersReduced),
    immersiveAutoHide: false
  };
  try {
    const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ChronosEngine | null>(null);

  const [sceneReady, setSceneReady] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  const [currentEraId, setCurrentEraId] = useState<EraId>('facility');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [hoveredObjectId, setHoveredObjectId] = useState<string | null>(null);
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);

  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [immersiveMode, setImmersiveMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [discoveredIds, setDiscoveredIds] = useState<Set<string>>(() => loadDiscoveries());
  const [settings, setSettings] = useState<ChronosSettings>(() => loadSettings());
  const [soundActive, setSoundActive] = useState(false);

  const [activeTour, setActiveTour] = useState<GuidedTour | null>(null);
  const [tourStepIndex, setTourStepIndex] = useState(0);

  const currentEra = ERA_MAP[currentEraId];
  const selectedArtifact = selectedObjectId ? OBJECT_MAP[selectedObjectId] ?? null : null;
  const hoveredArtifactName = hoveredObjectId ? OBJECT_MAP[hoveredObjectId]?.name ?? null : null;

  const recordDiscovery = useCallback((objectId: string) => {
    setDiscoveredIds((prev) => {
      if (prev.has(objectId)) return prev;
      const next = new Set(prev);
      next.add(objectId);
      try {
        localStorage.setItem(STORAGE_DISCOVERIES_KEY, JSON.stringify(Array.from(next)));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const handleSelectObjectFrom3D = useCallback(
    (objectId: string | null) => {
      setSelectedObjectId(objectId);
      if (objectId) {
        soundEngine.playSelectObject();
        recordDiscovery(objectId);
      }
    },
    [recordDiscovery]
  );

  // Store live callbacks in ref so Three.js mount effect runs strictly once
  const callbacksRef = useRef({
    onReady: () => setSceneReady(true),
    onWebGLUnavailable: (reason: string) => {
      setWebglError(reason);
      setSceneReady(true);
    },
    onTransitionState: (transitioning: boolean, target: EraId) => {
      setIsTransitioning(transitioning);
      if (!transitioning) {
        setCurrentEraId(target);
      }
    },
    onHoverObject: (id: string | null) => {
      setHoveredObjectId(id);
      if (id) soundEngine.playHover();
    },
    onSelectObject: handleSelectObjectFrom3D,
    onFirstInteraction: () => {
      if (!soundEngine.isUnlocked()) {
        const ok = soundEngine.unlock();
        if (ok) setSoundActive(true);
      }
    }
  });

  useEffect(() => {
    callbacksRef.current.onSelectObject = handleSelectObjectFrom3D;
  }, [handleSelectObjectFrom3D]);

  // Initialize Three.js WebGL Engine once
  useEffect(() => {
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const safetyTimer = window.setTimeout(() => {
      setSceneReady(true);
    }, 2400);

    const engine = new ChronosEngine(mountEl, {
      onReady: () => callbacksRef.current.onReady(),
      onWebGLUnavailable: (r) => callbacksRef.current.onWebGLUnavailable(r),
      onTransitionState: (t, e) => callbacksRef.current.onTransitionState(t, e),
      onHoverObject: (id) => callbacksRef.current.onHoverObject(id),
      onSelectObject: (id) => callbacksRef.current.onSelectObject(id),
      onFirstInteraction: () => callbacksRef.current.onFirstInteraction()
    });
    engineRef.current = engine;

    return () => {
      window.clearTimeout(safetyTimer);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync settings to Engine + SoundEngine + localStorage
  useEffect(() => {
    engineRef.current?.setReducedMotion(settings.reducedMotion);
    engineRef.current?.setQuality(settings.graphicsQuality);
    soundEngine.setSettings(settings.masterVolume, settings.ambientEnabled, settings.sfxEnabled);
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Sync ambient atmosphere whenever era changes
  useEffect(() => {
    soundEngine.setAmbientProfile(ERA_MAP[currentEraId].atmosphere.ambientSound);
  }, [currentEraId]);

  const travelToEra = useCallback(
    (targetEraId: EraId, focusObjId?: string) => {
      soundEngine.unlock();
      if (!soundActive) setSoundActive(true);

      if (targetEraId === currentEraId && !focusObjId) {
        engineRef.current?.resetCameraToEra(targetEraId);
        return;
      }

      if (targetEraId !== currentEraId) {
        soundEngine.playTransition();
      }
      setCurrentEraId(targetEraId);
      setSelectedObjectId(focusObjId ?? null);
      if (focusObjId) {
        recordDiscovery(focusObjId);
      }

      if (engineRef.current) {
        engineRef.current.transitionToEra(targetEraId, focusObjId);
      }
    },
    [currentEraId, recordDiscovery, soundActive]
  );

  const handleSelectArtifact = useCallback(
    (obj: HistoricalObject) => {
      soundEngine.unlock();
      if (!soundActive) setSoundActive(true);
      soundEngine.playSelectObject();
      recordDiscovery(obj.id);
      setSelectedObjectId(obj.id);

      if (obj.eraId !== currentEraId) {
        travelToEra(obj.eraId, obj.id);
      } else {
        engineRef.current?.setSelectedObjectId(obj.id);
        engineRef.current?.focusObject(obj.id);
      }
    },
    [currentEraId, recordDiscovery, soundActive, travelToEra]
  );

  const handleActivateMachine = useCallback(() => {
    soundEngine.unlock();
    if (!soundActive) setSoundActive(true);
    soundEngine.playActivate();
    if (currentEraId === 'facility') {
      engineRef.current?.pulseActivationOnly();
      window.setTimeout(() => {
        travelToEra('egypt');
      }, settings.reducedMotion ? 100 : 850);
    } else {
      travelToEra('facility');
    }
  }, [currentEraId, settings.reducedMotion, soundActive, travelToEra]);

  const handlePrevEra = useCallback(() => {
    const idx = ERAS.findIndex((e) => e.id === currentEraId);
    const prevIdx = (idx - 1 + ERAS.length) % ERAS.length;
    travelToEra(ERAS[prevIdx].id);
  }, [currentEraId, travelToEra]);

  const handleNextEra = useCallback(() => {
    const idx = ERAS.findIndex((e) => e.id === currentEraId);
    const nextIdx = (idx + 1) % ERAS.length;
    travelToEra(ERAS[nextIdx].id);
  }, [currentEraId, travelToEra]);

  const handleToggleSound = useCallback(() => {
    if (!soundEngine.isUnlocked()) {
      soundEngine.unlock();
      setSoundActive(true);
      setSettings((s) => ({ ...s, ambientEnabled: true, sfxEnabled: true }));
      return;
    }
    const nextMuted = settings.ambientEnabled || settings.sfxEnabled;
    setSettings((s) => ({
      ...s,
      ambientEnabled: !nextMuted,
      sfxEnabled: !nextMuted
    }));
    setSoundActive(!nextMuted);
  }, [settings.ambientEnabled, settings.sfxEnabled]);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Guided Tour Controls
  const runTourStep = useCallback(
    (tour: GuidedTour, stepIdx: number) => {
      const step = tour.steps[stepIdx];
      if (!step) return;
      setActiveTour(tour);
      setTourStepIndex(stepIdx);
      recordDiscovery(step.objectId);
      travelToEra(step.eraId, step.objectId);
    },
    [recordDiscovery, travelToEra]
  );

  const handleNextTourStep = useCallback(() => {
    if (!activeTour) return;
    if (tourStepIndex + 1 >= activeTour.steps.length) {
      setActiveTour(null);
      setTourStepIndex(0);
    } else {
      runTourStep(activeTour, tourStepIndex + 1);
    }
  }, [activeTour, runTourStep, tourStepIndex]);

  const handlePrevTourStep = useCallback(() => {
    if (!activeTour || tourStepIndex === 0) return;
    runTourStep(activeTour, tourStepIndex - 1);
  }, [activeTour, runTourStep, tourStepIndex]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.tagName === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveModal((m) => (m === 'search' ? 'none' : 'search'));
        return;
      }

      if (inInput) return;

      if (e.key === 'Escape') {
        if (activeModal !== 'none') setActiveModal('none');
        else if (selectedObjectId) {
          setSelectedObjectId(null);
          engineRef.current?.setSelectedObjectId(null);
        } else if (immersiveMode) {
          setImmersiveMode(false);
        }
      } else if (e.key === '/') {
        e.preventDefault();
        setActiveModal('search');
      } else if (e.key.toLowerCase() === 'h' && activeModal === 'none') {
        setImmersiveMode((v) => !v);
      } else if (e.key === 'ArrowRight' && activeModal === 'none' && !isTransitioning) {
        handleNextEra();
      } else if (e.key === 'ArrowLeft' && activeModal === 'none' && !isTransitioning) {
        handlePrevEra();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, handleNextEra, handlePrevEra, immersiveMode, isTransitioning, selectedObjectId]);

  const soundOn = useMemo(
    () => soundActive && (settings.ambientEnabled || settings.sfxEnabled),
    [settings.ambientEnabled, settings.sfxEnabled, soundActive]
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#06080f] text-[#f4f1ea]">
      {/* Dedicated Isolated WebGL Container (never re-created on UI state updates) */}
      <WebGLErrorBoundary
        fallback={
          <AccessibleEncyclopediaFallback
            reason="Rendering error"
            currentEraId={currentEraId}
            onSelectEra={travelToEra}
            onSelectArtifact={handleSelectArtifact}
          />
        }
      >
        {webglError ? (
          <AccessibleEncyclopediaFallback
            reason={webglError}
            currentEraId={currentEraId}
            onSelectEra={travelToEra}
            onSelectArtifact={handleSelectArtifact}
          />
        ) : (
          <div
            ref={canvasMountRef}
            className="fixed inset-0 w-full h-full z-0"
            aria-label="Interactive 3D CHRONOS Viewport"
          />
        )}
      </WebGLErrorBoundary>

      {/* Initial Loading Veil (auto-dismisses cleanly) */}
      {!sceneReady && (
        <div className="fixed inset-0 z-50 bg-[#06080f] flex flex-col items-center justify-center gap-3 px-6 text-center">
          <div className="font-display text-4xl tracking-[0.2em] font-bold text-[#f4f1ea]">
            CHRONOS
          </div>
          <div className="text-xs text-slate-400">
            Calibrating 3D Temporal Observatory and Historical Environments
          </div>
          <div className="w-48 h-1 rounded-full bg-white/10 overflow-hidden mt-1">
            <div className="h-full w-2/3 bg-sky-400 rounded-full" />
          </div>
        </div>
      )}

      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <TopBar
        currentEraId={currentEraId}
        activeModal={activeModal}
        immersiveMode={immersiveMode}
        onOpenModal={(m) => {
          soundEngine.playClick();
          setActiveModal(m);
        }}
        onPrimaryAction={() => {
          soundEngine.playClick();
          if (currentEraId === 'facility') {
            setActiveModal('navigator');
          } else {
            travelToEra('facility');
          }
        }}
        onLogoClick={() => {
          soundEngine.playClick();
          setActiveModal('none');
          travelToEra('facility');
        }}
      />

      {/* Era Context Header & Guided Tour Narration */}
      <EraInfoBar
        era={currentEra}
        immersiveMode={immersiveMode}
        hoveredObjectName={hoveredArtifactName}
        activeTour={activeTour}
        tourStepIndex={tourStepIndex}
        onNextTourStep={handleNextTourStep}
        onPrevTourStep={handlePrevTourStep}
        onExitTour={() => setActiveTour(null)}
      />

      {/* Non-Blocking Interactive Artifact Accession Panel */}
      {!immersiveMode && (
        <ArtifactDrawer
          artifact={selectedArtifact}
          onClose={() => {
            setSelectedObjectId(null);
            engineRef.current?.setSelectedObjectId(null);
          }}
          onNavigateObject={handleSelectArtifact}
        />
      )}

      {/* Unified Collapsible Bottom Control Dock */}
      <BottomDock
        currentEra={currentEra}
        selectedObjectId={selectedObjectId}
        discoveredIds={discoveredIds}
        dockCollapsed={dockCollapsed}
        immersiveMode={immersiveMode}
        isTransitioning={isTransitioning}
        soundEnabled={soundOn}
        isFullscreen={isFullscreen}
        onToggleCollapse={() => {
          if (!dockCollapsed) {
            setImmersiveMode(true);
          } else {
            setDockCollapsed(false);
          }
        }}
        onExitImmersive={() => {
          setImmersiveMode(false);
          setDockCollapsed(false);
        }}
        onPrevEra={handlePrevEra}
        onNextEra={handleNextEra}
        onActivateMachine={handleActivateMachine}
        onSelectObject={handleSelectArtifact}
        onOpenModal={(m) => {
          soundEngine.playClick();
          setActiveModal(m);
        }}
        onToggleSound={handleToggleSound}
        onToggleFullscreen={handleToggleFullscreen}
        onResetCamera={() => {
          soundEngine.playClick();
          engineRef.current?.resetCameraToEra(currentEraId);
        }}
      />

      {/* Modal Views */}
      {activeModal === 'timeline' && (
        <TimelineModal
          currentEraId={currentEraId}
          discoveredIds={discoveredIds}
          onSelectEra={(id) => travelToEra(id)}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'navigator' && (
        <NavigatorModal
          currentEraId={currentEraId}
          discoveredIds={discoveredIds}
          onSelectEra={(id) => travelToEra(id)}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'discoveries' && (
        <DiscoveriesModal
          discoveredIds={discoveredIds}
          onSelectArtifact={handleSelectArtifact}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'compare' && (
        <CompareModal
          initialEraId={currentEraId}
          onTravelToEra={(id) => travelToEra(id)}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'tours' && (
        <ToursModal
          onStartTour={(tour) => runTourStep(tour, 0)}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'quiz' && (
        <QuizModal
          onTravelToEra={(id) => travelToEra(id)}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'search' && (
        <SearchModal
          onSelectEra={(id) => travelToEra(id)}
          onSelectArtifact={handleSelectArtifact}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
          onResetDiscoveries={() => {
            setDiscoveredIds(new Set());
            try {
              localStorage.removeItem(STORAGE_DISCOVERIES_KEY);
            } catch {
              // ignore
            }
          }}
          onClose={() => setActiveModal('none')}
        />
      )}

      {activeModal === 'about' && <AboutModal onClose={() => setActiveModal('none')} />}
    </div>
  );
}
