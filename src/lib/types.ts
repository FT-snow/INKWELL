export interface Chapter {
  chapter_id: number;
  title: string;
}

export interface HistoryData {
  chapters: Chapter[];
  entities: Entity[];
  threads: Thread[];
}

export interface Entity {
  name: string;
  aliases: string[];
  type: "character" | "location" | "object" | "rule";
  attributes: Record<string, unknown>;
  first_appearance: number;
  last_mentioned: number;
  status: string;
}

export interface Thread {
  description: string;
  chapter_introduced: number;
  status: "open" | "resolved" | "archived";
  last_touched: number;
  urgency_score: number;
}

export interface Author {
  name: string;
  role: "writer" | "editor" | "beta_reader" | "gm" | "player";
  joined_at: string;
}

export interface Contradiction {
  entity_name: string;
  attribute_key: string;
  previous_value: unknown;
  new_value: unknown;
  previous_chapter: number;
  new_chapter: number;
  previous_author: string;
  new_author: string;
  is_cross_author: boolean;
  confidence: number;
  justification: string;
  is_error: boolean;
}

export interface ReviewSummary {
  chapter_id: number;
  contradictions: Contradiction[];
  new_entities: Entity[];
  updated_entities: Entity[];
  stale_threads: Thread[];
  new_threads: Thread[];
  resolved_threads: Thread[];
}

export interface WhatIfContradiction {
  entity_name: string;
  attribute_key: string;
  existing_value: string;
  hypothetical_value: string;
  type: string;
}

export interface CharacterImpact {
  entity_name: string;
  impact_type: "positive" | "negative" | "neutral";
  description: string;
}

export interface WhatIfResult {
  contradictions: WhatIfContradiction[];
  character_impacts: CharacterImpact[];
  risk_level: "high" | "medium" | "low";
}

export interface ReaderNote {
  id: string;
  reader_id: string;
  raw_text: string;
  classification: "confirmed" | "new" | "misread";
  linked_entity?: string;
  linked_thread?: string;
  created_at: string;
  response: string;
}

export interface ReaderSummary {
  total: number;
  confirmed: number;
  new: number;
  misread: number;
  total_notes?: number;
  by_classification?: Record<string, number>;
}

export interface Annotation {
  id: string;
  target_type: "entity" | "thread" | "contradiction";
  target_id: string;
  author_id: string;
  text: string;
  created_at: string;
  status: "open" | "addressed";
}
