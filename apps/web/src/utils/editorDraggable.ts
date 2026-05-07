import type { Point } from '@utils/editorMath';

export type RectBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export const detectRectOverlap = (rect1: [number, number, number, number], rect2: [number, number, number, number]) => {
  const [x11, y11, x12, y12] = rect1;
  const [x21, y21, x22, y22] = rect2;
  const minX = Math.max(x11, x21);
  const minY = Math.max(y11, y21);
  const maxX = Math.min(x12, x22);
  const maxY = Math.min(y12, y22);
  return minX < maxX && minY < maxY;
};

export const normalizeRect = (start: Point, end: Point): [number, number, number, number] => ([
  Math.min(start.x, end.x),
  Math.min(start.y, end.y),
  Math.max(start.x, end.x),
  Math.max(start.y, end.y)
]);

export const getBoundingOfRects = (rects: RectBounds[]) => {
  if (!rects.length) return null;
  let minX = Number.MAX_SAFE_INTEGER;
  let minY = Number.MAX_SAFE_INTEGER;
  let maxX = Number.MIN_SAFE_INTEGER;
  let maxY = Number.MIN_SAFE_INTEGER;

  for (const rect of rects) {
    minX = Math.min(minX, rect.x);
    minY = Math.min(minY, rect.y);
    maxX = Math.max(maxX, rect.x + rect.width);
    maxY = Math.max(maxY, rect.y + rect.height);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  };
};
