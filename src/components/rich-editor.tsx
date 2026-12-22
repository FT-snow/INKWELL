"use client";

import { useEditor, useEditorState, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Heading1, Heading2, Heading3,
  List, ListOrdered, Quote, Undo, Redo, type LucideIcon,
} from "lucide-react";

type Tool = { label: string; icon: LucideIcon; run: (e: Editor) => void; active?: (e: Editor) => boolean; enabled?: (e: Editor) => boolean };

const heading = (level: 1 | 2 | 3, icon: LucideIcon): Tool => ({
  label: `Heading ${level}`,
  icon,
  run: (e) => e.chain().focus().toggleHeading({ level }).run(),
  active: (e) => e.isActive("heading", { level }),
});

const TOOLS: Tool[][] = [
  [
    { label: "Bold", icon: Bold, run: (e) => e.chain().focus().toggleBold().run(), active: (e) => e.isActive("bold") },
    { label: "Italic", icon: Italic, run: (e) => e.chain().focus().toggleItalic().run(), active: (e) => e.isActive("italic") },
    { label: "Underline", icon: UnderlineIcon, run: (e) => e.chain().focus().toggleUnderline().run(), active: (e) => e.isActive("underline") },
    { label: "Strikethrough", icon: Strikethrough, run: (e) => e.chain().focus().toggleStrike().run(), active: (e) => e.isActive("strike") },
  ],
  [heading(1, Heading1), heading(2, Heading2), heading(3, Heading3)],
  [
    { label: "Bulleted list", icon: List, run: (e) => e.chain().focus().toggleBulletList().run(), active: (e) => e.isActive("bulletList") },
    { label: "Numbered list", icon: ListOrdered, run: (e) => e.chain().focus().toggleOrderedList().run(), active: (e) => e.isActive("orderedList") },
    { label: "Quote", icon: Quote, run: (e) => e.chain().focus().toggleBlockquote().run(), active: (e) => e.isActive("blockquote") },
  ],
  [
    { label: "Undo", icon: Undo, run: (e) => e.chain().focus().undo().run(), enabled: (e) => e.can().undo() },
    { label: "Redo", icon: Redo, run: (e) => e.chain().focus().redo().run(), enabled: (e) => e.can().redo() },
  ],
];

function Toolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      TOOLS.flat().map((tool) => (tool.active?.(e) ? "active" : tool.enabled && !tool.enabled(e) ? "disabled" : "")),
  });
  const flat = TOOLS.flat();

  return (
    <div role="group" aria-label="Formatting" className="flex flex-wrap items-center gap-x-3 border-y border-paper-line py-1">
      {TOOLS.map((group, g) => (
        <div key={g} className="flex">
          {group.map((tool) => {
            const status = state[flat.indexOf(tool)];
            const Icon = tool.icon;
            return (
              <button
                key={tool.label}
                type="button"
                title={tool.label}
                aria-label={tool.label}
                aria-pressed={tool.active ? status === "active" : undefined}
                disabled={status === "disabled"}
                onClick={() => tool.run(editor)}
                className="flex size-10 items-center justify-center rounded-control text-ink transition-colors hover:bg-paper-line disabled:text-ink-muted/60 disabled:hover:bg-transparent aria-pressed:bg-ink aria-pressed:text-paper"
              >
                <Icon aria-hidden size={18} />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function RichEditor({
  value,
  onChange,
  placeholder = "",
  labelledBy,
}: {
  value: string;
  onChange: (html: string, text: string) => void;
  placeholder?: string;
  labelledBy: string;
}) {
  const editor = useEditor({
    immediatelyRender: true,
    extensions: [StarterKit.configure({ heading: { levels: [1, 2, 3] }, underline: false }), Underline],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML(), editor.getText({ blockSeparator: "\n\n" })),
    editorProps: {
      attributes: ({ doc }) => ({
        role: "textbox",
        "aria-multiline": "true",
        "aria-labelledby": labelledBy,
        "data-empty": String(doc.childCount === 1 && doc.firstChild?.type.name === "paragraph" && doc.firstChild.content.size === 0),
      }),
    },
  });

  if (!editor) return null;

  return (
    <div>
      <Toolbar editor={editor} />
      <EditorContent
        editor={editor}
        className="manuscript pt-6"
        style={{ "--manuscript-placeholder": JSON.stringify(placeholder) } as React.CSSProperties}
      />
    </div>
  );
}
