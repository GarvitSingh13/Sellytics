import Topbar from '@/components/Topbar';
import PricingClient from './PricingClient';
import { createClient } from '@/lib/supabase/server';
import { generateInsights } from '@/lib/insights';

export default async function PricingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: calculations } = await supabase
    .from('calculations')
    .select('*, products(name)')
    .eq('user_id', user?.id || '')
    .order('created_at', { ascending: false });

  const insights = generateInsights(calculations || []);
  return (
    <>
      <Topbar title="Upgrade your setup" subtitle="Unlock advanced analytics and scale your product line" insights={insights} />
      <PricingClient />
    </>
  );
}
