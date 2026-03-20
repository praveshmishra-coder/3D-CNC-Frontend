export const API_BASE = "http://localhost:8080";

export const DEMO_GCODE = `; CNC Demo - Star Pattern
G21 G90
G0 Z5
G0 X0 Y0
G1 Z-1 F100
G1 X50 Y0 F300
G1 X15 Y40
G1 X-40 Y15
G1 X-40 Y-15
G1 X15 Y-40
G1 X50 Y0
G0 Z5
G0 X10 Y0
G1 Z-1
G2 X10 Y0 I-10 J0
G0 Z5
G0 X0 Y0`;

export const MOVE_TYPES = [
  { n: 0, label: "G0 Rapid",   color: "#4466ff" },
  { n: 1, label: "G1 Linear",  color: "#00ffaa" },
  { n: 2, label: "G2 Arc CW",  color: "#ffcc00" },
  { n: 3, label: "G3 Arc CCW", color: "#ffcc00" },
] as const;