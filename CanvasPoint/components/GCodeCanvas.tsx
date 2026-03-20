import { useRef, useEffect, useCallback } from "react";
import type { GCommand, BoundingBox, CanvasPoint } from "../../src/types/gcode";

interface GCodeCanvasProps {
  commands: GCommand[];
  playIndex: number;
  boundingBox: BoundingBox;
}

function drawArcOnCanvas(
  ctx: CanvasRenderingContext2D,
  x0: number, y0: number,
  x1: number, y1: number,
  cx: number, cy: number,
  clockwise: boolean
) {
  const r  = Math.hypot(x0 - cx, y0 - cy);
  const a0 = Math.atan2(y0 - cy, x0 - cx);
  const a1 = Math.atan2(y1 - cy, x1 - cx);
  ctx.beginPath();
  ctx.arc(cx, cy, r, a0, a1, clockwise);
  ctx.stroke();
}

export function GCodeCanvas({ commands, playIndex, boundingBox }: GCodeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const toCanvas = useCallback(
    (x: number, y: number, W: number, H: number, bb: BoundingBox): CanvasPoint => {
      const pad    = 48;
      const rangeX = (bb.maxX - bb.minX) || 1;
      const rangeY = (bb.maxY - bb.minY) || 1;
      const scale  = Math.min((W - pad * 2) / rangeX, (H - pad * 2) / rangeY);
      return {
        cx: pad + (x - bb.minX) * scale,
        cy: H - pad - (y - bb.minY) * scale,
        scale,
      };
    }, []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !commands.length || !boundingBox) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.offsetWidth  || canvas.width;
    const H = canvas.offsetHeight || canvas.height;
    canvas.width  = W;
    canvas.height = H;

    const bb  = boundingBox;
    const pad = 48;

    // Background
    ctx.fillStyle = "#080c14";
    ctx.fillRect(0, 0, W, H);

    // Grid
    ctx.strokeStyle = "#1a2235";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 20; i++) {
      const gx = pad + (W - pad * 2) * i / 20;
      const gy = pad + (H - pad * 2) * i / 20;
      ctx.beginPath(); ctx.moveTo(gx, pad);  ctx.lineTo(gx, H - pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, gy);  ctx.lineTo(W - pad, gy); ctx.stroke();
    }

    // Axis labels
    ctx.fillStyle = "#2a3a5a";
    ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.fillText("X+", W - 36, H / 2 - 4);
    ctx.fillText("Y+", W / 2 + 4, 18);

    // Ghost path
    let lastX = 0, lastY = 0, hasLast = false;
    for (const cmd of commands) {
      const { cx: x1, cy: y1 } = toCanvas(cmd.x, cmd.y, W, H, bb);
      if (hasLast) {
        const { cx: x0, cy: y0 } = toCanvas(lastX, lastY, W, H, bb);
        ctx.globalAlpha = 0.1;
        ctx.strokeStyle = cmd.number === 0 ? "#4466ff" : cmd.number === 1 ? "#00ffaa" : "#ffcc00";
        ctx.lineWidth   = cmd.number === 0 ? 1 : 1.5;
        if (cmd.number === 2 || cmd.number === 3) {
          const { cx: ccx, cy: ccy } = toCanvas(lastX + cmd.i, lastY + cmd.j, W, H, bb);
          drawArcOnCanvas(ctx, x0, y0, x1, y1, ccx, ccy, cmd.number === 2);
        } else {
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }
      }
      lastX = cmd.x; lastY = cmd.y; hasLast = true;
    }
    ctx.globalAlpha = 1;

    // Active path
    lastX = 0; lastY = 0; hasLast = false;
    const limit = Math.min(playIndex, commands.length);
    for (let ci = 0; ci < limit; ci++) {
      const cmd = commands[ci];
      const { cx: x1, cy: y1 } = toCanvas(cmd.x, cmd.y, W, H, bb);
      if (hasLast) {
        const { cx: x0, cy: y0 } = toCanvas(lastX, lastY, W, H, bb);
        ctx.shadowBlur  = cmd.number === 0 ? 4 : 10;
        ctx.shadowColor = cmd.number === 0 ? "#3355cc" : cmd.number === 1 ? "#00ffaa" : "#ffcc00";
        ctx.strokeStyle = cmd.number === 0 ? "#4466ff" : cmd.number === 1 ? "#00ffaa" : "#ffcc00";
        ctx.lineWidth   = cmd.number === 0 ? 1 : 2;
        if (cmd.number === 2 || cmd.number === 3) {
          const { cx: ccx, cy: ccy } = toCanvas(lastX + cmd.i, lastY + cmd.j, W, H, bb);
          drawArcOnCanvas(ctx, x0, y0, x1, y1, ccx, ccy, cmd.number === 2);
        } else {
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }
      lastX = cmd.x; lastY = cmd.y; hasLast = true;
    }

    // Tool head + crosshair
    if (limit > 0) {
      const cur = commands[limit - 1];
      const { cx, cy } = toCanvas(cur.x, cur.y, W, H, bb);
      ctx.shadowBlur = 20; ctx.shadowColor = "#ff3366";
      ctx.fillStyle  = "#ff3366";
      ctx.beginPath(); ctx.arc(cx, cy, 5, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "#ff336650"; ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(cx, pad); ctx.lineTo(cx, H - pad); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(pad, cy); ctx.lineTo(W - pad, cy); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Origin dot
    const { cx: ox, cy: oy } = toCanvas(0, 0, W, H, bb);
    if (ox >= pad && ox <= W - pad && oy >= pad && oy <= H - pad) {
      ctx.fillStyle = "#ffffff30";
      ctx.beginPath(); ctx.arc(ox, oy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }, [commands, playIndex, boundingBox, toCanvas]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full rounded-xl"
      style={{ display: "block" }}
    />
  );
}