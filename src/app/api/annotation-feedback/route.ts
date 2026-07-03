import { NextRequest } from "next/server";
import { cogneeCommand } from "@/lib/cognee-worker";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { contradiction_key, author_id } = body;
    if (!contradiction_key || !author_id) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }
    const data = await cogneeCommand("annotation_feedback", { contradiction_key, author_id });
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
