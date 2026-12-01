interface ClipboardPanelProps {
  history: string[];
  error: string | null;
  onSelect: (text: string) => void;
  onPaste: () => void;
  onRemove: (index: number) => void;
  onClear: () => void;
  onClose: () => void;
}
export const ClipboardPanel = ({
  history,
  error,
  onSelect,
  onPaste,
  onRemove,
  onClear,
  onClose,
}: ClipboardPanelProps) => {
  return (
    <div className="mt-6 p-4 bg-white border border-slate-300 rounded-xl dark:bg-slate-800 dark:border-slate-700">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
        <h2 className="text-xl font-bold text-blue-600 dark:text-blue-400">
          &#128203; Буфер обмена
        </h2>
        <div className="flex gap-2">
          <button
            onClick={onPaste}
            className="px-3 py-1 text-sm bg-green-600 hover:bg-green-500 text-white rounded-lg transition"
          >
            Вставить из буфера &#128221;
          </button>
          {history.length > 0 && (
            <button
              onClick={onClear}
              className="px-3 py-1 text-sm bg-red-600 hover:bg-red-500 text-white rounded-lg transition"
            >
              Очистить &#128465;
            </button>
          )}
          <button
            onClick={onClose}
            className="px-3 py-1 text-sm bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-white rounded-lg transition"
          >
            Закрыть &#10006;
          </button>
        </div>
      </div>
      {error && (
        <div className="mb-3 p-2 bg-red-100 border border-red-400 text-red-700 dark:bg-red-900/30 dark:border-red-500/50 dark:text-red-400 rounded text-sm">
          &#9888; {error}
        </div>
      )}
      {history.length === 0 ? (
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          История пуста. Скопируйте текст из редактора или из любого другого
          приложения.
        </p>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {history.map((item, index) => (
            <div
              key={index}
              className="flex justify-between items-start gap-2 p-3 bg-slate-100 rounded-lg border border-slate-300 hover:border-blue-500 transition group dark:bg-slate-900 dark:border-slate-700"
            >
              <button
                onClick={() => onSelect(item)}
                className="flex-1 text-left text-sm text-slate-900 hover:text-blue-600 truncate dark:text-white dark:hover:text-blue-400"
                title={item}
              >
                {item}
              </button>
              <button
                onClick={() => onRemove(index)}
                className="text-red-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition"
                title="Удалить"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
