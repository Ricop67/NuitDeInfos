import { NextResponse } from "next/server";

// Wallet is client-side (Zustand + localStorage). This endpoint exists for
// future server-side persistence (optional accounts) and for the jury's audit
// trail. It currently echoes the request to confirm the endpoint is live.
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  return NextResponse.json({ ok: true, received: body, note: "wallet is currently client-side only" });
}
