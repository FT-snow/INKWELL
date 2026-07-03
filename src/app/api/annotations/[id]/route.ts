import { NextRequest } from "next/server";
import { cogneeCommand } from "@/lib/cognee-worker";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status } = body;
    if (!status) {
      return Response.json({ error: "Missing status" }, { status: 400 });
    }
    const data = await cogneeCommand("update_annotation", { annotation_id: id, status });
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
