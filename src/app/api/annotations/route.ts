import { NextRequest } from "next/server";
import { cogneeCommand } from "@/lib/cognee-worker";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const target_type = searchParams.get("target_type") || undefined;
    const target_id = searchParams.get("target_id") || undefined;
    const data = await cogneeCommand("list_annotations", { target_type, target_id });
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { target_type, target_id, author_id, text } = body;
    if (!target_type || !target_id || !author_id || !text) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }
    const data = await cogneeCommand("create_annotation", { target_type, target_id, author_id, text });
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
