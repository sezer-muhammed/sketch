"use client";
import { useProject } from '@/store/useProject';
import { Button } from '@/components/ui/button';
import { Download, Save, Upload, Undo2, Redo2, Plus } from 'lucide-react';
import { useCallback } from 'react';

export default function Toolbar() {
  const { undo, redo, exportSVG, exportJSON, newProjectAction, saveLocal, loadLocal } = useProject();

  const onExportSVG = useCallback(() => {
    const svg = exportSVG();
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plan.svg';
    a.click();
    URL.revokeObjectURL(url);
  }, [exportSVG]);

  const onExportJSON = useCallback(() => {
    const json = JSON.stringify(exportJSON(), null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'project.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [exportJSON]);

  return (
    <div className="flex items-center gap-2 p-2 border-b">
      <Button variant="secondary" onClick={newProjectAction}><Plus className="w-4 h-4 mr-1" />New</Button>
      <Button variant="secondary" onClick={saveLocal}><Save className="w-4 h-4 mr-1" />Save</Button>
      <Button variant="secondary" onClick={loadLocal}><Upload className="w-4 h-4 mr-1" />Load</Button>
      <Button variant="secondary" onClick={undo}><Undo2 className="w-4 h-4" /></Button>
      <Button variant="secondary" onClick={redo}><Redo2 className="w-4 h-4" /></Button>
      <div className="mx-2 w-px h-6 bg-gray-200" />
      <Button onClick={onExportSVG}><Download className="w-4 h-4 mr-1" />Export SVG</Button>
      <Button onClick={onExportJSON}><Download className="w-4 h-4 mr-1" />Export JSON</Button>
    </div>
  );
}
