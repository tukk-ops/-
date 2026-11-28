import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Habit,
  DailyQuest,
  QuestSubmission,
  PlantSpecies,
  UserPlantState,
  UserProfile,
  AltruismDedication,
  FriendshipWaterRecord,
  WeeklyMindfulnessReport,
  QuestPhilosophy,
} from '../types';
import {
  INITIAL_HABITS,
  QUEST_POOL,
  INITIAL_PLANT_SPECIES,
  INITIAL_QUEST_SUBMISSIONS,
  INITIAL_USER_PROFILE,
  INITIAL_PLANT_STATE,
  INITIAL_ALTRUISM_DEDICATIONS,
  INITIAL_FRIENDSHIP_RECORDS,
  getRelativeDate,
} from '../data/initialData';
import {
  getGeminiApiKey,
  setGeminiApiKey,
  generateWeeklyMindfulnessReportWithAi,
} from '../services/geminiService';

interface AppContextType {
  activeTab: 'habits' | 'quests' | 'analytics' | 'ai' | 'profile';
  setActiveTab: (tab: 'habits' | 'quests' | 'analytics' | 'ai' | 'profile') => void;
  todayDate: string;
  habits: Habit[];
  dailyQuests: DailyQuest[];
  questSubmissions: QuestSubmission[];
  plantSpecies: PlantSpecies[];
  plantState: UserPlantState;
  userProfile: UserProfile;
  altruismDedications: AltruismDedication[];
  friendshipRecords: FriendshipWaterRecord[];
  weeklyReport: WeeklyMindfulnessReport | null;
  apiKey: string;
  isApiKeyModalOpen: boolean;
  setIsApiKeyModalOpen: (open: boolean) => void;
  updateApiKey: (key: string) => void;
  toggleHabit: (id: string) => void;
  createHabit: (habit: Omit<Habit, 'id' | 'streak' | 'bestStreak' | 'completedDates' | 'createdAt'>) => void;
  deleteHabit: (id: string) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  submitQuest: (questId: string, data: { photoUrl?: string; photoCaption?: string; answer: string; story: string }) => void;
  refreshDailyQuests: () => void;
  waterPlant: () => void;
  baskSunlight: () => void;
  selectPlantSpecies: (speciesId: string) => void;
  dedicatePlantToCommunity: (treeCustomName: string, message: string, beneficiaryCause: string) => void;
  waterFriendPlant: (
    friendCode: string,
    blessingDimension: '給人信心' | '給人歡喜' | '給人希望' | '給人方便',
    message: string,
    fromName?: string
  ) => void;
  regenerateFriendCode: () => string;
  generateWeeklyReport: () => Promise<WeeklyMindfulnessReport>;
  updateProfile: (profile: Partial<UserProfile>) => void;
  toggleTheme: () => void;
  resetAllData: () => void;
  growthNotification: string | null;
  clearNotification: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'mindful_flower_app_v4';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const todayDate = getRelativeDate(0);

