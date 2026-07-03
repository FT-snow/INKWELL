import { NextRequest } from "next/server";
import { cogneeCommand } from "@/lib/cognee-worker";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const payload: Record<string, unknown> = { ...body };
    if (!payload.story_name) payload.story_name = "inkwell";
    const data = await cogneeCommand("what_if", payload);
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
