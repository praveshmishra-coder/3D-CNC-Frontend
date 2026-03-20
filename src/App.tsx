import { useState, useRef, useEffect } from "react";
import type {ParseResult } from "../src/types/gcode";
import { API_BASE, DEMO_GCODE } from "../CanvasPoint/constants";
import { GCodeCanvas } from "../CanvasPoint/components/GCodeCanvas";
import { EditorPanel } from "../CanvasPoint/components/EditorPanel";
import { StatsPanel } from "../CanvasPoint/components/StatsPanel";
import { PlaybackControls } from "../CanvasPoint/components/PlaybackControls";
import { EmptyState } from "../CanvasPoint/components/EmptyState";


export default function App() {
  const [gcodeText, setGcodeText] = useState<string>(DEMO_GCODE);
  const [parsed, setParsed]       = useState<ParseResult | null>(null);
  const [playIndex, setPlayIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed]         = useState<number>(1);
  const [loading, setLoading]     = useState<boolean>(false);
  const [error, setError]         = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"editor" | "stats">("editor");

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-play ticker
  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (isPlaying && parsed) {
      intervalRef.current = setInterval(() => {
        setPlayIndex(i => {
          if (i >= parsed.commands.length) { setIsPlaying(false); return i; }
          return i + speed;
        });
      }, 30);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, parsed, speed]);

  // Parse — calls C++ server
  const handleParse = async () => {
    if (!gcodeText.trim()) return;
    setLoading(true);
    setError(null);
    setIsPlaying(false);
    setPlayIndex(0);
    setParsed(null);

    try {
      const res = await fetch(`${API_BASE}/parse`, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: gcodeText,
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error((err as { error: string }).error ?? "Server error");
      }
      const data: ParseResult = await res.json();
      setParsed(data);
      setPlayIndex(data.commands.length);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setGcodeText(ev.target?.result as string);
    reader.readAsText(file);
  };

  const handleLoadDemo = () => setGcodeText(DEMO_GCODE);
  const bb = parsed?.boundingBox;

  return (
    <div
      className="h-screen bg-gray-950 text-gray-100 flex flex-col overflow-hidden"
      style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace" }}
    >
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-3 flex items-center gap-3 flex-shrink-0">
        <div className="w-7 h-7 rounded bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#00ffcc" strokeWidth="2">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight leading-none">GCode Visualizer</h1>
          {/* <p className="text-xs text-gray-600 leading-none mt-0.5">CNC Toolpath Inspector v2.0</p> */}
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 min-h-0">

        {/* Left panel */}
        <div className="w-72 border-r border-gray-800 flex flex-col flex-shrink-0">

          {/* Tabs */}
          <div className="flex border-b border-gray-800 flex-shrink-0">
            {(["editor", "stats"] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-2 text-xs uppercase tracking-widest transition-colors ${
                  activeTab === tab
                    ? "text-cyan-400 border-b-2 border-cyan-400 bg-gray-900"
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === "editor" && (
            <EditorPanel
              gcodeText={gcodeText}
              loading={loading}
              error={error}
              onTextChange={setGcodeText}
              onFileLoad={handleFileLoad}
              onParse={handleParse}
              onLoadDemo={handleLoadDemo}
            />
          )}

          {activeTab === "stats" && parsed && bb && (
            <StatsPanel parsed={parsed} bb={bb} />
          )}

          {activeTab === "stats" && !parsed && (
            <div className="flex-1 flex items-center justify-center text-gray-600 text-xs">
              Parse G-code first
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="flex-1 min-w-0 min-h-0 relative">
          {parsed ? (
            <div className="h-full flex flex-col">
              <div className="p-3" style={{ height: "85%" }}>
                <GCodeCanvas
                  commands={parsed.commands}
                  playIndex={playIndex}
                  boundingBox={parsed.boundingBox}
                />
              </div>
              <div style={{ height: "15%" }} className="overflow-hidden">
              <PlaybackControls
                playIndex={playIndex}
                totalCommands={parsed.commands.length}
                isPlaying={isPlaying}
                speed={speed}
                onPlay={() => setIsPlaying(p => !p)}
                onReset={() => { setIsPlaying(false); setPlayIndex(0); }}
                onEnd={() => { setIsPlaying(false); setPlayIndex(parsed.commands.length); }}
                onStepBack={() => setPlayIndex(i => Math.max(0, i - Math.max(1, speed * 5)))}
                onStepFwd={() => setPlayIndex(i => Math.min(parsed.commands.length, i + Math.max(1, speed * 5)))}
                onScrub={setPlayIndex}
                onSpeedChange={setSpeed}
              />
              </div>
            </div>
          ) : (
            <EmptyState onLoadDemo={handleLoadDemo} />
          )}
        </div>
      </div>
    </div>
  );
}