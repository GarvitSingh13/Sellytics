import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Topbar from '@/components/Topbar';
import ProductsClient from './ProductsClient';
import type { Product } from '@/types';
import { generateInsights } from '@/lib/insights';

export const dynamic = 'force-dynamic';

export default async function ProductsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/auth/login');

  const { data: products } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  const { data: calculations } = await supabase
    .from('calculations')
    .select('*, products(name)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  const insights = generateInsights(calculations || []);

  return (
    <>
      <Topbar title="Products" subtitle="Manage your product portfolio" insights={insights} />
      <ProductsClient initialProducts={(products as Product[]) ?? []} />
    </>
  );
}
