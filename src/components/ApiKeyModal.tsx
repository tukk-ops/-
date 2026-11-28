import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Key, ShieldCheck, X, Check, Trash2, ExternalLink, AlertTriangle } from 'lucide-react';

export const ApiKeyModal: React.FC = () => {
  const { apiKey, updateApiKey, isApiKeyModalOpen, setIsApiKeyModalOpen } = useApp();
  const [inputKey, setInputKey] = useState(apiKey);
  const [showSavedFeedback, setShowSavedFeedback] = useState(false);

  if (!isApiKeyModalOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateApiKey(inputKey.trim());
    setShowSavedFeedback(true);
    setTimeout(() => {
      setShowSavedFeedback(false);
      setIsApiKeyModalOpen(false);
    }, 1000);
  };

  const handleClear = () => {
    setInputKey('');
    updateApiKey('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white dark:bg-stone-900 rounded-2xl border border-stone-200 dark:border-stone-800 p-6 max-w-lg w-full shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-stone-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Key className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100">
                設定 Google Gemini API Key
              </h3>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                啟用即時心靈導師深度對話與每週心理素質週報
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsApiKeyModalOpen(false)}
            className="text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1"
            aria-label="關閉"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Security Warning Notice Required */}
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div>
            <strong className="font-semibold block mb-0.5">安全隱私保證（Session Storage 暫存）：</strong>
            「本工具絕不儲存您的 API Key。金鑰僅暫存於當前瀏覽器記憶體中，只要您重新整理或關閉此網頁分頁，金鑰將立即被徹底銷毀，無任何資料殘留。」
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300 mb-1.5">
              Gemini API 金鑰
            </label>
            <input
              type="password"
              placeholder="貼上 AIzaSy..."
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              className="w-full px-3.5 py-2.5 text-xs font-mono rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline"
            >
              <span>免費獲取 Gemini API Key</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            {inputKey && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>清除金鑰</span>
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-stone-100 dark:border-stone-800">
            <button
              type="button"
              onClick={() => setIsApiKeyModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 rounded-lg"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5"
            >
              {showSavedFeedback ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>已暫存完成！</span>
                </>
              ) : (
                <span>確認暫存金鑰</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
