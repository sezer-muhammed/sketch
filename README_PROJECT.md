# Kitchen Layout Tool (MVP)

## Stack
- Next.js 14+ (App Router) + TypeScript
- Zustand, TailwindCSS, shadcn/ui
- react-three-fiber + three + drei
- zod for validation (to be wired)

## Run
```pwsh
cd sketch
npm install
npm run dev
```

## Features (MVP)
- Left: Asset library (drag from list)
- Center: 2D canvas with 1" grid, snapping, keyboard nudge
- Right: Inspector with rotate/delete
- Bottom: 3D preview with OrbitControls
- Toolbar: Undo/Redo, Export SVG/JSON

## Export
- SVG export uses 1 px = 1 inch by default

## Tests
```pwsh
npm run test
```

## Next Steps
- Collision prevention with AABB in move/rotate flows
- Doors/Windows rules & dimensions in SVG
- History coverage for rotate/move/delete
- PDF export (svg->pdf)