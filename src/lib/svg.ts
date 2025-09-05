import { Asset, Project } from '@/types/project';
import { rotateSize } from './geometry';

type ExportOptions = { strokePt?: number; fontPt?: number; scale?: number };

export function projectToSVG(project: Project, assets: Map<string, Asset>, opts: ExportOptions = {}): string {
  const stroke = opts.strokePt ?? 1;
  const fontPt = opts.fontPt ?? 10;
  const scale = opts.scale ?? 1; // 1 px per inch by default
  const w = project.room.width * scale;
  const h = project.room.depth * scale;

  const items = project.items
    .map((it) => {
      const asset = assets.get(it.assetId);
      if (!asset) return '';
      const { width, depth } = rotateSize(asset.size, it.rotation);
      const x = it.x * scale;
      const y = it.y * scale;
      const rw = width * scale;
      const rh = depth * scale;
      const label = `${asset.name} (${asset.size.width}x${asset.size.depth})`;
      return `\n      <g>
        <rect x="${x}" y="${y}" width="${rw}" height="${rh}" fill="none" stroke="#000" stroke-width="${stroke}" />
        <text x="${x + 4}" y="${y + 14}" font-size="${fontPt}" fill="#000">${escapeXml(label)}</text>
      </g>`;
    })
    .join('');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">
  <g id="room">
    <rect x="0" y="0" width="${w}" height="${h}" fill="none" stroke="#000" stroke-width="${stroke}" />
  </g>
  <g id="items">${items}\n  </g>
</svg>`;
  return svg;
}

function escapeXml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
