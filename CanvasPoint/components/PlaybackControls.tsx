interface LegendItemProps {
  color: string;
  label: string;
}

function LegendItem({ color, label }: LegendItemProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="w-5 h-px" style={{ background: color, boxShadow: `0 0 5px ${color}` }} />
      <span className="text-xs text-gray-400 font-mono">{label}</span>
    </div>
  );
}

interface PlaybackControlsProps {
  playIndex: number;
  totalCommands: number;
  isPlaying: boolean;
  speed: number;
  onPlay: () => void;
  onReset: () => void;
  onEnd: () => void;
  onStepBack: () => void;
  onStepFwd: () => void;
  onScrub: (index: number) => void;
  onSpeedChange: (speed: number) => void;
}

export function PlaybackControls({
  playIndex,
  totalCommands,
  isPlaying,
  speed,
  onPlay,
  onReset,
  onEnd,
  onStepBack,
  onStepFwd,
  onScrub,
  onSpeedChange,
}: PlaybackControlsProps) {
  const progress = totalCommands > 0
    ? Math.round(100 * playIndex / totalCommands)
    : 0;

  return (
    <div className="border-t border-gray-800 px-5 py-3 h-full flex flex-col gap-2">

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span className="font-mono">{Math.min(playIndex, totalCommands)}/{totalCommands} moves</span>
          <span className="font-mono">{progress}%</span>
        </div>
        <div
          className="w-full h-1 bg-gray-800 rounded cursor-pointer"
          onClick={e => {
            const rect = e.currentTarget.getBoundingClientRect();
            onScrub(Math.round((e.clientX - rect.left) / rect.width * totalCommands));
          }}
        >
          <div
            className="h-full rounded bg-cyan-500 transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Buttons + speed */}
      <div className="flex items-center gap-2">
        <button
          onClick={onReset}
          className="px-3 py-1.5 rounded bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 transition-colors font-mono tracking-wide"
        >⏮ Reset</button>

        <button
          onClick={onStepBack}
          className="px-3 py-1.5 rounded bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 transition-colors font-mono tracking-wide"
        >◀ Back</button>

        <button
          onClick={onPlay}
          className={`px-5 py-1.5 rounded text-xs font-bold tracking-widest transition-colors font-mono ${
            isPlaying
              ? "bg-yellow-600 hover:bg-yellow-500 text-white"
              : "bg-cyan-600 hover:bg-cyan-500 text-white"
          }`}
        >
          {isPlaying ? "⏸ PAUSE" : "▶ PLAY"}
        </button>

        <button
          onClick={onStepFwd}
          className="px-3 py-1.5 rounded bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 transition-colors font-mono tracking-wide"
        >Fwd ▶</button>

        <button
          onClick={onEnd}
          className="px-3 py-1.5 rounded bg-gray-800 hover:bg-gray-700 text-xs text-gray-300 transition-colors font-mono tracking-wide"
        >End ⏭</button>

        {/* Speed slider */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-gray-500 font-mono">Speed</span>
          <input
            type="range" min="1" max="50" value={speed}
            onChange={e => onSpeedChange(Number(e.target.value))}
            className="w-20 accent-cyan-500"
          />
          <span className="text-xs text-cyan-400 w-6 text-right font-mono">{speed}x</span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5">
        <LegendItem color="#4466ff" label="G0 Rapid" />
        <LegendItem color="#00ffaa" label="G1 Linear" />
        <LegendItem color="#ffcc00" label="G2/G3 Arc" />
        <div className="flex items-center gap-1.5 ml-auto">
          <div className="w-2 h-2 rounded-full bg-red-500" style={{ boxShadow: "0 0 6px #ff3366" }} />
          <span className="text-xs text-gray-500 font-mono">Tool Head</span>
        </div>
      </div>
    </div>
  );
}