import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import ProductDetailClient from './ProductDetailClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const supabase = await createClient();
  const { id: productId } = await params;

  // Fetch product to ensure it exists and belongs to the user
  const { data: product, error: pError } = await supabase
    .from('products')
    .select('*')
    .eq('id', productId)
    .single();

  if (pError || !product) {
    notFound();
  }

  // Fetch product specifically scoped calculations
  const { data: calculations, error: cError } = await supabase
    .from('calculations')
    .select('*')
    .eq('product_id', productId)
    .order('created_at', { ascending: true });

  if (cError) {
    console.error('Error fetching calculations:', cError);
  }

  return (
    <ProductDetailClient 
      product={product} 
      calculations={calculations || []} 
    />
  );
}