  const [activeTab, setActiveTab] = useState<'habits' | 'quests' | 'analytics' | 'ai' | 'profile'>('habits');
  const [apiKey, setApiKeyState] = useState<string>(() => getGeminiApiKey());
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState(false);

  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_habits`);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Ensure every habit has a philosophy
        return parsed.map((h: any) => ({
          ...h,
          philosophy: h.philosophy || '做好事',
        }));
      }
      return INITIAL_HABITS;
    } catch {
      return INITIAL_HABITS;
    }
  });

  const [questSubmissions, setQuestSubmissions] = useState<QuestSubmission[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_submissions`);
      if (saved) {
        const parsed: QuestSubmission[] = JSON.parse(saved);
        // 清洗舊快取中的 404 / 廢棄圖片路徑
        return parsed.map((sub) => {
          if (
            sub.photoUrl &&
            (sub.photoUrl.includes('assets/plant_') ||
              sub.photoUrl.includes('/src/assets/') ||
              sub.photoUrl.includes('17940448'))
          ) {
            return {
              ...sub,
              photoUrl: INITIAL_PLANT_SPECIES[0].imagePath,
            };
          }
          return sub;
        });
      }
      return INITIAL_QUEST_SUBMISSIONS;
    } catch {
      return INITIAL_QUEST_SUBMISSIONS;
    }
  });

  const [plantSpecies, setPlantSpecies] = useState<PlantSpecies[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_species`);
      if (saved) {
        const parsed: PlantSpecies[] = JSON.parse(saved);
        // 如果舊快取包含已廢棄的草木 id，或圖片路徑不是目前的 public 路徑，自動同步為最新花朵清單
        if (
          parsed.some(
            (p) =>
              p.id === 'sprout-plant' ||
              p.id === 'cherry-plant' ||
              p.id === 'bodhi-plant' ||
              !p.imagePath ||
              p.imagePath.includes('src/assets') ||
              p.imagePath.includes('assets/plant_')
          )
        ) {
          return INITIAL_PLANT_SPECIES;
        }
        // 同步最新的 imagePath 避免舊 BASE_URL
        return parsed.map((p) => {
          const matched = INITIAL_PLANT_SPECIES.find((init) => init.id === p.id);
          return matched ? { ...p, imagePath: matched.imagePath } : p;
        });
      }
      return INITIAL_PLANT_SPECIES;
    } catch {
      return INITIAL_PLANT_SPECIES;
    }
  });

  const [plantState, setPlantState] = useState<UserPlantState>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_plant_state`);
      if (saved) {
        const parsed = JSON.parse(saved);
        const speciesId =
          parsed.currentSpeciesId === 'sprout-plant' ||
          parsed.currentSpeciesId === 'cherry-plant' ||
          parsed.currentSpeciesId === 'bodhi-plant'
            ? 'lotus-plant'
            : parsed.currentSpeciesId || 'lotus-plant';

        return {
          ...INITIAL_PLANT_STATE,
          ...parsed,
          currentSpeciesId: speciesId,
          currentStage: parsed.currentStage === 'tree' ? 'blooming' : parsed.currentStage || 'sprout',
        };
      }
      return INITIAL_PLANT_STATE;
    } catch {
      return INITIAL_PLANT_STATE;
    }
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_user_profile`);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_USER_PROFILE,
          ...parsed,
          friendCode: parsed.friendCode || 'GP-7K9M2X',
        };
      }
      return INITIAL_USER_PROFILE;
    } catch {
      return INITIAL_USER_PROFILE;
    }
  });

  const [altruismDedications, setAltruismDedications] = useState<AltruismDedication[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_altruism`);
      return saved ? JSON.parse(saved) : INITIAL_ALTRUISM_DEDICATIONS;
    } catch {
      return INITIAL_ALTRUISM_DEDICATIONS;
    }
  });

  const [friendshipRecords, setFriendshipRecords] = useState<FriendshipWaterRecord[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_friendship`);
      return saved ? JSON.parse(saved) : INITIAL_FRIENDSHIP_RECORDS;
    } catch {
      return INITIAL_FRIENDSHIP_RECORDS;
    }
  });

  const [weeklyReport, setWeeklyReport] = useState<WeeklyMindfulnessReport | null>(null);
  const [growthNotification, setGrowthNotification] = useState<string | null>(null);

  // 3 daily quests selector
  const [dailyQuests, setDailyQuests] = useState<DailyQuest[]>(() => {
    try {
      const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_daily_quests_${todayDate}`);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return [QUEST_POOL[0], QUEST_POOL[1], QUEST_POOL[4]];
  });

  const updateApiKey = (newKey: string) => {
    setGeminiApiKey(newKey);
    setApiKeyState(newKey.trim());
    if (newKey.trim()) {
      setGrowthNotification('🔑 Gemini API Key 已暫存於當前 Session，分頁重整或關閉時將自動銷毀！');
    } else {
      setGrowthNotification('🗑️ API Key 已從 Session 中清除。');
    }
  };

  // Apply Theme to <html> class
  useEffect(() => {
    if (userProfile.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [userProfile.theme]);

  // Persist State to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_habits`, JSON.stringify(habits));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_submissions`, JSON.stringify(questSubmissions));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_species`, JSON.stringify(plantSpecies));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_plant_state`, JSON.stringify(plantState));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_user_profile`, JSON.stringify(userProfile));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_altruism`, JSON.stringify(altruismDedications));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_friendship`, JSON.stringify(friendshipRecords));
      localStorage.setItem(`${LOCAL_STORAGE_KEY}_daily_quests_${todayDate}`, JSON.stringify(dailyQuests));
    } catch (err) {
      console.warn('LocalStorage save error:', err);
    }
  }, [habits, questSubmissions, plantSpecies, plantState, userProfile, altruismDedications, friendshipRecords, dailyQuests, todayDate]);

  // Progression logic
  const checkPlantProgression = (newPoints: number, newHabits: Habit[]) => {
    let newStage: UserPlantState['currentStage'] = 'seed';
    let stageProgress = 0;
    let level = 1;

    if (newPoints < 100) {
      newStage = 'seed';
      stageProgress = Math.round((newPoints / 100) * 100);
      level = 1;
    } else if (newPoints < 250) {
      newStage = 'sprout';
      stageProgress = Math.round(((newPoints - 100) / 150) * 100);
      level = 2;
    } else if (newPoints < 450) {
      newStage = 'sapling';
      stageProgress = Math.round(((newPoints - 250) / 200) * 100);
      level = 3;
    } else {
      newStage = 'blooming';
      stageProgress = Math.min(100, Math.round(((newPoints - 450) / 300) * 100));
      level = 4;
    }

    const maxStreak = Math.max(...newHabits.map((h) => h.streak), 0);

    let newlyUnlockedName: string | null = null;
    const updatedSpecies = plantSpecies.map((sp) => {
      if (!sp.isUnlocked && (maxStreak >= sp.requiredStreak || newPoints >= sp.requiredPoints)) {
        newlyUnlockedName = sp.name;
        return { ...sp, isUnlocked: true, unlockedAt: todayDate };
      }
      return sp;
    });

    if (newlyUnlockedName) {
      setGrowthNotification(`🎉 恭喜解鎖全新神聖植物：【${newlyUnlockedName}】！已加入個人花園。`);
    }

    setPlantSpecies(updatedSpecies);
    setPlantState((prev) => ({
      ...prev,
      growthPoints: newPoints,
      currentStage: newStage,
      stageProgress,
      level,
    }));
  };

  // Toggle habit for today
  const toggleHabit = (id: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;

    const isCompletedToday = habit.completedDates.includes(todayDate);
    let updatedDates: string[];
    let newStreak = habit.streak;
    let pointDelta = 0;

    if (isCompletedToday) {
      updatedDates = habit.completedDates.filter((d) => d !== todayDate);
      newStreak = Math.max(0, habit.streak - 1);
      pointDelta = -15;
    } else {
      updatedDates = [...habit.completedDates, todayDate];
      newStreak = habit.streak + 1;
      pointDelta = 15;
      setGrowthNotification(`✨ 完成【${habit.philosophy}】習慣「${habit.name}」！成長點數 +15，連續堅持 ${newStreak} 天！`);
    }

    const updatedBestStreak = Math.max(habit.bestStreak, newStreak);

    const updatedHabits = habits.map((h) =>
      h.id === id
        ? {
            ...h,
            completedDates: updatedDates,
            streak: newStreak,
            bestStreak: updatedBestStreak,
          }
        : h
    );

    setHabits(updatedHabits);
    const updatedPoints = Math.max(0, plantState.growthPoints + pointDelta);
    checkPlantProgression(updatedPoints, updatedHabits);
  };

  // Create habit
  const createHabit = (
    habitData: Omit<Habit, 'id' | 'streak' | 'bestStreak' | 'completedDates' | 'createdAt'>
  ) => {
    const newHabit: Habit = {
      ...habitData,
      id: `habit-${Date.now()}`,
      streak: 0,
      bestStreak: 0,
      completedDates: [],
      createdAt: todayDate,
    };
    const updated = [newHabit, ...habits];
    setHabits(updated);
    setGrowthNotification(`🌱 新習慣「${newHabit.name}」已綁定【${newHabit.philosophy}】，開啟美好善念養成！`);
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter((h) => h.id !== id));
  };

  const updateHabit = (id: string, updates: Partial<Habit>) => {
    setHabits(habits.map((h) => (h.id === id ? { ...h, ...updates } : h)));
  };

  const submitQuest = (
    questId: string,
    data: { photoUrl?: string; photoCaption?: string; answer: string; story: string }
  ) => {
    const quest = QUEST_POOL.find((q) => q.id === questId);
    if (!quest) return;

    const submission: QuestSubmission = {
      id: `sub-${Date.now()}`,
      questId,
      date: todayDate,
      title: quest.title,
      philosophy: quest.philosophy,
      photoUrl: data.photoUrl,
      photoCaption: data.photoCaption,
      answer: data.answer,
      story: data.story,
      completedAt: new Date().toISOString(),
      pointsEarned: quest.pointsReward,
    };

    const updatedSubmissions = [submission, ...questSubmissions];
    setQuestSubmissions(updatedSubmissions);

    const newPoints = plantState.growthPoints + quest.pointsReward;
    setGrowthNotification(
      `🌟 善念實踐完成！已實踐【${quest.philosophy}】，獲得 +${quest.pointsReward} 成長點數，植物獲得豐沛滋養！`
    );
    checkPlantProgression(newPoints, habits);
  };

  const refreshDailyQuests = () => {
    const shuffled = [...QUEST_POOL].sort(() => 0.5 - Math.random());
    setDailyQuests(shuffled.slice(0, 3));
    setGrowthNotification('🍃 今日隨機任務已換新，為您帶來新的一日善行靈感！');
  };

  const waterPlant = () => {
    if (plantState.wateredToday) return;
    const newPoints = plantState.growthPoints + 10;
    setPlantState((prev) => ({ ...prev, wateredToday: true }));
    setGrowthNotification('💧 晨露甘霖！植物吸收了充足水分，成長點數 +10！');
    checkPlantProgression(newPoints, habits);
  };

  const baskSunlight = () => {
    if (plantState.sunlightToday) return;
    const newPoints = plantState.growthPoints + 10;
    setPlantState((prev) => ({ ...prev, sunlightToday: true }));
    setGrowthNotification('☀️ 暖陽沐浴！植物在光合作用中舒展枝葉，成長點數 +10！');
    checkPlantProgression(newPoints, habits);
  };

  const selectPlantSpecies = (speciesId: string) => {
    const sp = plantSpecies.find((s) => s.id === speciesId);
    if (sp && sp.isUnlocked) {
      setPlantState((prev) => ({ ...prev, currentSpeciesId: speciesId }));
      setGrowthNotification(`🌸 已切換目前主育植物為【${sp.name}】`);
    }
  };

  // Requirement 1: Altruism Dedication Loop
  const dedicatePlantToCommunity = (treeCustomName: string, message: string, beneficiaryCause: string) => {
    const activeSp = plantSpecies.find((s) => s.id === plantState.currentSpeciesId) || plantSpecies[0];
    const pointsContributed = Math.min(300, Math.max(150, Math.round(plantState.growthPoints * 0.4)));

    const newDedication: AltruismDedication = {
      id: `altruism-${Date.now()}`,
      speciesId: activeSp.id,
      speciesName: activeSp.name,
      treeCustomName: treeCustomName.trim() || `${activeSp.name}·善念樹`,
      message: message.trim() || '願此樹常青，將微小善念化為無邊清涼庇蔭他人。',
      beneficiaryCause,
      date: todayDate,
      pointsContributed,
    };

    setAltruismDedications([newDedication, ...altruismDedications]);
    setGrowthNotification(
      `🌲 利他迴圈圓滿！您已將成熟的【${activeSp.name}】化為【${newDedication.treeCustomName}】捐獻至「${beneficiaryCause}」，點亮社群公共善念森林！`
    );
  };

  // Requirement 3: Friendship Watering ("四給" 互澆機制)
  const waterFriendPlant = (
    friendCode: string,
    blessingDimension: '給人信心' | '給人歡喜' | '給人希望' | '給人方便',
    message: string,
    fromName?: string
  ) => {
    const code = friendCode.trim().toUpperCase();
    const newRecord: FriendshipWaterRecord = {
      id: `water-${Date.now()}`,
      fromCode: userProfile.friendCode,
      fromName: fromName || userProfile.name,
      toCode: code,
      blessingDimension,
      message: message.trim() || '願此份甘霖滋養您的心靈樹木，常懷喜悅！',
      timestamp: `${todayDate} ${new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })}`,
    };

    setFriendshipRecords([newRecord, ...friendshipRecords]);

    // Reciprocal altruistic reward: giver gets +20 growth points!
    const newPoints = plantState.growthPoints + 20;
    setGrowthNotification(
      `🤝 互澆善念成功！您已向朋友【${code}】送出【${blessingDimension}】善念甘露，利他善行迴向自身，獲得 +20 點成長養分！`
    );
    checkPlantProgression(newPoints, habits);
  };

  const regenerateFriendCode = (): string => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'GP-';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setUserProfile((prev) => ({ ...prev, friendCode: code }));
    setGrowthNotification(`✨ 已生成全新 7 位專屬澆水代碼：【${code}】！`);
    return code;
  };

  // Requirement 1 & 2: Generate Weekly Mindfulness Report
  const generateWeeklyReport = async (): Promise<WeeklyMindfulnessReport> => {
    const rep = await generateWeeklyMindfulnessReportWithAi({
      habits,
      submissions: questSubmissions,
      todayDate,
    });
    setWeeklyReport(rep);
    return rep;
  };

  const updateProfile = (profile: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...profile }));
  };

  const toggleTheme = () => {
    const next = userProfile.theme === 'light' ? 'dark' : 'light';
    setUserProfile((prev) => ({ ...prev, theme: next }));
  };

  const resetAllData = () => {
    setHabits(INITIAL_HABITS);
    setQuestSubmissions(INITIAL_QUEST_SUBMISSIONS);
    setPlantSpecies(INITIAL_PLANT_SPECIES);
    setPlantState(INITIAL_PLANT_STATE);
    setUserProfile(INITIAL_USER_PROFILE);
    setAltruismDedications(INITIAL_ALTRUISM_DEDICATIONS);
    setFriendshipRecords(INITIAL_FRIENDSHIP_RECORDS);
    setWeeklyReport(null);
    setDailyQuests([QUEST_POOL[0], QUEST_POOL[1], QUEST_POOL[4]]);
    setGrowthNotification('🔄 已重置為初始示範資料。');
  };

  const clearNotification = () => setGrowthNotification(null);

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        todayDate,
        habits,
        dailyQuests,
        questSubmissions,
        plantSpecies,
        plantState,
        userProfile,
        altruismDedications,
        friendshipRecords,
        weeklyReport,
        apiKey,
        isApiKeyModalOpen,
        setIsApiKeyModalOpen,
        updateApiKey,
        toggleHabit,
        createHabit,
        deleteHabit,
        updateHabit,
        submitQuest,
        refreshDailyQuests,
        waterPlant,
        baskSunlight,
        selectPlantSpecies,
        dedicatePlantToCommunity,
        waterFriendPlant,
        regenerateFriendCode,
        generateWeeklyReport,
        updateProfile,
        toggleTheme,
        resetAllData,
        growthNotification,
        clearNotification,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
