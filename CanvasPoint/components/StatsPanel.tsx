import type { ParseResult, BoundingBox } from "../../src/types/gcode";
import { MOVE_TYPES } from "../constants";

interface StatCardProps {
  label: string;
  value: string | number;
  accent: string;
}

function StatCard({ label, value, accent }: StatCardProps) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 flex flex-col gap-1">
      <span className="text-xs text-gray-500 uppercase tracking-widest font-mono">{label}</span>
      <span className={`text-sm font-mono font-bold ${accent}`}>{value}</span>
    </div>
  );
}

interface StatsPanelProps {
  parsed: ParseResult;
  bb: BoundingBox;
}

export function StatsPanel({ parsed, bb }: StatsPanelProps) {
  return (
    <div className="p-3 flex flex-col gap-2 overflow-y-auto">
      <StatCard label="Commands" value={parsed.count}                                    accent="text-cyan-400" />
      <StatCard label="X Range"  value={`${bb.minX.toFixed(1)} → ${bb.maxX.toFixed(1)}`} accent="text-red-400" />
      <StatCard label="Y Range"  value={`${bb.minY.toFixed(1)} → ${bb.maxY.toFixed(1)}`} accent="text-green-400" />
      <StatCard label="Z Range"  value={`${bb.minZ.toFixed(1)} → ${bb.maxZ.toFixed(1)}`} accent="text-blue-400" />
      <StatCard label="Width"    value={`${(bb.maxX - bb.minX).toFixed(2)} mm`}          accent="text-yellow-400" />
      <StatCard label="Height"   value={`${(bb.maxY - bb.minY).toFixed(2)} mm`}          accent="text-yellow-400" />

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 mt-1">
        <span className="text-xs text-gray-500 uppercase tracking-widest">Move Types</span>
        <div className="mt-2 space-y-1.5">
          {MOVE_TYPES.map(({ n, label, color }) => (
            <div key={n} className="flex items-center justify-between">
              <span className="text-xs font-mono" style={{ color }}>{label}</span>
              <span className="text-xs text-gray-300 font-mono">
                {parsed.commands.filter(c => c.number === n).length}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}