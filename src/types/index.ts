export type QuestPhilosophy =
  | '做好事'
  | '說好話'
  | '存好心'
  | '給人信心'
  | '給人歡喜'
  | '給人希望'
  | '給人方便';

export interface Habit {
  id: string;
  name: string;
  category: 'health' | 'mindfulness' | 'learning' | 'life' | 'kindness';
  philosophy: QuestPhilosophy; // 強制關聯「三好」或「四給」核心維度
  iconName: string;
  targetDaysPerWeek: number;
  streak: number;
  bestStreak: number;
  completedDates: string[]; // ISO 'YYYY-MM-DD'
  createdAt: string;
  reminderNote?: string;
}

export interface DailyQuest {
  id: string;
  title: string;
  philosophy: QuestPhilosophy;
  description: string;
  reflectionQuestion: string; // 回答問題
  guidance: string; // 任務索求與實踐指引
  pointsReward: number;
}

export interface QuestSubmission {
  id: string;
  questId: string;
  date: string; // 'YYYY-MM-DD'
  title: string;
  philosophy: QuestPhilosophy;
  photoUrl?: string; // Base64 or local image
  photoCaption?: string;
  answer: string; // 回答問題
  story: string; // 講述任務索求與過程
  completedAt: string;
  pointsEarned: number;
}

export interface PlantSpecies {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  imagePath: string;
  requiredStreak: number;
  requiredPoints: number;
  isUnlocked: boolean;
  unlockedAt?: string;
}

export interface UserPlantState {
  currentSpeciesId: string;
  growthPoints: number; // Overall experience points
  currentStage: 'seed' | 'sprout' | 'sapling' | 'blooming' | 'tree';
  stageProgress: number; // 0 to 100% within current stage
  wateredToday: boolean;
  sunlightToday: boolean;
  level: number;
}

export interface UserProfile {
  name: string;
  title: string;
  bio: string;
  avatarSeed: string;
  joinedDate: string;
  theme: 'light' | 'dark';
  friendCode: string; // 7-character friend code for watering
}

export interface AltruismDedication {
  id: string;
  speciesId: string;
  speciesName: string;
  treeCustomName: string;
  message: string;
  beneficiaryCause: string;
  date: string;
  pointsContributed: number;
}

export interface FriendshipWaterRecord {
  id: string;
  fromCode: string;
  fromName: string;
  toCode: string;
  blessingDimension: '給人信心' | '給人歡喜' | '給人希望' | '給人方便';
  message: string;
  timestamp: string;
}

export interface WeeklyMindfulnessReport {
  weekTitle: string;
  generatedAt: string;
  bodySpeechMind: {
    body: { name: '身 (做好事)'; count: number; percentage: number };
    speech: { name: '口 (說好話)'; count: number; percentage: number };
    mind: { name: '意 (存好心)'; count: number; percentage: number };
  };
  fourGivings: {
    confidence: number;
    joy: number;
    hope: number;
    convenience: number;
  };
  balanceScore: number;
  psychologicalImpact: string;
  campusAtmosphereImpact: string;
  mentorQuote: string;
}
