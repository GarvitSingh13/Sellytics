import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Topbar from '@/components/Topbar';
import DashboardClient from './DashboardClient';
import type { Calculation, Product } from '@/types';
import { generateInsights } from '@/lib/insights';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const [{ data: calculations }, { data: products }] = await Promise.all([
    supabase
      .from('calculations')
      .select('*, products(id, name)')
      .order('created_at', { ascending: false }),
    supabase.from('products').select('*').order('created_at', { ascending: false }),
  ]);

  const c = (calculations as Calculation[]) ?? [];
  const p = (products as Product[]) ?? [];
  const isDemoMode = c.length === 0 && p.length === 0;
  const insights = generateInsights(c);

  return (
    <>
      <Topbar title="Dashboard" subtitle="Your selling performance at a glance" insights={insights} />
      <DashboardClient
        calculations={c}
        products={p}
        isDemoMode={isDemoMode}
        insights={insights}
      />
    </>
  );
}
