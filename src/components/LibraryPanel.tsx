"use client";
import { useProject } from '@/store/useProject';
import { Asset } from '@/types/project';
import { useEffect, useMemo, useState } from 'react';

export default function LibraryPanel() {
  const [q, setQ] = useState('');
  const assets = useProject((s) => s.assets);
  const list = useMemo(() => Object.values(assets).filter((a) => a.name.toLowerCase().includes(q.toLowerCase())), [assets, q]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div className="p-2 w-64 border-r h-full flex flex-col">
      {mounted ? (
        <input
          className="border rounded px-2 py-1 mb-2"
          placeholder="Search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          suppressHydrationWarning
        />
      ) : (
        <div className="h-8 mb-2 bg-gray-100 rounded" />
      )}
      <div className="overflow-auto flex-1">
        {list.map((a) => (
          <AssetRow key={a.id} asset={a} />
        ))}
      </div>
    </div>
  );
}

function AssetRow({ asset }: { asset: Asset }) {
  const addItem = useProject((s) => s.addItem);
  return (
    <div
      className="cursor-grab active:cursor-grabbing p-2 rounded hover:bg-gray-50 border mb-2"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('application/x-asset-id', asset.id);
      }}
      onDoubleClick={() => addItem(asset.id, 0, 0)}
    >
      <div className="font-medium text-sm">{asset.name}</div>
      <div className="text-xs text-gray-500">{asset.size.width}x{asset.size.depth} in</div>
    </div>
  );
}
