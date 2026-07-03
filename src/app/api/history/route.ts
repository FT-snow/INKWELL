import { cogneeCommand } from "@/lib/cognee-worker";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const story_name = searchParams.get("story_name") || undefined;
    const data = await cogneeCommand("history", { story_name });
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
