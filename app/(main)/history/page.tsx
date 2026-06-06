import { createClient } from '@/lib/supabase/server';
import HistoryClient from './HistoryClient';
import Topbar from '@/components/Topbar';
import { generateInsights } from '@/lib/insights';
import { computeProductIntelligence } from '@/lib/intelligence';

export default async function HistoryPage() {
  const supabase = await createClient();

  // Route protection is already handled in layout.tsx, but RLS ensures
  // we only fetch calculations for the authenticated user anyway.
  const { data: calculations, error } = await supabase
    .from('calculations')
    .select('*, products(name)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching calculations:', error.message);
  }
  const insights = generateInsights(calculations || []);
  const intelligence = computeProductIntelligence(calculations || []);

  return (
    <>
      <Topbar title="History" subtitle="Your calculation logs" insights={insights} />
      <HistoryClient initialCalculations={calculations || []} intelligence={intelligence} />
    </>
  );
}
