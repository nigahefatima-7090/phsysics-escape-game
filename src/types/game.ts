export type ScreenState = 'welcome' | 'map' | 'game' | 'journal';

export type LevelId = 1 | 2 | 3 | 4 | 5;

export type SurfaceMaterial = 'ice' | 'wood' | 'grass' | 'sand';

export interface LevelIntroInfo {
  conceptTitle: string;
  shortPrompt: string;
  formulaHint?: string;
}

export interface LevelLearningSummary {
  concept: string;
  simpleExplanation: string;
  whatHappened: string;
  realWorldExample: string;
  interestingFact: string;
}

export interface LevelDefinition {
  id: LevelId;
  name: string;
  subtitle: string;
  conceptTag: string;
  mission: string;
  biomeColor: string;
  accentColor: string;
  intro: LevelIntroInfo;
  hints: [string, string, string];
  learning: LevelLearningSummary;
  journalConceptId: string;
  mapPosition: { xPercent: number; yPercent: number };
}

export interface JournalConcept {
  id: string;
  name: string;
  definition: string;
  everydayExample: string;
  illustrationType: 'gravity' | 'incline' | 'friction' | 'lever' | 'bridge';
  levelIds: LevelId[];
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  sfxVolume: number;
  musicVolume: number;
}

export interface ProgressData {
  unlockedLevel: LevelId;
  completedLevels: LevelId[];
  starsByLevel: Record<number, number>;
  bestScores: Record<number, number>;
  totalScore: number;
  learnedConceptIds: string[];
  settings: GameSettings;
}

export type SimPhase = 'editing' | 'running' | 'won' | 'failed';

export interface SelectedObjectInfo {
  id: string;
  label: string;
  canRotate: boolean;
  canRemove: boolean;
  angleDeg?: number;
  extraText?: string;
}

export interface LevelCompletionResult {
  levelId: LevelId;
  starsEarned: number;
  scoreEarned: number;
  attemptsUsed: number;
}

export interface GameHudBridge {
  phase: SimPhase;
  attempts: number;
  undoCount: number;
  starsCollectedInWorld: number;
  feedbackMessage: string;
  selectedObject: SelectedObjectInfo | null;
  liveReadout: string;
  // Level-specific interactive controls exposed cleanly in React toolbar
  dropHeightLevel?: 'low' | 'medium' | 'high';
  activeSurfaceChoice?: SurfaceMaterial;
  availableItemsCount?: number;
}
