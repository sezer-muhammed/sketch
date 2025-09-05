import { Asset, Project } from '@/types/project';

export type BOMRow = {
  assetId: string;
  name: string;
  quantity: number;
  totalFootprint: { width: number; depth: number };
};

export function buildBOM(project: Project, assetMap: Map<string, Asset>): BOMRow[] {
  const map = new Map<string, BOMRow>();
  for (const item of project.items) {
    const asset = assetMap.get(item.assetId);
    if (!asset) continue;
    const row = map.get(asset.id) || {
      assetId: asset.id,
      name: asset.name,
      quantity: 0,
      totalFootprint: { width: 0, depth: 0 },
    };
    row.quantity += 1;
    row.totalFootprint.width += asset.size.width;
    row.totalFootprint.depth += asset.size.depth;
    map.set(asset.id, row);
  }
  return Array.from(map.values());
}

export function bomToCSV(rows: BOMRow[]): string {
  const header = 'Asset ID,Name,Quantity,Total Width (in),Total Depth (in)';
  const lines = rows.map(
    (r) => `${r.assetId},${escapeCsv(r.name)},${r.quantity},${r.totalFootprint.width},${r.totalFootprint.depth}`
  );
  return [header, ...lines].join('\n');
}

function escapeCsv(s: string) {
  if (s.includes(',') || s.includes('"')) {
    return '"' + s.replace(/"/g, '""') + '"';
  }
  return s;
}
