import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const profile = store.getUserProfile();
    return NextResponse.json({ success: true, profile });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const body = await req.json();
    const updated = store.saveUserProfile(body);
    return NextResponse.json({ success: true, profile: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
