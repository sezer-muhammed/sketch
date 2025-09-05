import { NextRequest } from 'next/server';

export async function POST(req: NextRequest) {
  const { svg } = await req.json();
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'no-store',
    },
  });
}
