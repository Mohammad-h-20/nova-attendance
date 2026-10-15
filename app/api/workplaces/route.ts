import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';

export async function GET() {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const list = dataStore.getWorkplaces();
    return NextResponse.json({ success: true, data: list });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const body = await req.json();
    if (!body.name || !body.city || !body.address) {
      return NextResponse.json({ success: false, error: 'نام، شهر و آدرس الزامی هستند' }, { status: 400 });
    }
    const created = dataStore.addWorkplace({
      name: body.name,
      city: body.city,
      address: body.address,
      latitude: Number(body.latitude) || 35.6892,
      longitude: Number(body.longitude) || 51.3890,
      radiusMeters: Number(body.radiusMeters) || 100,
      shape: body.shape || 'دایره',
      wifiBssids: body.wifiBssids || [],
      devices: body.devices || []
    });
    return NextResponse.json({ success: true, data: created });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ success: false, error: 'شناسه الزامی است' }, { status: 400 });
    dataStore.deleteWorkplace(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ success: false, error: 'شناسه الزامی است' }, { status: 400 });
    }
    const updated = dataStore.updateWorkplace(body.id, {
      name: body.name,
      city: body.city,
      address: body.address,
      latitude: Number(body.latitude) || 35.6892,
      longitude: Number(body.longitude) || 51.3890,
      radiusMeters: Number(body.radiusMeters) || 100,
      shape: body.shape || 'دایره',
      wifiBssids: body.wifiBssids || [],
      devices: body.devices || []
    });
    if (!updated) return NextResponse.json({ success: false, error: 'محل کار یافت نشد' }, { status: 404 });
    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
