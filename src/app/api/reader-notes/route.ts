import { cogneeCommand } from "@/lib/cognee-worker";

export async function GET() {
  try {
    const data = await cogneeCommand("list_reader_notes");
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
