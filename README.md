![INKWELL](https://img.shields.io/badge/INKWELL-151515.svg?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgdmlld0JveD0iMCAwIDQwIDQwIj48cGF0aCBkPSJNMjAgM2wxNyA5djE2bC0xNyA5LTE3LTlWMTJ6IiBmaWxsPSIjZjVhNjIzIi8+PHRleHQgeD0iMjAiIHk9IjI2IiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZm9udC13ZWlnaHQ9ImJvbGQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiMxNTE1MTUiPkk8L3RleHQ+PC9zdmc+)

<p align="center">
  <img src="https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=next.js&logoColor=white" />
  <img src="https://img.shields.io/badge/React_19-61DAFB?style=flat-square&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Python_3.12-3776AB?style=flat-square&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" />
  <img src="https://img.shields.io/badge/Cognee_1.2-6C5CE7?style=flat-square&logo=graphql&logoColor=white" />
  <img src="https://img.shields.io/badge/OpenRouter-FF6B6B?style=flat-square&logo=openai&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwind-css&logoColor=white" />
  <img src="https://img.shields.io/badge/Framer_Motion-0055FF?style=flat-square&logo=framer&logoColor=white" />
  <img src="https://img.shields.io/badge/Railway-0B0D0E?style=flat-square&logo=railway&logoColor=white" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" />
</p>

<p align="center">
  <em>Cognee remembers your story better than you do.</em>
  <br/>
  <strong>INKWELL</strong> — a self-hosted story memory engine for fiction writers.
  <br/><br/>
  <a href="https://inkwell-neon.vercel.app/" target="_blank"><strong>🌐 Live Demo</strong></a>
  ·
  <a href="#features"><strong>Features</strong></a>
  ·
  <a href="#quickstart"><strong>Quickstart</strong></a>
  ·
  <a href="#architecture"><strong>Architecture</strong></a>
  ·
  <a href="#deployment"><strong>Deployment</strong></a>
</p>

---

## Features

### 🧠 Story Brain
Every chapter you write gets ingested into a **Cognee-powered knowledge graph**. Characters, locations, objects, rules — all extracted automatically with rich attributes and aliases.

### 🔍 Query Your Story in Plain English
> _"What do we know about Bran Stark?"_
> _"List all unresolved plot threads."_
> _"Describe the world and its rules."_

Get instant answers synthesized from everything you've written.

### ⚡ Contradiction Detection
Missed that a character's eye color changed between chapters? INKWELL catches it — with **confidence scoring** and **provenance tracking** so you know exactly where the discrepancy came from.

### 🧵 Narrative Thread Map
Visualize every plot thread across your story — **Gantt timeline**, **tension map**, **character arc browser**, and an interactive **relationship graph** of your entire story universe.

### 🔀 What-If Engine
> _"What if Arya joined the Night's Watch?"_

Test hypothetical scenarios against your established lore. The engine extracts hypothetical entities, detects new contradictions, and assesses character impacts with a risk level.

### 👥 Multi-Author Collaboration
Works for solo writers, co-authors, beta readers, and editors. Every entity, thread, and contradiction is **provenance-tracked** to the author who established it.

### 📝 Reader Notes + Annotations
Beta readers submit observations. The engine classifies them as:
- **Confirmed** — matches an existing contradiction
- **New Catch** — novel finding, adds to your revision list
- **Misread** — reader missed established info (with citation)

Annotate entities, threads, and contradictions inline. Mark things as addressed or downweight false alarms.

### 📚 Multi-Story Workspace
Switch between stories seamlessly. Create new ones, delete old ones. All data stays scoped and isolated.

---

## Quickstart

### Prerequisites
- **Node.js** 20+ and **Bun** (or npm/pnpm)
- **Python** 3.12+
- An **OpenRouter** API key (or any OpenAI-compatible endpoint)

### 1. Clone & Install

```bash
git clone https://github.com/FT-snow/INKWELL.git
cd INKWELL
bun install
python3 -m venv .venv && source .venv/bin/activate
pip install cognee httpx
```

### 2. Configure

```bash
cp .env.example .env.local  # not provided, create your own:
```

```env
LLM_PROVIDER=openai
LLM_MODEL=openai/gpt-oss-120b
LLM_ENDPOINT=https://openrouter.ai/api/v1
LLM_API_KEY=sk-or-v1-your-key-here
COGNEE_DISABLE_ACCESS_CONTROL=true
COGNEE_SKIP_CONNECTION_TEST=true
```

### 3. Run

```bash
# Terminal 1 — Backend
uvicorn backend.server:app --reload --port 8080

# Terminal 2 — Frontend
bun dev
```

Open **http://localhost:3000** and start writing.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         VERCEL (Frontend)                       │
│  ┌───────────┐  ┌────────────┐  ┌──────────┐  ┌─────────────┐ │
│  │ Ingest    │  │ Story Atlas│  │ Query    │  │ Reader      │ │
│  │ Page      │  │ (Timeline, │  │ Page     │  │ Notes       │ │
│  │ (TipTap)  │  │  Tension,  │  │ (Ask +   │  │ +Annotations│ │
│  │           │  │  Char Arc, │  │  What-If)│  │ Page        │ │
│  └─────┬─────┘  └─────┬──────┘  └────┬─────┘  └──────┬──────┘ │
│        │              │              │               │         │
│  ┌─────┴──────────────┴──────────────┴───────────────┴──────┐ │
│  │              Next.js API Routes (src/app/api/)           │ │
│  │              → Proxy to Railway backend                  │ │
│  └───────────────────────────┬──────────────────────────────┘ │
└──────────────────────────────┼─────────────────────────────────┘
                               │ HTTP
┌──────────────────────────────┼─────────────────────────────────┐
│                      RAILWAY (Backend)                         │
│  ┌───────────────────────────┴──────────────────────────────┐  │
│  │                    FastAPI Server                         │  │
│  │  GET /health  POST /api/ingest  POST /api/query          │  │
│  │  POST /api/what-if  POST /api/reader-note  GET /history  │  │
│  │  POST /api/annotations  POST /api/archive  ...           │  │
│  └───────────────────────────┬──────────────────────────────┘  │
│                              │                                  │
│  ┌───────────────────────────┴──────────────────────────────┐  │
│  │                 Cognee Worker (Engine)                    │  │
│  │  ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌────────┐  │  │
│  │  │ Entity   │  │ Thread    │  │ Contra-  │  │ What-  │  │  │
│  │  │Extraction│  │ Analysis  │  │diction   │  │ If     │  │  │
│  │  │          │  │           │  │Detection │  │Engine  │  │  │
│  │  └────┬─────┘  └─────┬─────┘  └────┬─────┘  └───┬────┘  │  │
│  │       └──────────────┴──────────────┴────────────┘       │  │
│  │                         │                                 │  │
│  │              ┌──────────┴──────────┐                     │  │
│  │              │  OpenRouter / LLM   │                     │  │
│  │              │  (gpt-oss-120b)     │                     │  │
│  │              └─────────────────────┘                     │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │   Persistence Layer                                       │   │
│  │   ┌─────────────────┐  ┌──────────────────────────────┐  │   │
│  │   │ Cognee Graph DB │  │ .inkwell_history.json (JSON)  │  │   │
│  │   │ (Vector Store)  │  │ (Chapters, Entities, Threads) │  │   │
│  │   └─────────────────┘  └──────────────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
```

### Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | Next.js 16, React 19, Tailwind CSS 4, Framer Motion | UI, routing, animations |
| **Editor** | TipTap (ProseMirror) | Rich text chapter editing |
| **Backend** | FastAPI + Python 3.12 | REST API server |
| **Engine** | Cognee 1.2 | Knowledge graph + LLM orchestration |
| **LLM** | OpenRouter (gpt-oss-120b) | Entity extraction, contradictions, queries |
| **Frontend Host** | Vercel | Next.js serverless deployment |
| **Backend Host** | Railway | Docker-based Python deployment |

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ingest` | Ingest a chapter (triggers entity extraction, thread analysis, contradiction detection) |
| `POST` | `/api/query` | Ask a question about the story |
| `POST` | `/api/query-author` | Query what a specific author established about an entity |
| `POST` | `/api/query-disagreement` | Find contradictions between two authors |
| `POST` | `/api/what-if` | Analyze a hypothetical scenario |
| `POST` | `/api/reader-note` | Submit a reader observation for classification |
| `POST` | `/api/annotations` | Add an annotation to an entity/thread/contradiction |
| `POST` | `/api/archive` | Archive (soft-delete) a thread or entity |
| `GET` | `/api/history` | Full story history |
| `GET` | `/api/stories` | List all stories |
| `GET` | `/api/threads` | List narrative threads |
| `GET` | `/health` | Backend health check |

---

## Deployment

### Railway (Backend)

The backend is a Dockerized FastAPI app:

```bash
# Deploy via Railway CLI or GitHub integration
railway up
```

Key environment variables:

| Variable | Description |
|----------|-------------|
| `LLM_API_KEY` | OpenRouter API key |
| `LLM_ENDPOINT` | `https://openrouter.ai/api/v1` |
| `LLM_MODEL` | `openai/gpt-oss-120b` |
| `LLM_PROVIDER` | `openai` |
| `COGNEE_DISABLE_ACCESS_CONTROL` | `true` |
| `COGNEE_SKIP_CONNECTION_TEST` | `true` |
| `RAILWAY_URL` | Used by frontend proxy |

### Vercel (Frontend)

```bash
# Deploy via Vercel CLI or GitHub integration
vercel --prod
```

Set `RAILWAY_URL` to your Railway backend URL in Vercel environment variables.

---

## Development

```bash
# Frontend
bun dev                    # http://localhost:3000

# Backend (Python)
uvicorn backend.server:app --reload --port 8080

# Seed demo data
python3 backend/seed_data.py
```

---

## License

MIT

---

<p align="center">
  <sub>Built with ❤️ by writers, for writers.</sub>
  <br/>
  <sub>INKWELL — because your story deserves to be remembered.</sub>
</p>
