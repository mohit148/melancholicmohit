import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// Upsert rather than plain update — a page's row may not exist yet the first
// time it's ever locked (the table isn't pre-seeded with one row per page).
export async function PUT(req: NextRequest, { params }: { params: { key: string } }) {
  const body = await req.json();
  const { data, error } = await supabaseAdmin
    .from("page_locks")
    .upsert({ page_key: params.key, locked: !!body.locked, updated_at: new Date().toISOString() })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
