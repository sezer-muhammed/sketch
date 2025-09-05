"use client";
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useProject } from '@/store/useProject';
import { rotateSize } from '@/lib/geometry';

export default function Canvas2D() {
  const { project, addItem, assets, select, selectedIds, moveItem } = useProject();
  const scale = 1; // 1 px per inch for now
  const ref = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragId, setDragId] = useState<string | null>(null);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const id = e.dataTransfer.getData('application/x-asset-id');
      if (!id) return;
      const rect = ref.current?.getBoundingClientRect();
      const x = (e.clientX - (rect?.left ?? 0) - 6) / scale;
      const y = (e.clientY - (rect?.top ?? 0) - 6) / scale;
      addItem(id, x, y);
    },
    [addItem]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (selectedIds.length === 0) return;
      const d = 1; // 1 inch
      if (e.key.startsWith('Arrow')) e.preventDefault();
      if (e.key === 'ArrowLeft') moveItem(selectedIds[0], -d, 0);
      if (e.key === 'ArrowRight') moveItem(selectedIds[0], d, 0);
      if (e.key === 'ArrowUp') moveItem(selectedIds[0], 0, -d);
      if (e.key === 'ArrowDown') moveItem(selectedIds[0], 0, d);
    };
    el.addEventListener('keydown', onKey as any);
    return () => el.removeEventListener('keydown', onKey as any);
  }, [selectedIds, moveItem]);

  const grid = useMemo(() => {
    const lines: React.ReactNode[] = [];
    const w = project.room.width * scale;
    const h = project.room.depth * scale;
    for (let x = 0; x <= w; x += 12 * scale) {
      lines.push(<line key={`vx${x}`} x1={x} y1={0} x2={x} y2={h} stroke="#eee" />);
    }
    for (let y = 0; y <= h; y += 12 * scale) {
      lines.push(<line key={`hy${y}`} x1={0} y1={y} x2={w} y2={y} stroke="#eee" />);
    }
    return (
      <svg className="absolute inset-0" width={w} height={h}>
        {lines}
      </svg>
    );
  }, [project.room.width, project.room.depth]);

  return (
    <div
      ref={containerRef}
      className="relative flex-1 bg-white outline-none focus:ring-2 focus:ring-blue-300"
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      onMouseDown={() => containerRef.current?.focus()}
      onKeyDown={(e) => {
        if (selectedIds.length === 0) return;
        const d = 1;
        if (e.key.startsWith('Arrow')) e.preventDefault();
        if (e.key === 'ArrowLeft') moveItem(selectedIds[0], -d, 0);
        if (e.key === 'ArrowRight') moveItem(selectedIds[0], d, 0);
        if (e.key === 'ArrowUp') moveItem(selectedIds[0], 0, -d);
        if (e.key === 'ArrowDown') moveItem(selectedIds[0], 0, d);
      }}
      tabIndex={0}
    >
      <div ref={ref} className="relative m-6 border bg-white" style={{ width: project.room.width * scale, height: project.room.depth * scale }}>
        {grid}
        {project.items.map((it) => {
          const asset = assets[it.assetId];
          if (!asset) return null;
          const { width, depth } = rotateSize(asset.size, it.rotation);
          const x = it.x * scale;
          const y = it.y * scale;
          const w = width * scale;
          const h = depth * scale;
          const selected = selectedIds.includes(it.id);
          return (
            <div
              key={it.id}
              className={`absolute border ${selected ? 'border-blue-500 ring-2 ring-blue-200' : 'border-gray-400'} bg-[url('/symbols/placeholder.svg')] bg-center bg-no-repeat bg-contain`}
              style={{ left: x, top: y, width: w, height: h }}
              onMouseDown={(e) => {
                select([it.id]);
                setDragId(it.id);
                e.preventDefault();
              }}
            >
              <div className="text-[10px] bg-white/80 px-1">{asset.name}</div>
            </div>
          );
        })}
        {/* dragging */}
        <DragLayer dragId={dragId} setDragId={setDragId} />
      </div>
    </div>
  );
}

function DragLayer({ dragId, setDragId }: { dragId: string | null; setDragId: (id: string | null) => void }) {
  const { selectedIds, moveItem } = useProject();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!dragId) return;
    const onMove = (e: MouseEvent) => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const dx = e.movementX; // px == inches for scale 1
      const dy = e.movementY;
      moveItem(dragId, dx, dy);
    };
    const onUp = () => setDragId(null);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp, { once: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragId, moveItem, setDragId]);
  return <div ref={ref} className="absolute inset-0" />;
}
