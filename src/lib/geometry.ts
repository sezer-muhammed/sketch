import { Asset, Inches, PlacedItem, Rotation } from '@/types/project';

export const GRID = 1; // inches

export function snapToInch(n: number): number {
  return Math.round(n / GRID) * GRID;
}

export function rotateSize(
  size: { width: Inches; depth: Inches },
  rotation: Rotation
): { width: Inches; depth: Inches } {
  if (rotation % 180 === 0) return size;
  return { width: size.depth, depth: size.width };
}

export function getAABB(
  item: PlacedItem,
  asset: Asset
): { x: Inches; y: Inches; w: Inches; d: Inches } {
  const { width, depth } = rotateSize(asset.size, item.rotation);
  return { x: item.x, y: item.y, w: width, d: depth };
}

export function aabbIntersect(
  a: { x: number; y: number; w: number; d: number },
  b: { x: number; y: number; w: number; d: number }
): boolean {
  return !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.d <= b.y || b.y + b.d <= a.y);
}

export function intersects(
  a: PlacedItem,
  b: PlacedItem,
  assets: Map<string, Asset>
): boolean {
  const assetA = assets.get(a.assetId);
  const assetB = assets.get(b.assetId);
  if (!assetA || !assetB) return false;
  const boxA = getAABB(a, assetA);
  const boxB = getAABB(b, assetB);
  if (aabbIntersect(boxA, boxB)) return true;
  // Check clearance boxes (simplified: expand footprint by clearance where defined)
  const expA = expandByClearance(boxA, assetA);
  const expB = expandByClearance(boxB, assetB);
  // If clearance areas overlap with other's footprint, treat as invalid
  return aabbIntersect(expA, boxB) || aabbIntersect(expB, boxA);
}

function expandByClearance(
  box: { x: number; y: number; w: number; d: number },
  asset: Asset
) {
  const c = asset.clearance || {};
  const left = c.left ?? 0;
  const right = c.right ?? 0;
  const back = c.back ?? 0;
  const front = c.front ?? 0;
  return { x: box.x - left, y: box.y - back, w: box.w + left + right, d: box.d + back + front };
}

export function clampToRoom(
  x: number,
  y: number,
  asset: Asset,
  rotation: Rotation,
  room: { width: Inches; depth: Inches }
) {
  const { width, depth } = rotateSize(asset.size, rotation);
  const nx = Math.max(0, Math.min(x, room.width - width));
  const ny = Math.max(0, Math.min(y, room.depth - depth));
  return { x: nx, y: ny };
}
