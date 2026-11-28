import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "smart-editor-clipboard-history";
const MAX_ITEMS = 20;

export const useClipboardHistory = () => {
  const [history, setHistory] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error("Не удалось загрузить историю буфера:", e);
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      console.error("Не удалось сохранить историю:", e);
    }
  }, [history]);
  const addToHistory = useCallback((text: string) => {
    if (!text.trim()) return;
    setHistory((prev) => {
      const filtered = prev.filter((item) => item !== text);
      const updated = [text, ...filtered];
      return updated.slice(0, MAX_ITEMS);
    });
  }, []);
  const copyToClipboard = useCallback(
    async (text: string) => {
      try {
        await navigator.clipboard.writeText(text);
        addToHistory(text);
        setError(null);
      } catch (e) {
        setError("Не удалось скопировать. Проверьте разрешения браузера.");
      }
    },
    [addToHistory],
  );
  const pasteFromClipboard = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        addToHistory(text);
        return text;
      }
    } catch (e) {
      setError("Не удалось прочитать буфер. Разрешите доступ в настройках.");
    }
    return null;
  }, [addToHistory]);
  const removeFromHistory = useCallback((index: number) => {
    setHistory((prev) => prev.filter((_, i) => i !== index));
  }, []);
  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);
  return {
    history,
    error,
    copyToClipboard,
    pasteFromClipboard,
    removeFromHistory,
    clearHistory,
  };
};
