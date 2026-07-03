import { NextRequest } from "next/server";
import { cogneeCommand } from "@/lib/cognee-worker";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const payload: Record<string, unknown> = { ...body };
    const data = await cogneeCommand("reader_note", payload);
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
