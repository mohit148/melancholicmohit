import { NextResponse } from "next/server";
import { getNowPlaying } from "@/lib/spotify";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getNowPlaying();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ isPlaying: false, lastPlayed: null }, { status: 200 });
  }
}
