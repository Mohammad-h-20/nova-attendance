import { NextResponse } from 'next/server';
import { store } from '@/lib/store';

export async function GET() {
  try {
    const customFields = store.getCustomFields();
    return NextResponse.json({ success: true, customFields });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!body.label || !body.type) {
      return NextResponse.json({ success: false, error: 'عنوان و نوع فیلد الزامی است.' }, { status: 400 });
    }
    const field = store.addCustomField(body);
    return NextResponse.json({ success: true, field });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'شناسه فیلد مشخص نشده است.' }, { status: 400 });
    }
    store.deleteCustomField(id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
