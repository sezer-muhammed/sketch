"use client";
import { useProject } from '@/store/useProject';
import { formatInches } from '@/lib/units';

export default function InspectorPanel() {
  const { project, selectedIds, rotateItem, deleteItem } = useProject();
  const sel = project.items.filter((i) => selectedIds.includes(i.id));
  return (
    <div className="p-3 w-72 border-l h-full">
      <div className="font-semibold mb-2">Inspector</div>
      {sel.length === 0 ? (
        <div className="text-sm text-gray-500">No selection</div>
      ) : (
        sel.map((i) => (
          <div key={i.id} className="mb-3 border rounded p-2">
            <div className="text-sm">Item: {i.id.slice(0, 6)}</div>
            <div className="text-xs text-gray-500">Pos: {i.x}, {i.y} in</div>
            <div className="flex gap-2 mt-2">
              <button className="border rounded px-2 py-1 text-xs" onClick={() => rotateItem(i.id, ((i.rotation + 90) % 360) as any)}>Rotate 90°</button>
              <button className="border rounded px-2 py-1 text-xs" onClick={() => deleteItem(i.id)}>Delete</button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
