export type Point = { x: number; y: number };

export type MoveControl = 'lt' | 'rt' | 'lb' | 'rb' | 'ct' | 'cb' | 'lc' | 'rc';

export const absVector = (v: Point) => Math.sqrt(v.x * v.x + v.y * v.y);

export const unitVector = (v: Point) => {
  const abs = absVector(v) || 1;
  return { x: v.x / abs, y: v.y / abs };
};

export const pointAdd = (p1: Point, p2: Point) => ({ x: p1.x + p2.x, y: p1.y + p2.y });

export const pointSub = (p1: Point, p2: Point) => ({ x: p1.x - p2.x, y: p1.y - p2.y });

export const getAbsOrthographic = (v1: Point, v2: Point) => (v1.x * v2.x + v1.y * v2.y) / (absVector(v2) || 1);

export const getRotateVector = (v: Point, angle: number) => {
  const anglePI = (angle / 180) * Math.PI;
  const cos = Math.cos(anglePI);
  const sin = Math.sin(anglePI);
  return {
    x: v.x * cos - v.y * sin,
    y: v.y * cos + v.x * sin
  };
};

export const get360AngleOfVectors = (from: Point, to: Point) => {
  const value = from.x * to.x + from.y * to.y;
  const cosX = value / ((absVector(from) || 1) * (absVector(to) || 1));
  const angle = Math.acos((cosX > 0 ? 1 : -1) * Math.min(Math.abs(cosX), 1));
  const sinV = from.x * to.y - to.x * from.y;
  return sinV < 0 ? 2 * Math.PI - angle : angle;
};

export const getOpVector = (size: Point, direction: MoveControl) => {
  const map = {
    lt: { x: -size.x / 2, y: -size.y / 2 },
    lc: { x: -size.x / 2, y: 0 },
    lb: { x: -size.x / 2, y: size.y / 2 },
    ct: { x: 0, y: -size.y / 2 },
    rt: { x: size.x / 2, y: -size.y / 2 },
    rc: { x: size.x / 2, y: 0 },
    rb: { x: size.x / 2, y: size.y / 2 },
    cb: { x: 0, y: size.y / 2 }
  };
  return map[direction];
};

export const getXYScaleByDirection = (direction: MoveControl, scale: number) => {
  if (['lt', 'rt', 'lb', 'rb'].includes(direction)) return { x: scale, y: scale };
  if (['lc', 'rc'].includes(direction)) return { x: scale, y: 1 };
  return { x: 1, y: scale };
};

export const getMoveBoxCenterByScaleAndArrow = (
  rect: { x: number; y: number; width: number; height: number; rotation: number },
  direction: MoveControl,
  scale: number
) => {
  const center = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  const opVector = getRotateVector(getOpVector({ x: rect.width, y: rect.height }, direction), rect.rotation);
  const opScaled = { x: opVector.x * scale, y: opVector.y * scale };
  const opDiff = pointSub(opScaled, opVector);
  return pointAdd(center, opDiff);
};
