import type React from "react";

interface EditorPanelProps {
  gcodeText: string;
  loading: boolean;
  error: string | null;
  onTextChange: (text: string) => void;
  onFileLoad: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onParse: () => void;
  onLoadDemo: () => void;
}

export function EditorPanel({
  gcodeText,
  loading,
  error,
  onTextChange,
  onFileLoad,
  onParse,
  onLoadDemo,
}: EditorPanelProps) {
  return (
    <>
      {/* File upload */}
      <div className="p-3 border-b border-gray-800 flex-shrink-0">
        <label className="block w-full cursor-pointer">
          <div className="border border-dashed border-gray-700 rounded px-3 py-2 text-xs text-gray-400 text-center hover:border-cyan-700 hover:text-cyan-400 transition-colors">
            📂 Click to load .gcode / .nc / .tap
          </div>
          <input
            type="file"
            accept=".gcode,.nc,.tap,.cnc"
            onChange={onFileLoad}
            className="hidden"
          />
        </label>
      </div>

      {/* Textarea */}
      <textarea
        value={gcodeText}
        onChange={e => onTextChange(e.target.value)}
        className="flex-1 bg-gray-950 text-green-400 text-xs p-3 resize-none outline-none font-mono leading-relaxed min-h-0"
        placeholder="; Paste G-code here…"
        spellCheck={false}
      />

      {/* Bottom actions */}
      <div className="p-3 border-t border-gray-800 flex-shrink-0">
        {error && (
          <div className="mb-2 p-2 bg-red-900/30 border border-red-800 rounded text-xs text-red-400">
            ⚠ {error}
          </div>
        )}
        <button
          onClick={onParse}
          disabled={loading}
          className="w-full py-1.5 rounded bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-700 text-white text-xs font-bold tracking-widest uppercase transition-colors font-mono"
        >
          {loading ? "PARSING…" : "▶  PARSE & VISUALIZE"}
        </button>
        <div className="flex justify-between items-center mt-1.5">
          <p className="text-gray-600 text-xs">
            {gcodeText.split("\n").length} lines
          </p>
          <button
            onClick={onLoadDemo}
            className="text-xs text-gray-600 hover:text-cyan-500 transition-colors underline underline-offset-2"
          >
            Load demo
          </button>
        </div>
      </div>
    </>
  );
}