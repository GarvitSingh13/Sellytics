import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET all calculations
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await supabase
    .from('calculations')
    .select('*, products(id, name)')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST create calculation
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { product_id, cost_price, selling_price, fees, ad_cost } = body;

  // Phase 3: compute and persist profit + margin server-side
  const sp = Number(selling_price);
  const cp = Number(cost_price ?? 0);
  const f  = Number(fees ?? 0);
  const ac = Number(ad_cost ?? 0);
  const profit = sp - cp - f - ac;
  const margin = sp > 0 ? (profit / sp) * 100 : 0;

  const { data, error } = await supabase
    .from('calculations')
    .insert({
      user_id: user.id,
      product_id: product_id || null,
      selling_price: sp,
      cost_price:    cp,
      fees:          f,
      ad_cost:       ac,
      profit,
      margin,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
