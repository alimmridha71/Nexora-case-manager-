import { requireAdmin } from '@/lib/auth';
import { getServiceSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export default async function ExecutiveDashboardPage() {
  await requireAdmin();
  const db = getServiceSupabase();
  const [cases, clients, requests, documents] = await Promise.all([
    db.from('cases').select('*', { count: 'exact', head: true }),
    db.from('client_accounts').select('*', { count: 'exact', head: true }),
    db.from('contacts').select('*', { count: 'exact', head: true }),
    db.from('case_files').select('*', { count: 'exact', head: true }),
  ]);
  const metrics = [ ['Cases', cases], ['Client accounts', clients], ['Consultation/intake requests', requests], ['Case files', documents] ] as const;
  return <main className="max-w-5xl mx-auto p-8 space-y-6"><h1 className="text-3xl font-bold">Executive dashboard</h1>
    <p>Live totals from the connected database. Consultation requests include other intake contacts.</p>
    <section className="grid grid-cols-1 md:grid-cols-2 gap-4">{metrics.map(([name, result]) =>
      <div key={name} className="rounded border p-5"><h2>{name}</h2><strong className="text-3xl">{result.error ? 'Unavailable' : (result.count ?? 0)}</strong></div>
    )}</section>
  </main>;
}
