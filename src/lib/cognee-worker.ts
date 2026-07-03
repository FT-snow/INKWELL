import { spawn, type ChildProcess } from "child_process";
import path from "path";

let workerProcess: ChildProcess | null = null;
let requestId = 0;
const pending = new Map<number, (data: unknown) => void>();
let lineBuffer = "";

function spawnWorker() {
  const scriptPath = path.join(process.cwd(), "backend", "cognee_worker.py");
  console.error("[cognee] spawning:", scriptPath);
  workerProcess = spawn("python3", [scriptPath], {
    stdio: ["pipe", "pipe", "pipe"],
    env: { ...process.env, PYTHONUNBUFFERED: "1" },
  });

  lineBuffer = "";
  workerProcess.stdout!.on("data", (chunk: Buffer) => {
    const text = chunk.toString();
    console.error("[cognee] stdout chunk:", text.substring(0, 500));
    lineBuffer += text;
    const lines = lineBuffer.split("\n");
    lineBuffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const parsed = JSON.parse(line) as { ok: boolean; data?: unknown; error?: string; _id?: number };
        const id = parsed._id;
        console.error("[cognee] parsed response, id:", id, "ok:", parsed.ok, "hasPending:", pending.has(id ?? -1));
        if (id !== undefined && pending.has(id)) {
          const resolve = pending.get(id)!;
          pending.delete(id);
          resolve(parsed);  // always pass full response {ok, data?, error?}
        }
      } catch (e) {
        console.error("[cognee] parse error:", (e as Error).message, "line:", line.substring(0, 200));
      }
    }
  });

  workerProcess.stderr!.on("data", (chunk: Buffer) => {
    console.error("[cognee:stderr]", chunk.toString().trimEnd());
  });

  workerProcess.on("exit", (code) => {
    console.error(`[cognee] exited (${code})`);
    workerProcess = null;
    const pendingCopy = [...pending.entries()];
    pending.clear();
    for (const [id, resolve] of pendingCopy) {
      resolve({ ok: false, error: "Worker exited" });
    }
  });

  workerProcess.on("error", (err) => {
    console.error("[cognee] spawn error:", err.message);
  });
}

function ensureWorker(): ChildProcess {
  if (!workerProcess || workerProcess.killed) spawnWorker();
  return workerProcess!;
}

export async function cogneeCommand(
  command: string,
  payload: Record<string, unknown> = {}
): Promise<unknown> {
  if (process.env.VERCEL) {
    throw new Error("Cognee worker not available in serverless. Run the Python backend separately and update API routes to point to its URL.");
  }
  const id = ++requestId;
  const proc = ensureWorker();

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error("Cognee worker timed out"));
    }, 600_000);

    pending.set(id, (data: unknown) => {
      clearTimeout(timer);
      const d = data as { ok: boolean; data?: unknown; error?: string };
      if (d.ok) resolve(d.data);
      else reject(new Error(d.error || "Request failed"));
    });

    proc.stdin!.write(JSON.stringify({ cmd: command, _id: id, ...payload }) + "\n");
  });
}
