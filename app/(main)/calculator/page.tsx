import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Topbar from '@/components/Topbar';
import CalculatorClient from './CalculatorClient';
import type { Product } from '@/types';
import { generateInsights } from '@/lib/insights';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ product?: string }>;
}

export default async function CalculatorPage({ searchParams }: PageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const { product: defaultProductId } = await searchParams;

  const { data: products } = await supabase
    .from('products')
    .select('id, name')
    .order('name');

  const { data: calculations } = await supabase
    .from('calculations')
    .select('*, products(name)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  const insights = generateInsights(calculations || []);

  return (
    <>
      <Topbar title="Profit Calculator" subtitle="Know your real profit before you scale" insights={insights} />
      <CalculatorClient
        products={(products as Pick<Product, 'id' | 'name'>[]) ?? []}
        defaultProductId={defaultProductId ?? ''}
      />
    </>
  );
}

