import { requireActiveLicense } from '@/lib/license-access';
import { NextResponse } from 'next/server';
import { dataStore } from '@/lib/store';

export async function GET() {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const roles = dataStore.getRoles();
    return NextResponse.json({ success: true, roles });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const body = await req.json();
    if (!body.title || !body.mobile) {
      return NextResponse.json({ success: false, error: 'شماره همراه و عنوان دسترسی الزامی است.' }, { status: 400 });
    }
    const role = dataStore.addRole(body);
    return NextResponse.json({ success: true, role });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const denied = await requireActiveLicense(); if (denied) return denied;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'شناسه دسترسی مشخص نشده است.' }, { status: 400 });
    }
    dataStore.deleteRole(id);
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
    const updated = dataStore.updateRole(body.id, {
      title: body.title,
      type: body.type,
      mobile: body.mobile,
      expiresAt: body.expiresAt,
      groupName: body.groupName,
      permissions: body.permissions
    });
    if (!updated) return NextResponse.json({ success: false, error: 'نقش یافت نشد' }, { status: 404 });
    return NextResponse.json({ success: true, role: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
