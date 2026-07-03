import { spawn, type ChildProcess } from "child_process";
import path from "path";

const RAILWAY_URL = process.env.RAILWAY_URL;

type RouteDef = {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string | ((payload: Record<string, unknown>) => string);
};

const ROUTES: Record<string, RouteDef> = {
  ingest: { method: "POST", path: "/api/ingest" },
  query: { method: "POST", path: "/api/query" },
  archive: { method: "POST", path: "/api/archive" },
  history: { method: "GET", path: "/api/history" },
  what_if: { method: "POST", path: "/api/what-if" },
  stories: { method: "GET", path: "/api/stories" },
  create_story: { method: "POST", path: "/api/stories" },
  delete_story: { method: "DELETE", path: "/api/stories" },
  query_author: { method: "POST", path: "/api/query-author" },
  query_disagreement: { method: "POST", path: "/api/query-disagreement" },
  create_annotation: { method: "POST", path: "/api/annotations" },
  list_annotations: { method: "GET", path: "/api/annotations" },
  update_annotation: { method: "PATCH", path: (p) => `/api/annotations/${p.id}` },
  annotation_feedback: { method: "POST", path: "/api/annotation-feedback" },
  reader_note: { method: "POST", path: "/api/reader-note" },
  list_reader_notes: { method: "GET", path: "/api/reader-notes" },
  reader_summary: { method: "GET", path: "/api/reader-summary" },
};

async function httpCommand(command: string, payload: Record<string, unknown>): Promise<unknown> {
  const route = ROUTES[command];
  if (!route) throw new Error(`unknown command: ${command}`);

  const base = RAILWAY_URL!.replace(/\/+$/, "");
  const urlPath = typeof route.path === "function" ? route.path(payload) : route.path;

  if (route.method === "GET") {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(payload)) {
      if (v !== undefined && v !== null) params.set(k, String(v));
    }
    const qs = params.toString();
    const url = `${base}${urlPath}${qs ? `?${qs}` : ""}`;
    const res = await fetch(url);
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Railway ${command} failed (${res.status}): ${body}`);
    }
    return res.json();
  }

  const res = await fetch(`${base}${urlPath}`, {
    method: route.method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Railway ${command} failed (${res.status}): ${body}`);
  }
  return res.json();
}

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
        if (id !== undefined && pending.has(id)) {
          const resolve = pending.get(id)!;
          pending.delete(id);
          resolve(parsed);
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
  if (process.env.VERCEL && !RAILWAY_URL) {
    throw new Error("Cognee worker not available in serverless. Run the Python backend separately and update API routes to point to its URL.");
  }

  if (RAILWAY_URL) {
    return httpCommand(command, payload);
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
