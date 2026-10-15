import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const financialInfo = store.getFinancialInfo();
    return NextResponse.json({ success: true, financialInfo });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const body = await req.json();
    const updated = store.saveFinancialInfo(body);
    return NextResponse.json({ success: true, financialInfo: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
