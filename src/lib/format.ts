export function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}

export function formatValue(v: unknown): string {
  if (v === null || v === undefined || v === "") return "not recorded";
  if (Array.isArray(v)) return v.map(formatValue).join(", ");
  if (typeof v === "object") {
    return Object.entries(v).map(([k, x]) => `${humanize(k)}: ${formatValue(x)}`).join("; ");
  }
  return String(v);
}

/** Attribute keys arrive as `ruled_by`. */
export function humanize(key: string) {
  const words = key.replace(/_/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function formatDate(iso: string) {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
}

/** The backend records chapters added without a name under "default". */
export function authorName(id?: string | null) {
  return !id || id === "default" || id === "unknown" ? "Unnamed author" : id;
}

export function chapterSpan(first: number, last: number) {
  return first === last ? `Chapter ${first}` : `Chapters ${first} to ${last}`;
}
