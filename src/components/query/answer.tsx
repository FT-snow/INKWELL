function inline(text: string) {
  return text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}

/** Renders the paragraphs, lists and bold text the model tends to return. */
export default function Answer({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  let open = false;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) {
      open = false;
      continue;
    }
    const item = /^(?:[-*•]|\d+[.)])\s+/.exec(line);
    const content = item ? line.slice(item[0].length) : line.replace(/^#+\s*/, "");
    const last = blocks.at(-1);
    if (open && last && last.list === Boolean(item)) last.lines.push(content);
    else blocks.push({ list: Boolean(item), lines: [content] });
    open = true;
  }

  return (
    <div className="max-w-[64ch] space-y-4 font-serif text-[1.125rem] leading-[1.65]">
      {blocks.map((block, i) =>
        block.list ? (
          <ul key={i} className="list-disc space-y-1.5 pl-5">
            {block.lines.map((line, j) => <li key={j}>{inline(line)}</li>)}
          </ul>
        ) : (
          <p key={i}>{inline(block.lines.join(" "))}</p>
        ),
      )}
    </div>
  );
}
