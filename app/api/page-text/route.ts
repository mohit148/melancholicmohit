import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

// GET /api/page-text?page=goals  -> { "goals.intro": "...", "goals.subtitle": "..." }
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = searchParams.get("page");
  let query = supabase.from("page_text").select("key,value");
  if (page) query = query.like("key", `${page}.%`);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const map: Record<string, string> = {};
  for (const row of data ?? []) map[row.key] = row.value;
  return NextResponse.json(map);
}

// Admin-only upsert. Body: { key: "goals.intro", value: "new text" }
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { error } = await supabaseAdmin
    .from("page_text")
    .upsert({ key: body.key, value: body.value, updated_at: new Date().toISOString() });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
