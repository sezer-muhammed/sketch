"use client";
import Toolbar from '@/components/Toolbar';
import LibraryPanel from '@/components/LibraryPanel';
import Canvas2D from '@/components/Canvas2D';
import View3D from '@/components/View3D';
import { useEffect } from 'react';
import { useProject } from '@/store/useProject';

const seedAssets = [
  {"id":"base_24","name":"Base Cabinet 24","category":"base-cabinet","modelUrl":"/models/base_24.glb","symbolSvg":"/symbols/base_24.svg","size":{"width":24,"depth":24,"height":34.5}},
  {"id":"base_36","name":"Base Cabinet 36","category":"base-cabinet","modelUrl":"/models/base_36.glb","symbolSvg":"/symbols/base_36.svg","size":{"width":36,"depth":24,"height":34.5}},
  {"id":"sink_33","name":"Sink Base 33","category":"sink","modelUrl":"/models/sink_33.glb","symbolSvg":"/symbols/sink_33.svg","size":{"width":33,"depth":24,"height":34.5}},
  {"id":"fridge_std","name":"Refrigerator Std","category":"appliance","modelUrl":"/models/fridge.glb","symbolSvg":"/symbols/fridge.svg","size":{"width":36,"depth":30,"height":70},"clearance":{"front":36}}
] as const;

export default function Home() {
  const setAssets = useProject((s) => s.setAssets);
  useEffect(() => {
    setAssets(seedAssets as any);
  }, [setAssets]);
  return (
    <div className="flex flex-col min-h-screen">
      <Toolbar />
      <div className="flex flex-1 h-[calc(100vh-48px)] overflow-hidden">
        <div className="basis-[20%] min-w-[240px] max-w-[360px] overflow-auto">
          <LibraryPanel />
        </div>
        <div className="basis-[40%] overflow-auto border-r">
          <Canvas2D />
        </div>
        <div className="basis-[40%] overflow-hidden">
          <View3D className="w-full h-full" />
        </div>
      </div>
    </div>
  );
}
