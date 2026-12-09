import { NextResponse } from 'next/server';
import { verifyAdminSession, verifyClientSession } from '@/lib/auth';
import { getServiceSupabase } from '@/lib/supabase';
import { clientCanSeeCase, getActiveClient } from '@/lib/client-data';
import { signedDownloadUrl } from '@/lib/storage';
import { canDownloadFile } from '@/lib/file-access-policy';

export const dynamic = 'force-dynamic';

// GET /api/files/:fileId  ->  302 to a 60-second signed URL.
// Allowed for: an admin, or a client who was granted the case AND the file is marked client-visible.
export async function GET(_req: Request, { params }: { params: Promise<{ fileId: string }> }) {
  const fileId = Number((await params).fileId);
  if (!Number.isInteger(fileId) || fileId <= 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Authenticate before using the privileged database client.
  const admin = await verifyAdminSession();
  const client = admin.isValid ? null : await verifyClientSession();
  if (!admin.isValid && (!client?.isValid || !client.session)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: file } = await getServiceSupabase()
    .from('case_files')
    .select('storage_path, case_id, client_visible')
    .eq('file_id', fileId)
    .maybeSingle();
  if (!file) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  let allowed = admin.isValid;
  if (!allowed && client?.session) {
    const active = await getActiveClient(client.session.clientId);
    allowed = canDownloadFile(false, Boolean(file.client_visible), Boolean(active && (await clientCanSeeCase(active.client_id, file.case_id))));
  }
  if (!allowed) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const url = await signedDownloadUrl(file.storage_path);
  if (!url) return NextResponse.json({ error: 'File unavailable' }, { status: 502 });
  return NextResponse.redirect(url, 302);
}
