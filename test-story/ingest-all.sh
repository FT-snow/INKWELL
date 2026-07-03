#!/usr/bin/env bash
set -e

HOST="http://localhost:3000"
CHAPTERS="$(dirname "$0")/chapters.json"

echo "Ingesting $(jq length "$CHAPTERS") chapters..."

for i in $(seq 0 $(($(jq length "$CHAPTERS") - 1))); do
  id=$(jq -r ".[$i].chapter_id" "$CHAPTERS")
  title=$(jq -r ".[$i].title" "$CHAPTERS")
  text=$(jq -r ".[$i].text" "$CHAPTERS")

  echo ""
  echo "--- Chapter $id: $title ---"

  curl -s -X POST "$HOST/api/ingest" \
    -H "Content-Type: application/json" \
    -d "$(jq -n --argjson id "$id" --arg title "$title" --arg text "$text" \
      '{chapter_id: $id, text: $text, title: $title}')" \
    | jq '{status: .status, contradictions: (.review.contradictions | length), new_threads: (.review.new_threads | length), new_entities: (.review.new_entities | length)}'

  echo ""
  sleep 2
done

echo ""
echo "=== Done ==="
echo ""
echo "Query examples:"
echo "curl -s $HOST/api/query -H 'Content-Type: application/json' -d '{\"question\": \"Describe Mira Voss\"}' | jq .answer"
