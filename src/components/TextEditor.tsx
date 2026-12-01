import { useState, useMemo, useEffect, useRef } from "react";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useClipboardHistory } from "../hooks/useClipboardHistory";
import { useTheme } from "../hooks/useTheme";
import { ClipboardPanel } from "./ClipboardPanel";

const DEMO_TEXT =
  "Привет! Это демонстрация голосового ввода. Web Smart Text Editor отлично работает даже без подключения к серверам распознавания речи.";
const WORDS_PER_MINUTE = 200;
const joinWithSpace = (a: string, b: string): string =>
  a.length === 0 || a.endsWith(" ") ? a + b : a + " " + b;
const TextEditor = () => {
  const [text, setText] = useState<string>("");
  const [showClipboard, setShowClipboard] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const simulationIntervalRef = useRef<number | null>(null);
  const { isDark, toggleTheme } = useTheme();
  const {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();
  const {
    history: clipboardHistory,
    error: clipboardError,
    copyToClipboard,
    pasteFromClipboard,
    removeFromHistory,
    clearHistory,
  } = useClipboardHistory();
  const stats = useMemo(() => {
    const characters = text.length;
    const words = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
    const sentences =
      text.trim() === ""
        ? 0
        : text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
    const readingTime = Math.ceil(words / WORDS_PER_MINUTE);
    return { characters, words, sentences, readingTime };
  }, [text]);
  useEffect(() => {
    if (transcript && !isListening) {
      setText((prev) => joinWithSpace(prev, transcript));
      resetTranscript();
    }
  }, [transcript, isListening, resetTranscript]);
  useEffect(() => {
    return () => {
      if (simulationIntervalRef.current !== null) {
        clearInterval(simulationIntervalRef.current);
      }
    };
  }, []);
  const handleVoiceInput = () => {
    if (isListening) stopListening();
    else startListening();
  };
  const handleClear = () => {
    setText("");
    if (simulationIntervalRef.current !== null) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }
  };
  const simulateVoiceInput = () => {
    if (simulationIntervalRef.current !== null) {
      clearInterval(simulationIntervalRef.current);
    }
    const words = DEMO_TEXT.split(" ");
    let currentIndex = 0;
    simulationIntervalRef.current = window.setInterval(() => {
      if (currentIndex < words.length) {
        setText((prev) => joinWithSpace(prev, words[currentIndex]));
        currentIndex++;
      } else if (simulationIntervalRef.current !== null) {
        clearInterval(simulationIntervalRef.current);
        simulationIntervalRef.current = null;
      }
    }, 400);
  };
  const handleCopySelected = async () => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const selectedText = text.substring(
      textarea.selectionStart,
      textarea.selectionEnd,
    );
    if (selectedText) {
      await copyToClipboard(selectedText);
    } else if (text.length > 0) {
      await copyToClipboard(text);
    }
  };
  const handlePasteFromHistory = async () => {
    const pastedText = await pasteFromClipboard();
    if (pastedText) {
      setText((prev) => joinWithSpace(prev, pastedText));
    }
  };
  const handleClipboardSelect = (selectedText: string) => {
    setText((prev) => joinWithSpace(prev, selectedText));
    setShowClipboard(false);
  };
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-100 dark:bg-slate-900 transition-colors">
      <div className="w-full max-w-4xl">
        {/* Верхняя панель */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
          <h1 className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            Smart Text Editor
          </h1>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={toggleTheme}
              title="Переключить тему"
              className="px-4 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 transition"
            >
              {isDark ? "🌞" : "🌛"}
            </button>

            <button
              onClick={handleVoiceInput}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition text-white ${
                isListening
                  ? "bg-red-600 hover:bg-red-500 animate-pulse"
                  : "bg-green-600 hover:bg-green-500"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z"
                  clipRule="evenodd"
                />
              </svg>
              {isListening ? "Слушаю..." : "Голос"}
            </button>
            <button
              onClick={() => setShowClipboard(!showClipboard)}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 transition text-white ${
                showClipboard
                  ? "bg-blue-600 hover:bg-blue-500"
                  : "bg-purple-600 hover:bg-purple-500"
              }`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
              </svg>
              Буфер ({clipboardHistory.length})
            </button>
            <button
              onClick={handleCopySelected}
              className="px-4 py-2 text-sm bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-white rounded-lg transition"
            >
              &#128190; Копировать
            </button>
            {text.length > 0 && (
              <button
                onClick={handleClear}
                className="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 text-white rounded-lg transition"
              >
                &#128499; Очистить
              </button>
            )}
          </div>
        </div>
        {/* Индикатор записи */}
        {isListening && (
          <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 dark:bg-green-900/30 dark:border-green-500/50 dark:text-green-400 rounded-lg text-sm flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
            Микрофон активен. Говорите...
          </div>
        )}
        {/* Ошибка и Демо-режим */}
        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 dark:bg-red-900/30 dark:border-red-500/50 dark:text-red-400 rounded-lg text-sm flex flex-col gap-3">
            <span>&#9888; {error}</span>
            {error.includes("сети") && (
              <button
                onClick={simulateVoiceInput}
                className="self-start px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-medium transition"
              >
                &#128511; Симулировать голос (Demo Mode)
              </button>
            )}
          </div>
        )}
        {/* Текстовое поле */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Начните печатать здесь или нажмите кнопку 'Голос', чтобы диктовать текст."
          className="w-full h-96 p-6 bg-white border border-slate-300 rounded-xl text-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none shadow-lg dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:placeholder-slate-500"
        />
        {/* Панель буфера */}
        {showClipboard && (
          <ClipboardPanel
            history={clipboardHistory}
            error={clipboardError}
            onSelect={handleClipboardSelect}
            onPaste={handlePasteFromHistory}
            onRemove={removeFromHistory}
            onClear={clearHistory}
            onClose={() => setShowClipboard(false)}
          />
        )}
        {/* Статистика */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          <StatCard
            label="Символов"
            value={stats.characters}
            color="text-blue-600 dark:text-blue-400"
          />
          <StatCard
            label="Слов"
            value={stats.words}
            color="text-green-600 dark:text-green-400"
          />
          <StatCard
            label="Предложений"
            value={stats.sentences}
            color="text-purple-600 dark:text-purple-400"
          />
          <StatCard
            label="Мин. чтения"
            value={stats.readingTime}
            color="text-yellow-600 dark:text-yellow-400"
            suffix="мин"
          />
        </div>
      </div>
    </div>
  );
};
const StatCard = ({
  label,
  value,
  color,
  suffix = "",
}: {
  label: string;
  value: number;
  color: string;
  suffix?: string;
}) => (
  <div className="bg-white p-4 rounded-xl border border-slate-300 flex flex-col items-center dark:bg-slate-800 dark:border-slate-700">
    <span className="text-slate-500 dark:text-slate-400 text-sm mb-1">
      {label}
    </span>
    <span className={`text-2xl font-bold ${color}`}>
      {value} {suffix}
    </span>
  </div>
);

export default TextEditor;
