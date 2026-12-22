import Annotations from "@/components/annotations";
import { authorName, formatValue, humanize } from "@/lib/format";
import type { Contradiction } from "@/lib/types";

function Version({ chapter, author, value }: { chapter: number; author?: string; value: unknown }) {
  return (
    <div className="rounded-control bg-raised px-4 py-3">
      <p className="text-ui text-muted">
        {chapter > 0 ? `Chapter ${chapter}` : "Before"}
        {author && `, ${author}`}
      </p>
      <p className="mt-0.5 text-base [overflow-wrap:anywhere]">{formatValue(value)}</p>
    </div>
  );
}

/** Both versions side by side, so the writer can judge without going back to the chapters. */
export default function ContradictionCard({ item: c }: { item: Contradiction }) {
  return (
    <li className="rounded-panel bg-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="text-section font-semibold">
          {c.entity_name}
          {c.attribute_key && `: ${humanize(c.attribute_key).toLowerCase()}`}
        </h3>
        <p className={`text-ui ${c.is_error ? "text-alert" : "text-muted"}`}>
          {c.is_error ? "Likely a mistake" : "May be intended"}, {Math.round(c.confidence * 100)}% sure
        </p>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <Version chapter={c.previous_chapter} author={c.is_cross_author ? authorName(c.previous_author) : undefined} value={c.previous_value} />
        <Version chapter={c.new_chapter} author={c.is_cross_author ? authorName(c.new_author) : undefined} value={c.new_value} />
      </div>
      {c.justification && <p className="mt-3 max-w-[70ch] text-base text-muted">{c.justification}</p>}
      <Annotations targetType="contradiction" targetId={`${c.entity_name}:${c.attribute_key}`} />
    </li>
  );
}
