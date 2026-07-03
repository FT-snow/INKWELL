from pydantic import BaseModel
from typing import Optional, Any, Literal
from datetime import datetime


class Author(BaseModel):
    name: str
    role: Literal["writer", "editor", "beta_reader", "gm", "player"] = "writer"
    joined_at: str = ""


class Chapter(BaseModel):
    chapter_id: int
    title: Optional[str] = None
    raw_text: str
    ingested_at: datetime = None
    author_id: str = "default"
    story_name: str = "inkwell"


class EntityAttribute(BaseModel):
    key: str
    value: Any
    author_id: str
    chapter_id: int


class Entity(BaseModel):
    name: str
    aliases: list[str] = []
    type: Literal["character", "location", "object", "rule"]
    attributes: dict[str, Any] = {}
    attribute_provenance: list[EntityAttribute] = []
    first_appearance: int
    last_mentioned: int
    status: str = "active"


class Thread(BaseModel):
    description: str
    chapter_introduced: int
    status: Literal["open", "resolved", "archived"] = "open"
    last_touched: int
    urgency_score: float = 0.0


class Contradiction(BaseModel):
    entity_name: str
    attribute_key: str
    previous_value: Any
    new_value: Any
    previous_chapter: int
    new_chapter: int
    previous_author: str = "unknown"
    new_author: str = "unknown"
    is_cross_author: bool = False
    confidence: float
    justification: str
    is_error: bool


class Annotation(BaseModel):
    id: str = ""
    target_type: Literal["entity", "thread", "contradiction"]
    target_id: str
    author_id: str
    text: str
    created_at: str = ""
    status: Literal["open", "addressed"] = "open"


class ReviewSummary(BaseModel):
    chapter_id: int
    contradictions: list[Contradiction] = []
    new_entities: list[Entity] = []
    updated_entities: list[Entity] = []
    stale_threads: list[Thread] = []
    new_threads: list[Thread] = []
    resolved_threads: list[Thread] = []


class ReaderNote(BaseModel):
    id: str = ""
    reader_id: str
    raw_text: str
    classification: Literal["confirmed", "new", "misread"] = "confirmed"
    linked_entity: Optional[str] = None
    linked_thread: Optional[str] = None
    created_at: str = ""
    response: str = ""
