#!/usr/bin/env python3
"""
FastAPI server wrapping cognee_worker handlers for Railway deployment.
Each endpoint maps 1:1 to a cognee_worker command.
"""

import os
import sys
import json
import asyncio
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

sys.path.insert(0, os.path.dirname(__file__))
from cognee_worker import (
    init,
    handle_ingest,
    handle_query,
    handle_archive,
    handle_history,
    handle_what_if,
    handle_stories,
    handle_create_story,
    handle_delete_story,
    handle_query_author,
    handle_query_disagreement,
    handle_create_annotation,
    handle_list_annotations,
    handle_update_annotation,
    handle_annotation_feedback,
    handle_reader_note,
    handle_list_reader_notes,
    handle_reader_summary,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init()
    yield


app = FastAPI(title="INKWELL Cognee API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"status": "ok"}


class IngestRequest(BaseModel):
    chapter_id: int
    title: str | None = None
    raw_text: str
    story_name: str = "inkwell"
    author_id: str = "default"


@app.post("/api/ingest")
async def ingest(req: IngestRequest):
    return await handle_ingest(req.model_dump())


class QueryRequest(BaseModel):
    question: str
    story_name: str | None = None


@app.post("/api/query")
async def query(req: QueryRequest):
    return await handle_query(req.model_dump())


class ArchiveRequest(BaseModel):
    type: str
    name: str


@app.post("/api/archive")
async def archive(req: ArchiveRequest):
    return await handle_archive(req.model_dump())


@app.get("/api/history")
async def history(story_name: str | None = None):
    return await handle_history({"story_name": story_name})


class WhatIfRequest(BaseModel):
    chapter_id: int
    hypothetical_text: str
    story_name: str = "inkwell"
    author_id: str = "default"


@app.post("/api/what-if")
async def what_if(req: WhatIfRequest):
    return await handle_what_if(req.model_dump())


@app.get("/api/stories")
async def stories():
    return await handle_stories()


class CreateStoryRequest(BaseModel):
    name: str


@app.post("/api/stories")
async def create_story(req: CreateStoryRequest):
    return await handle_create_story(req.model_dump())


@app.delete("/api/stories")
async def delete_story(req: CreateStoryRequest):
    return await handle_delete_story(req.model_dump())


class QueryAuthorRequest(BaseModel):
    author_id: str
    entity_name: str | None = None


@app.post("/api/query-author")
async def query_author(req: QueryAuthorRequest):
    return await handle_query_author(req.model_dump())


class QueryDisagreementRequest(BaseModel):
    author_a: str
    author_b: str


@app.post("/api/query-disagreement")
async def query_disagreement(req: QueryDisagreementRequest):
    return await handle_query_disagreement(req.model_dump())


class CreateAnnotationRequest(BaseModel):
    target_type: str
    target_id: str
    author_id: str
    text: str


@app.post("/api/annotations")
async def create_annotation(req: CreateAnnotationRequest):
    return await handle_create_annotation(req.model_dump())


@app.get("/api/annotations")
async def list_annotations(
    target_type: str | None = None,
    target_id: str | None = None,
    author_id: str | None = None,
):
    return await handle_list_annotations({
        "target_type": target_type,
        "target_id": target_id,
        "author_id": author_id,
    })


class UpdateAnnotationRequest(BaseModel):
    id: str
    status: str


@app.patch("/api/annotations/{annotation_id}")
async def update_annotation(annotation_id: str, req: UpdateAnnotationRequest):
    return await handle_update_annotation({"id": annotation_id, "status": req.status})


class AnnotationFeedbackRequest(BaseModel):
    contradiction_key: str
    author_id: str


@app.post("/api/annotation-feedback")
async def annotation_feedback(req: AnnotationFeedbackRequest):
    return await handle_annotation_feedback(req.model_dump())


class ReaderNoteRequest(BaseModel):
    reader_id: str
    raw_text: str


@app.post("/api/reader-note")
async def reader_note(req: ReaderNoteRequest):
    return await handle_reader_note(req.model_dump())


@app.get("/api/reader-notes")
async def list_reader_notes():
    return await handle_list_reader_notes()


@app.get("/api/reader-summary")
async def reader_summary():
    return await handle_reader_summary()


if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8080))
    uvicorn.run(app, host="0.0.0.0", port=port)
