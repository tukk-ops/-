import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  requestMindfulCounseling,
  AiEmotionAnalysis,
  hasGeminiApiKey,
} from '../../services/geminiService';
import {
  Sparkles,
  Send,
  MessageSquare,
  Key,
  ShieldCheck,
  Heart,
  Smile,
  Compass,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Lightbulb,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

export const AiAdvicePlaceholder: React.FC = () => {
  const { habits, questSubmissions, todayDate, apiKey, setIsApiKeyModalOpen } = useApp();

  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AiEmotionAnalysis | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick prompt presets for reviewer convenience
  const quickPrompts = [
    '最近課業和考試壓力好大，感覺書讀不完、心裡很焦慮挫折...',
    '今天在校園主動向保全人員道謝微笑了，看見對方也很開心！',
    '跟室友因為生活習慣有點小摩擦，覺得心情卡卡的有點煩躁。',
    '已經連續打卡堅持一週了，但有時候還是會懷疑自己到底有沒有變好？',
  ];

  const completedToday = habits.filter((h) => h.completedDates.includes(todayDate));

  const handleConsultSubmit = async (e?: React.FormEvent, directText?: string) => {
    if (e) e.preventDefault();
    const query = (directText !== undefined ? directText : userInput).trim();
    if (!query) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const res = await requestMindfulCounseling({
        userInput: query,
        habits,
        recentSubmissions: questSubmissions,
        todayDate,
      });
      setAnalysisResult(res);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || '諮詢生成發生異常，請確認網路或 API Key');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectQuickPrompt = (promptText: string) => {
    setUserInput(promptText);
    handleConsultSubmit(undefined, promptText);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 md:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
                三好四給 · 即時 AI 心靈陪伴導師
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1">
              結合您今日完成的習慣與善念足跡，透過情境化 Prompt 深度同理情緒，轉化為「四給」正向希望
            </p>
          </div>

          {/* API Key Status Pill / Switcher */}
          <button
            onClick={() => setIsApiKeyModalOpen(true)}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all self-start sm:self-auto ${
              apiKey
                ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 shadow-xs'
                : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 hover:border-amber-400 shadow-xs'
            }`}
          >
            <Key className="w-4 h-4" />
            <span>{apiKey ? 'Gemini 官方模型已串接' : '點擊設定 Gemini API Key'}</span>
            <span
              className={`w-2 h-2 rounded-full ${
                apiKey ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
              }`}
            />
          </button>
        </div>

        {/* Security Warning Callout */}
        <div className="mt-4 p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>隱私與安全機制：</strong>
            本工具絕不將 API Key 寫入任何伺服器或持久硬碟，金鑰僅暫存於當前瀏覽器 Session
            記憶體中，只要您重新整理或關閉此網頁分頁，金鑰將立即被徹底銷毀，無任何資料殘留。
            {!apiKey && '（未輸入 Key 時，將自動啟動內建心靈規則引擎陪伴體驗）'}
          </div>
        </div>
      </div>

      {/* Main Counseling Input Card */}
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 md:p-6 shadow-sm space-y-4">
        {/* Context Strip: Today's habits */}
        <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-100 dark:border-stone-800 flex items-center justify-between gap-3 text-xs flex-wrap">
          <div className="flex items-center gap-1.5 text-stone-600 dark:text-stone-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              已注入 AI 上下文之今日實踐：
              <strong>
                {completedToday.length > 0
                  ? completedToday.map((h) => `「${h.name}」(${h.philosophy})`).join('、')
                  : '今日尚未打卡，AI 將給予啟發善念的第一步引導'}
              </strong>
            </span>
          </div>
          <span className="text-[11px] text-stone-400">即時情境感知</span>
        </div>

        {/* Form */}
        <form onSubmit={handleConsultSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-stone-800 dark:text-stone-200 mb-1.5">
              心靈傾訴與心境對話框
            </label>
            <textarea
              rows={3}
              required
              placeholder="分享今天讓您感到疲累、焦慮、困惑，或是欣喜的事物... AI 心靈導師將傾聽並以三好四給為您梳理..."
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Quick Prompts */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] text-stone-400 flex items-center gap-1">
                <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
                <span>評審快速測試情境：</span>
              </span>
              {quickPrompts.slice(0, 2).map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectQuickPrompt(p)}
                  className="text-[11px] px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 transition-colors line-clamp-1 max-w-[200px]"
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isLoading || !userInput.trim()}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 shrink-0 active:scale-98"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>心靈導師感知沉澱中...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>傾訴並獲取善念引導</span>
                </>
              )}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300">
            ⚠️ {errorMsg}
          </div>
        )}
      </div>

      {/* Analysis & Counseling Result Card */}
      {analysisResult && (
        <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-5 md:p-6 shadow-sm space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <Smile className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                AI 心靈導師 · 善念剖析與正向引導
              </h3>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                三好：{analysisResult.threeGoodAspect}
              </span>
              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                四給：{analysisResult.fourGivingGuidance}
              </span>
            </div>
          </div>

          {/* Emotion Badge */}
          <div className="p-3.5 rounded-xl bg-stone-50 dark:bg-stone-800/40 border border-stone-200 dark:border-stone-800">
            <span className="text-[11px] font-semibold text-stone-500 dark:text-stone-400 block mb-1">
              🔍 心理狀態辨識與同理：
            </span>
            <p className="text-xs font-semibold text-stone-800 dark:text-stone-200">
              {analysisResult.detectedEmotion}
            </p>
          </div>

          {/* Deep Encouragement */}
          <div className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/40">
            <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 mb-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-500" />
              <span>心靈導師暖語疏導：</span>
            </span>
            <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
              {analysisResult.encouragement}
            </p>
          </div>

          {/* Actionable Small Step */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 flex items-start gap-2.5">
            <Compass className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] font-bold text-amber-800 dark:text-amber-300 block mb-0.5">
                當下善念微行動建議：
              </span>
              <p className="text-xs text-stone-700 dark:text-stone-300 leading-relaxed">
                {analysisResult.actionableStep}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
