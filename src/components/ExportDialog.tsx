"use client";
import { useProject } from '@/store/useProject';

export default function ExportDialog() {
  const { exportSVG } = useProject();
  return (
    <div className="p-2 text-sm">
      <button
        className="border px-3 py-1 rounded"
        onClick={() => {
          const svg = exportSVG();
          const blob = new Blob([svg], { type: 'image/svg+xml' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'plan.svg';
          a.click();
          URL.revokeObjectURL(url);
        }}
      >
        Export SVG
      </button>
    </div>
  );
}
