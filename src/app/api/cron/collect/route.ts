import { NextResponse } from "next/server";
import { runCollector } from "@/lib/collector";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Coleta agendada. Na Vercel, o vercel.json agenda esta rota;
 * em outro provedor, chame com: curl -H "Authorization: Bearer $CRON_SECRET" https://seu-site/api/cron/collect
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }
  const result = await runCollector();
  return NextResponse.json(result);
}
