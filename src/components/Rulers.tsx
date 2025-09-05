"use client";
import { formatInches } from '@/lib/units';

export default function Rulers({ width, height, scale = 1 }: { width: number; height: number; scale?: number }) {
  const marks = Array.from({ length: Math.ceil(width / 12) + 1 }, (_, i) => i * 12);
  return (
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute left-0 right-0 top-0 h-6 bg-white/80 border-b flex">
        {marks.map((m) => (
          <div key={m} className="border-r text-[10px] text-gray-600" style={{ width: 12 * scale, textAlign: 'center' }}>{m / 12}'</div>
        ))}
      </div>
      <div className="absolute top-0 bottom-0 left-0 w-6 bg-white/80 border-r flex flex-col">
        {marks.map((m) => (
          <div key={m} className="border-b text-[10px] text-gray-600" style={{ height: 12 * scale, writingMode: 'vertical-rl' }}>{m / 12}'</div>
        ))}
      </div>
    </div>
  );
}
