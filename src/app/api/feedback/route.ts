import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'edge';

export async function POST(req: NextRequest) {
  try {
    await req.json().catch(() => ({}));
    return NextResponse.json({
      status: 'success',
      received: true,
      sandbox: true,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json(
      { status: 'error', message: err?.message || 'Failed to process feedback' },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'Meridian Pitch Feedback Gateway (Sandbox)',
    timestamp: new Date().toISOString(),
  });
}
