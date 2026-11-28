import { useState, useEffect, useRef, useCallback } from "react";

const SpeechRecognition =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export const useSpeechRecognition = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const isListeningRef = useRef(false);

  useEffect(() => {
    if (!SpeechRecognition) {
      setError("Web Speech API не поддерживается. Используйте Google Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "ru-RU";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      setIsListening(true);
      isListeningRef.current = true;
      setError(null);
    };
    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }
      if (finalTranscript) {
        setTranscript(finalTranscript);
      } else if (interimTranscript) {
        setTranscript(interimTranscript);
      }
    };
    recognition.onerror = (event: any) => {
      let errorMsg = "Неизвестная ошибка";
      switch (event.error) {
        case "no-speech":
          errorMsg = "Речь не обнаружена. Попробуйте говорить громче.";
          break;
        case "audio-capture":
          errorMsg = "Микрофон не найден. Проверьте подключение.";
          break;
        case "not-allowed":
          errorMsg =
            "Доступ к микрофону запрещён. Разрешите в настройках браузера.";
          break;
        case "network":
          errorMsg = "Ошибка сети. Проверьте интернет-соединение.";
          break;
        default:
          errorMsg = `Ошибка: ${event.error}`;
      }
      setError(errorMsg);
      setIsListening(false);
      isListeningRef.current = false;
    };
    recognition.onend = () => {
      if (isListeningRef.current) {
        try {
          recognition.start();
        } catch {
          setIsListening(false);
          isListeningRef.current = false;
        }
      } else {
        setIsListening(false);
      }
    };
    recognitionRef.current = recognition;
    return () => {
      if (recognitionRef.current) {
        isListeningRef.current = false;
        recognitionRef.current.stop();
      }
    };
  }, []);
  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListeningRef.current) {
      setTranscript("");
      setError(null);
      try {
        recognitionRef.current.start();
      } catch {
        setError("Не удалось запустить распознавание. Перезагрузите страницу.");
      }
    }
  }, []);
  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListeningRef.current) {
      isListeningRef.current = false;
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);
  const resetTranscript = useCallback(() => {
    setTranscript("");
  }, []);
  return {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
};
