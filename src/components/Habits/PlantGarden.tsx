import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { imgLotus, imgSunflower, imgLily, imgGoldenLotus } from '../../data/initialData';
import {
  Droplets,
  Sun,
  Lock,
  Unlock,
  Sparkles,
  Trophy,
  Check,
  ChevronRight,
  Info,
  HeartHandshake,
  Trees,
  Send,
  Copy,
  RotateCcw,
  Gift,
  Share2,
} from 'lucide-react';

export const PlantGarden: React.FC = () => {
  const {
    plantState,
    plantSpecies,
    selectPlantSpecies,
    waterPlant,
    baskSunlight,
    habits,
    altruismDedications,
    dedicatePlantToCommunity,
    userProfile,
    friendshipRecords,
    waterFriendPlant,
    regenerateFriendCode,
  } = useApp();

  const [activeTabSub, setActiveTabSub] = useState<'current' | 'achievements' | 'altruism' | 'watering'>('current');
  const [showStageInfo, setShowStageInfo] = useState(false);

  // Altruism dedication modal state
  const [isDedicateModalOpen, setIsDedicateModalOpen] = useState(false);
  const [treeCustomName, setTreeCustomName] = useState('');
  const [dedicationMessage, setDedicationMessage] = useState('');
  const [beneficiaryCause, setBeneficiaryCause] = useState('校園正向心靈角落倡議');

  // Friendship watering form state
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [blessingDimension, setBlessingDimension] = useState<'給人信心' | '給人歡喜' | '給人希望' | '給人方便'>('給人信心');
  const [friendMessage, setFriendMessage] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const activeSpecies = (() => {
    const found = plantSpecies && plantSpecies.find((s) => s.id === plantState?.currentSpeciesId);
    if (found) return found;
    return (plantSpecies && plantSpecies[0]) || {
      id: 'lotus-plant',
      name: '清淨妙音白蓮花',
      subtitle: '初發善心 · 皎潔無染',
      description: '亭亭玉立於清泉之上，象徵初發的三好善念出離紛擾，皎潔無瑕。',
      imagePath: imgLotus,
      requiredStreak: 0,
      requiredPoints: 0,
      isUnlocked: true,
    };
  })();

  const maxStreak = habits ? Math.max(...habits.map((h) => h.streak), 0) : 0;

  // Stage display metadata (捨棄參天大樹，四階圓滿)
  const stagesMap = {
    seed: { name: '種子期', label: '深植善種', icon: '🌱', nextAt: 100 },
    sprout: { name: '發芽期', label: '破土迎光', icon: '🌿', nextAt: 250 },
    sapling: { name: '含苞期', label: '花苞初綻', icon: '🌷', nextAt: 450 },
    blooming: { name: '盛開期', label: '繁茂圓滿', icon: '🌸', nextAt: 450 },
  };

  const currentStageMeta = (plantState?.currentStage && stagesMap[plantState.currentStage]) || stagesMap.blooming;
  const stagesList: Array<keyof typeof stagesMap> = ['seed', 'sprout', 'sapling', 'blooming'];
  const currentStageIndex = Math.max(0, stagesList.indexOf((plantState?.currentStage as any) || 'blooming'));

  // Is plant mature enough for altruism loop?
  const isMature = plantState.currentStage === 'blooming' || plantState.growthPoints >= 450;

  const handleCopyFriendCode = () => {
    navigator.clipboard.writeText(userProfile.friendCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDedicateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dedicatePlantToCommunity(treeCustomName, dedicationMessage, beneficiaryCause);
    setIsDedicateModalOpen(false);
    setTreeCustomName('');
    setDedicationMessage('');
  };

  const handleFriendWaterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendCodeInput.trim()) return;
    waterFriendPlant(friendCodeInput.trim(), blessingDimension, friendMessage);
    setFriendCodeInput('');
    setFriendMessage('');
  };

  return (
    <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 md:p-6 shadow-sm transition-colors w-full min-w-0 overflow-hidden">
      {/* Header with Segmented Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-stone-100 dark:border-stone-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
              心靈虛擬植物園
            </h2>
            <span className="text-xs text-stone-400 dark:text-stone-500">·</span>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              Lv.{plantState.level} · {currentStageMeta.name}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
            日日落實三好四給，蓄積善念養分，成熟時可轉化為利他公德森林
          </p>
        </div>

        {/* 4 Segmented Tabs */}
        <div className="flex items-center p-1 bg-stone-100 dark:bg-stone-800/80 rounded-xl self-start sm:self-auto flex-wrap gap-1">
          <button
            onClick={() => setActiveTabSub('current')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTabSub === 'current'
                ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            主育植物
          </button>
          <button
            onClick={() => setActiveTabSub('achievements')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTabSub === 'achievements'
                ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-500" />
            <span>解鎖成就</span>
          </button>
          <button
            onClick={() => setActiveTabSub('altruism')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTabSub === 'altruism'
                ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            <Trees className="w-3.5 h-3.5 text-emerald-500" />
            <span>利他善行林</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              {altruismDedications.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTabSub('watering')}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              activeTabSub === 'watering'
                ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-xs font-semibold'
                : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
            }`}
          >
            <Droplets className="w-3.5 h-3.5 text-sky-500" />
            <span>四給互澆</span>
          </button>
        </div>
      </div>

      {activeTabSub === 'current' && (
        /* Main Plant Showcase */
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center w-full min-w-0">
          {/* Left Plant Card Artwork */}
          <div className="lg:col-span-5 flex flex-col items-center w-full min-w-0">
            <div className="relative w-full max-w-[290px] aspect-square rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 bg-stone-100 dark:bg-stone-950 shadow-sm group">
              <img
                src={activeSpecies.imagePath}
                alt={activeSpecies.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = imgLotus;
                }}
              />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white tracking-wide">
                      {activeSpecies.name}
                    </h3>
                    <p className="text-[11px] text-stone-200 line-clamp-1">
                      {activeSpecies.subtitle}
                    </p>
                  </div>
                  <span className="text-lg" aria-hidden="true">
                    {currentStageMeta.icon}
                  </span>
                </div>
              </div>
            </div>

            {/* Stage Tag */}
            <div className="mt-3 flex items-center gap-2 text-xs text-stone-600 dark:text-stone-400">
              <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                【{currentStageMeta.name}】
              </span>
              <span>·</span>
              <span>{currentStageMeta.label}</span>
              <button
                onClick={() => setShowStageInfo(!showStageInfo)}
                className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 p-0.5"
                title="查看成長階段規則"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Plant Growth Dashboard */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4 w-full min-w-0">
            {/* Stage Stepper */}
            <div className="w-full min-w-0">
              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mb-2">
                <span className="font-medium text-stone-700 dark:text-stone-300">
                  三好四給 · 善念昇華階梯
                </span>
                <span className="tabular-nums">
                  當前經驗：<strong className="text-emerald-600 dark:text-emerald-400">{plantState.growthPoints}</strong> 點
                </span>
              </div>

              {/* Step dots */}
              <div className="grid grid-cols-4 gap-1.5 sm:gap-2 w-full min-w-0">
                {stagesList.map((stKey, idx) => {
                  const isDone = idx < currentStageIndex;
                  const isCurrent = idx === currentStageIndex;
                  const item = stagesMap[stKey];
                  return (
                    <div
                      key={stKey}
                      className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all min-w-0 ${
                        isCurrent
                          ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 shadow-xs'
                          : isDone
                          ? 'border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-800/40 text-stone-600 dark:text-stone-400'
                          : 'border-stone-200 dark:border-stone-800 opacity-50 bg-stone-50 dark:bg-stone-900 text-stone-400'
                      }`}
                    >
                      <span className="text-base sm:text-lg mb-1">{item.icon}</span>
                      <span className="text-[11px] font-medium leading-none truncate w-full">
                        {item.name}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Progress bar */}
              <div className="mt-3 w-full min-w-0">
                <div className="flex justify-between text-xs text-stone-600 dark:text-stone-400 mb-1.5">
                  <span>距下一階演化</span>
                  <span className="font-semibold tabular-nums">{plantState.stageProgress}%</span>
                </div>
                <div className="w-full h-2.5 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700 rounded-full"
                    style={{ width: `${plantState.stageProgress}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Daily Nourishment Controls */}
            <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 w-full min-w-0">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-semibold text-stone-800 dark:text-stone-200">
                    每日甘霖與日光滋養（各 +10 點）
                  </span>
                </div>
                <span className="text-[11px] text-stone-400">日常心靈儀式</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full min-w-0">
                <button
                  onClick={waterPlant}
                  disabled={plantState.wateredToday}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium border transition-all truncate min-w-0 ${
                    plantState.wateredToday
                      ? 'border-sky-200 dark:border-sky-900/50 bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400 cursor-default'
                      : 'border-sky-300 dark:border-sky-800 bg-white dark:bg-stone-700 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 shadow-xs active:scale-[0.98]'
                  }`}
                >
                  <Droplets className="w-4 h-4 text-sky-500 shrink-0" />
                  <span className="truncate">{plantState.wateredToday ? '今日已甘霖澆灌 ✓' : '澆灌甘露 (+10點)'}</span>
                </button>

                <button
                  onClick={baskSunlight}
                  disabled={plantState.sunlightToday}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-medium border transition-all truncate min-w-0 ${
                    plantState.sunlightToday
                      ? 'border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 cursor-default'
                      : 'border-amber-300 dark:border-amber-800 bg-white dark:bg-stone-700 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/50 shadow-xs active:scale-[0.98]'
                  }`}
                >
                  <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="truncate">{plantState.sunlightToday ? '今日已沐浴陽光 ✓' : '沐浴暖陽 (+10點)'}</span>
                </button>
              </div>
            </div>

            {/* Altruism Loop Callout / Dedication Button */}
            {isMature ? (
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-amber-500/10 border border-emerald-300 dark:border-emerald-800/80 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                    <Trees className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>【利他迴圈已解鎖】成熟樹木可化為社會公益林！</span>
                  </div>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-0.5">
                    將個人成長昇華為利他奉獻，捐獻至公共善念林，庇蔭他人與社群
                  </p>
                </div>
                <button
                  onClick={() => setIsDedicateModalOpen(true)}
                  className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs shrink-0 transition-transform active:scale-95"
                >
                  奉獻至善念林
                </button>
              </div>
            ) : (
              <p className="text-xs text-stone-500 dark:text-stone-400 italic">
                「{activeSpecies.description}」
              </p>
            )}
          </div>
        </div>
      )}

      {activeTabSub === 'achievements' && (
        /* Achievement Showcase Gallery */
        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-stone-500 dark:text-stone-400">
              透過連續打卡與踐行善行成就，解鎖不同神聖意象的植物品種
            </p>
            <span className="text-xs font-medium text-stone-700 dark:text-stone-300">
              當前最高連續打卡：<strong className="text-emerald-600">{maxStreak}</strong> 天
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {plantSpecies.map((sp) => {
              const isCurrent = sp.id === plantState.currentSpeciesId;

              return (
                <div
                  key={sp.id}
                  className={`relative flex flex-col rounded-xl border p-4 transition-all ${
                    isCurrent
                      ? 'border-emerald-500 dark:border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/20 ring-1 ring-emerald-500'
                      : sp.isUnlocked
                      ? 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-800/60'
                      : 'border-stone-200 dark:border-stone-850 bg-stone-50 dark:bg-stone-900/60 opacity-80'
                  }`}
                >
                  <div className="relative aspect-square w-full rounded-lg overflow-hidden bg-stone-100 dark:bg-stone-950 mb-3 border border-stone-200 dark:border-stone-800">
                    <img
                      src={sp.imagePath}
                      alt={sp.name}
                      className={`w-full h-full object-cover transition-all ${
                        sp.isUnlocked ? '' : 'grayscale contrast-125 opacity-40'
                      }`}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = imgLotus;
                      }}
                    />
                    {!sp.isUnlocked && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-3 bg-stone-950/40 text-white text-center">
                        <Lock className="w-5 h-5 text-stone-200 mb-1" />
                        <span className="text-[11px] font-medium text-stone-100">
                          需打卡 {sp.requiredStreak} 天 或 {sp.requiredPoints} 點
                        </span>
                      </div>
                    )}
                    {isCurrent && (
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-semibold flex items-center gap-1 shadow-xs">
                        <Check className="w-3 h-3" />
                        <span>主育中</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center justify-between">
                        <span>{sp.name}</span>
                        {sp.isUnlocked && (
                          <Unlock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        )}
                      </h4>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5 line-clamp-1">
                        {sp.subtitle}
                      </p>
                      <p className="text-[11px] text-stone-600 dark:text-stone-400 mt-2 line-clamp-2 leading-relaxed">
                        {sp.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-stone-100 dark:border-stone-800/80">
                      {isCurrent ? (
                        <div className="text-center py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          目前正在滋養此樹
                        </div>
                      ) : sp.isUnlocked ? (
                        <button
                          onClick={() => selectPlantSpecies(sp.id)}
                          className="w-full py-1.5 px-3 rounded-lg text-xs font-medium bg-stone-100 dark:bg-stone-700 hover:bg-stone-200 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200 transition-colors flex items-center justify-center gap-1"
                        >
                          <span>設為主育植物</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="text-center py-1 text-[11px] text-stone-400 dark:text-stone-500">
                          達標自動解鎖
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTabSub === 'altruism' && (
        /* Requirement 1: Altruism Loop Showcase */
        <div className="mt-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800">
            <div>
              <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
                <Trees className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>社群公共善念森林 · 利他迴圈公德碑</span>
              </h3>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
                每當使用者的植物成熟，將個人修為轉化為具體的社會公益祝福，讓「換皮習慣」升華為利他正向影響力。
              </p>
            </div>
            {isMature && (
              <button
                onClick={() => setIsDedicateModalOpen(true)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs shrink-0"
              >
                + 奉獻當前成熟植物
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {altruismDedications.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/70 dark:bg-stone-800/40 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {item.treeCustomName}
                    </span>
                    <span className="text-[10px] text-stone-400">{item.date}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-stone-500 dark:text-stone-400">
                    <HeartHandshake className="w-3.5 h-3.5 text-rose-500" />
                    <span>回饋計畫：{item.beneficiaryCause}</span>
                  </div>
                  <p className="mt-2.5 text-xs text-stone-700 dark:text-stone-300 italic leading-relaxed bg-white dark:bg-stone-900/60 p-2.5 rounded-lg border border-stone-200/60 dark:border-stone-800">
                    「{item.message}」
                  </p>
                </div>

                <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-[11px]">
                  <span className="text-stone-500 dark:text-stone-400">
                    品種：{item.speciesName}
                  </span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    +{item.pointsContributed} 點社會善念波及
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTabSub === 'watering' && (
        /* Requirement 3: Friendship Watering */
        <div className="mt-5 space-y-6">
          {/* User's own 7-digit code card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-sky-50 via-teal-50 to-emerald-50 dark:from-sky-950/40 dark:via-teal-950/40 dark:to-emerald-950/40 border border-sky-200 dark:border-sky-900/60">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-sky-800 dark:text-sky-300">
                  我的專屬 7 位數澆水代碼
                </span>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="text-2xl font-mono font-bold tracking-wider text-sky-900 dark:text-sky-100">
                    {userProfile.friendCode}
                  </span>
                  <button
                    onClick={handleCopyFriendCode}
                    className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-700 text-white transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedCode ? '已複製！' : '複製代碼'}</span>
                  </button>
                  <button
                    onClick={() => regenerateFriendCode()}
                    className="text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 p-1"
                    title="重新生成隨機代碼"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-stone-600 dark:text-stone-400 mt-1">
                  將代碼分享給好友或同學，讓彼此能在日常中「互澆善念」，給人信心、歡喜、希望與方便！
                </p>
              </div>
            </div>
          </div>

          {/* Form to water someone else's plant */}
          <div className="p-5 rounded-2xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-xs">
            <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2 mb-3">
              <Droplets className="w-4 h-4 text-sky-500" />
              <span>為朋友澆灌善念（四給實踐）</span>
            </h3>

            <form onSubmit={handleFriendWaterSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                    朋友的 7 位數澆水代碼 *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="例如：GP-4B8Y2Q"
                    value={friendCodeInput}
                    onChange={(e) => setFriendCodeInput(e.target.value.toUpperCase())}
                    className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-sky-500 uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                    選擇「四給」祝福維度 *
                  </label>
                  <select
                    value={blessingDimension}
                    onChange={(e) =>
                      setBlessingDimension(e.target.value as any)
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="給人信心">🌟 給人信心（肯定努力與勇氣）</option>
                    <option value="給人歡喜">🌸 給人歡喜（傳遞微笑與舒暢）</option>
                    <option value="給人希望">☀️ 給人希望（照亮前路與突破）</option>
                    <option value="給人方便">🤝 給人方便（體貼支持與後盾）</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  暖心祝福留言 (選填)
                </label>
                <input
                  type="text"
                  placeholder="例如：看見你連續打卡真令人敬佩，為你的櫻花樹送上清澈甘霖！"
                  value={friendMessage}
                  onChange={(e) => setFriendMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-emerald-600 dark:text-emerald-400">
                  ✨ 利他雙向迴圈：每次為他人送上甘露，自身可獲得 +20 點成長養分！
                </span>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>送出善念甘霖</span>
                </button>
              </div>
            </form>
          </div>

          {/* Received / Given records list */}
          <div>
            <h4 className="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
              近期互澆善念與四給留言牆
            </h4>
            <div className="space-y-2.5">
              {friendshipRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/60 dark:bg-stone-800/40 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-stone-900 dark:text-stone-100">
                        {rec.fromName}
                      </span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300">
                        {rec.fromCode}
                      </span>
                      <span className="text-xs text-stone-400">→</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-md bg-stone-200 dark:bg-stone-700 text-stone-600 dark:text-stone-300">
                        {rec.toCode}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                        {rec.blessingDimension}
                      </span>
                    </div>
                    <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                      {rec.message}
                    </p>
                  </div>
                  <span className="text-[10px] text-stone-400 shrink-0">{rec.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Dedication Modal */}
      {isDedicateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/40 backdrop-blur-xs">
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 max-w-md w-full shadow-xl">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-1">
              🌱 昇華個人善念 · 奉獻社群善行林
            </h3>
            <p className="text-xs text-stone-500 dark:text-stone-400 mb-4">
              將您悉心滋養的【{activeSpecies.name}】化為長青綠蔭，為社會與校園留下善意。
            </p>

            <form onSubmit={handleDedicateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  為這棵善念樹命名
                </label>
                <input
                  type="text"
                  required
                  placeholder="例如：向陽溫暖樹、自律希望菩提"
                  value={treeCustomName}
                  onChange={(e) => setTreeCustomName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  奉獻公益倡議專案
                </label>
                <select
                  value={beneficiaryCause}
                  onChange={(e) => setBeneficiaryCause(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="校園正向心靈角落倡議">校園正向心靈角落倡議（青年減壓伴讀）</option>
                  <option value="偏鄉綠化與心靈伴讀計畫">偏鄉綠化與心靈伴讀計畫（種下希望微光）</option>
                  <option value="社區長者暖心常青步道">社區長者暖心常青步道（給人方便與溫暖）</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 dark:text-stone-300 mb-1">
                  利他寄語與祈願小語
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="寫下您想送給這座世界的善意祝福..."
                  value={dedicationMessage}
                  onChange={(e) => setDedicationMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsDedicateModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
                >
                  確認奉獻善念林
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stage Info Modal */}
      {showStageInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/40 backdrop-blur-xs">
          <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 max-w-md w-full shadow-xl">
            <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-3">
              🌱 虛擬植物與利他迴圈體系說明
            </h3>
            <div className="space-y-2.5 text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
              <p>• <strong>三好四給打卡：</strong>每項打卡獲得 +15 點成長點數。</p>
              <p>• <strong>隨機任務圖文實踐：</strong>每次獲取 +50 點成長點數。</p>
              <p>• <strong>四給互澆善念：</strong>輸入朋友代碼互澆，雙方植物獲得滋養，自身獲得 +20 點！</p>
              <p>• <strong>利他迴圈：</strong>當花朵四階修持盛開圓滿時，可將能量奉獻至公共善念林，轉化為實質的社會公益印記！</p>
            </div>
            <button
              onClick={() => setShowStageInfo(false)}
              className="mt-5 w-full py-2 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 text-xs font-medium rounded-lg hover:opacity-90 transition-opacity"
            >
              我知道了
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
