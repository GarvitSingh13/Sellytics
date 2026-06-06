import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET all products for logged-in user
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

// POST create a new product
export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const { name, category } = body;

  if (!name?.trim()) {
    return NextResponse.json({ error: 'Product name is required' }, { status: 400 });
  }

  // ── Phase 3: Free Plan Limit (5 products max) ──
  const { count, error: countError } = await supabase
    .from('products')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id);

  if (countError) {
    return NextResponse.json({ error: 'Failed to verify limits' }, { status: 500 });
  }

  if (count !== null && count >= 5) {
    return NextResponse.json(
      { error: 'LIMIT_REACHED', message: 'Free plan limit reached (5 products)' },
      { status: 403 }
    );
  }

  const { data, error } = await supabase
    .from('products')
    .insert({ user_id: user.id, name: name.trim(), category: category?.trim() || null })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
