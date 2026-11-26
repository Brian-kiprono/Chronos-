export type EraId =
  | 'facility'
  | 'prehistoric'
  | 'egypt'
  | 'greece'
  | 'rome'
  | 'medieval'
  | 'renaissance'
  | 'industrial'
  | 'worldwar'
  | 'modern'
  | 'future';

export type EpistemicStatus = 'documented' | 'interpreted' | 'speculative';

export type AmbientSoundProfile =
  | 'facility'
  | 'prehistoric'
  | 'egypt'
  | 'greece'
  | 'rome'
  | 'medieval'
  | 'renaissance'
  | 'industrial'
  | 'worldwar'
  | 'modern'
  | 'future';

export type ParticleBehavior =
  | 'energy'
  | 'spores'
  | 'sand'
  | 'pollen'
  | 'dust'
  | 'mist'
  | 'embers'
  | 'steam'
  | 'ash'
  | 'data'
  | 'orbital';

export interface EraAtmosphere {
  skyTop: string;
  skyHorizon: string;
  skyBottom: string;
  fogColor: string;
  fogDensity: number;
  keyLightColor: string;
  keyLightIntensity: number;
  keyLightPosition: [number, number, number];
  hemiSkyColor: string;
  hemiGroundColor: string;
  hemiIntensity: number;
  rimLightColor: string;
  rimLightIntensity: number;
  accentHex: string;
  particleColor: string;
  particleBehavior: ParticleBehavior;
  ambientSound: AmbientSoundProfile;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
}

export interface HistoricalObject {
  id: string;
  eraId: EraId;
  name: string;
  category: string;
  dateLabel: string;
  epistemicStatus: EpistemicStatus;
  summary: string;
  significance: string;
  details: string[];
  scholarlyNote?: string;
  sourceReference: string;
  relatedIds: string[];
  worldPosition: [number, number, number];
  focusOffset: [number, number, number];
  scale?: number;
}

export interface KeyDevelopment {
  title: string;
  dateLabel: string;
  description: string;
}

export interface EraComparisonProfile {
  architecture: string;
  technology: string;
  government: string;
  dailyLife: string;
  engineering: string;
  culture: string;
}

export interface EraDefinition {
  id: EraId;
  order: number;
  name: string;
  shortName: string;
  epoch: 'Hub' | 'Deep Time' | 'Antiquity' | 'Post-Classical' | 'Modernity' | 'Speculative';
  startYear: number; // Negative for BCE, positive for CE
  endYear: number;
  dateLabel: string;
  location: string;
  epistemicStatus: EpistemicStatus;
  tagline: string;
  overview: string;
  historicalContext: string;
  keyDevelopments: KeyDevelopment[];
  sources: string[];
  atmosphere: EraAtmosphere;
  comparison: EraComparisonProfile;
  objects: HistoricalObject[];
}

export interface GuidedTourStep {
  eraId: EraId;
  objectId: string;
  narration: string;
}

export interface GuidedTour {
  id: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  steps: GuidedTourStep[];
}

export interface QuizQuestion {
  id: string;
  eraId: EraId;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceNote: string;
}

export type ActiveModal =
  | 'none'
  | 'timeline'
  | 'navigator'
  | 'discoveries'
  | 'compare'
  | 'tours'
  | 'quiz'
  | 'search'
  | 'about'
  | 'settings';

export type GraphicsQuality = 'auto' | 'high' | 'balanced';

export interface ChronosSettings {
  masterVolume: number;
  ambientEnabled: boolean;
  sfxEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  reducedMotion: boolean;
  immersiveAutoHide: boolean;
}
