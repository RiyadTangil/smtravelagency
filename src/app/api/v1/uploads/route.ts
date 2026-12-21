import { NextRequest, NextResponse } from 'next/server';
import { saveUploadedFile, type StorageVisibility } from '@/lib/storage';
import { getCustomerSession, getAdminSession } from '@/lib/auth-cookies';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const folder = String(formData.get('folder') || 'general');
    const requestedVis = String(formData.get('visibility') || 'private') as StorageVisibility;

    if (!file) {
      return NextResponse.json({ error: 'No file attached.' }, { status: 400 });
    }

    const admin = await getAdminSession();
    const customer = await getCustomerSession();

    // Public CMS uploads require admin; payment proofs allow booking status token or signed-in user
    if (requestedVis === 'public' && !admin && folder !== 'reviews') {
      return NextResponse.json({ error: 'Admin sign-in required for public uploads.' }, { status: 403 });
    }

    if (requestedVis === 'private' && !admin && !customer && folder !== 'payments') {
      return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    }

    const saved = await saveUploadedFile(file, folder, requestedVis);
    return NextResponse.json({ ok: true, file: saved });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Upload failed' }, { status: 400 });
  }
}
