import { NextRequest } from "next/server";
import { cogneeCommand } from "@/lib/cognee-worker";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const payload: Record<string, unknown> = { ...body, raw_text: body.text || body.raw_text };
    delete payload.text;
    if (!payload.story_name) payload.story_name = "inkwell";
    if (body.author) payload.author_id = body.author;
    const data = await cogneeCommand("ingest", payload);
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
