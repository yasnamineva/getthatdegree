// Daily use of the database, so the free Supabase plan doesn't pause it after a quiet week.
// Scheduled by vercel.json. Supabase asks for "a few" requests a day.
// Has its own address and key while accounts are off: the NEXT_PUBLIC_ ones would switch them on.

const requests = 5;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const url = process.env.AWAKE_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.AWAKE_SUPABASE_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return Response.json({ error: "not_configured" }, { status: 503 });

  let answered = 0;
  for (let i = 0; i < requests; i++) {
    const ok = await fetch(`${url}/rest/v1/rpc/awake`, { method: "POST", headers: { apikey: key }, cache: "no-store", signal: AbortSignal.timeout(10_000) }).then((r) => r.ok, () => false);
    if (ok) answered++;
  }
  console.log(`awake: ${answered} of ${requests} requests answered`);
  return Response.json({ answered }, { status: answered ? 200 : 502 });
}
