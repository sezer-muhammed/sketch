export type Inches = number;

export type AssetCategory =
  | 'base-cabinet'
  | 'wall-cabinet'
  | 'appliance'
  | 'island'
  | 'sink'
  | 'misc';

export type Asset = {
  id: string;
  name: string;
  category: AssetCategory;
  modelUrl: string; // GLTF/GLB
  symbolSvg: string; // inline or URL
  size: { width: Inches; depth: Inches; height: Inches };
  clearance?: { back?: Inches; left?: Inches; right?: Inches; front?: Inches };
  tags?: string[];
};

export type Rotation = 0 | 90 | 180 | 270;

export type PlacedItem = {
  id: string;
  assetId: string;
  x: Inches; // top-left origin in inches
  y: Inches;
  rotation: Rotation;
  locked?: boolean;
};

export type Room = {
  width: Inches;
  depth: Inches;
  walls?: Array<{ a: { x: Inches; y: Inches }; b: { x: Inches; y: Inches } }>;
  doors?: Array<{ pos: { x: Inches; y: Inches }; width: Inches; swing: 'L' | 'R' }>;
  windows?: Array<{ pos: { x: Inches; y: Inches }; width: Inches }>;
};

export type Units = 'inch' | 'ft-inch';

export type Project = {
  id: string;
  name: string;
  room: Room;
  items: PlacedItem[];
  createdAt: string;
  updatedAt: string;
  units: Units;
};
