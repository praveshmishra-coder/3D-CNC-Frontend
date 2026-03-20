export interface GCommand {
  code: string;
  number: number;
  x: number; y: number; z: number;
  i: number; j: number; k: number;
  feed: number;
  hasX: boolean; hasY: boolean; hasZ: boolean;
  hasI: boolean; hasJ: boolean; hasK: boolean;
}

export interface BoundingBox {
  minX: number; maxX: number;
  minY: number; maxY: number;
  minZ: number; maxZ: number;
}

export interface ParseResult {
  commands: GCommand[];
  count: number;
  boundingBox: BoundingBox;
}

export interface CanvasPoint {
  cx: number;
  cy: number;
  scale: number;
}