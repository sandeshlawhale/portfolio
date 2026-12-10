"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { 
  Bold, 
  Italic, 
  Underline as UnderlineIcon, 
  List, 
  ListOrdered, 
  Quote, 
  Code, 
  Terminal, 
  Link as LinkIcon, 
  Minus, 
  Undo, 
  Redo, 
  Heading1, 
  Heading2, 
  Heading3
} from "lucide-react";
import { useState } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

function ToolbarButton({
  onClick,
  isActive,
  disabled = false,
  children,
  title,
}: {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-label={title}
      aria-pressed={isActive === undefined ? undefined : isActive}
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer ${
        isActive ? "bg-ink text-bg" : "text-ink-muted hover:bg-surface-2 hover:text-ink"
      } disabled:pointer-events-none disabled:opacity-30`}
    >
      {children}
    </button>
  );
}

const Divider = () => <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-line-2" />;

export default function RichTextEditor({ value, onChange, placeholder = "Write something..." }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: "underline underline-offset-4 cursor-pointer",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "max-w-none min-h-[220px] px-4 py-3 text-base leading-relaxed text-ink outline-none",
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  const [linkUrl, setLinkUrl] = useState("");
  const [popoverOpen, setPopoverOpen] = useState(false);

  const handleOpenChange = (open: boolean) => {
    setPopoverOpen(open);
    if (open && editor) {
      setLinkUrl(editor.getAttributes("link").href || "");
    }
  };

  const saveLink = () => {
    if (!editor) return;

    if (linkUrl === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
    } else {
      editor.chain().focus().extendMarkRange("link").setLink({ href: linkUrl }).run();
    }
    setPopoverOpen(false);
  };

  const removeLink = () => {
    if (!editor) return;
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    setPopoverOpen(false);
  };

  if (!editor) {
    return null;
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-field-line bg-bg transition-colors focus-within:border-signal focus-within:ring-2 focus-within:ring-signal/25">
      {/* Toolbar */}
      <div role="toolbar" aria-label="Formatting" className="no-scrollbar flex items-center gap-0.5 overflow-x-auto border-b border-line bg-surface-2/60 p-1.5">
        <ToolbarButton
          title="Undo"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
        >
          <Undo className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Redo"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
        >
          <Redo className="w-4 h-4" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Bold (Ctrl+B)"
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive("bold")}
        >
          <Bold className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Italic (Ctrl+I)"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive("italic")}
        >
          <Italic className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Underline (Ctrl+U)"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive("underline")}
        >
          <UnderlineIcon className="w-4 h-4" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Heading 1"
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          isActive={editor.isActive("heading", { level: 1 })}
        >
          <Heading1 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 2"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          isActive={editor.isActive("heading", { level: 2 })}
        >
          <Heading2 className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Heading 3"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          isActive={editor.isActive("heading", { level: 3 })}
        >
          <Heading3 className="w-4 h-4" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Bullet List"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive("bulletList")}
        >
          <List className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Numbered List"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive("orderedList")}
        >
          <ListOrdered className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Blockquote"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          isActive={editor.isActive("blockquote")}
        >
          <Quote className="w-4 h-4" />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          title="Inline Code"
          onClick={() => editor.chain().focus().toggleCode().run()}
          isActive={editor.isActive("code")}
        >
          <Code className="w-4 h-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Code Block"
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          isActive={editor.isActive("codeBlock")}
        >
          <Terminal className="w-4 h-4" />
        </ToolbarButton>
        <Popover open={popoverOpen} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <button
              type="button"
              title="Link"
              aria-label="Link"
              aria-pressed={editor.isActive("link")}
              className={`inline-flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                editor.isActive("link") ? "bg-ink text-bg" : "text-ink-muted hover:bg-surface-2 hover:text-ink"
              }`}
            >
              <LinkIcon className="w-4 h-4" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-[min(320px,calc(100vw-24px))] space-y-3 rounded-2xl border border-line-2 bg-surface p-4 text-ink shadow-xl" align="start">
            <div className="space-y-1">
              <h4 className="text-[15px] font-semibold">Link</h4>
              <p className="text-[13px] text-ink-muted">Paste the address for the selected text.</p>
            </div>
            <div className="flex gap-2">
              <Input 
                type="text" 
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                inputMode="url"
                aria-label="Link address"
                className="h-11 rounded-xl border-field-line bg-bg text-base text-ink focus-visible:border-signal focus-visible:ring-signal/25"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    saveLink();
                  }
                }}
              />
            </div>
            <div className="flex gap-2 justify-end">
              {editor.isActive("link") && (
                <button
                  type="button"
                  onClick={removeLink}
                  className="min-h-10 rounded-full px-4 text-sm font-medium text-danger transition-colors hover:bg-danger/10 cursor-pointer"
                >
                  Remove
                </button>
              )}
              <button
                type="button"
                onClick={saveLink}
                className="min-h-10 rounded-full bg-signal px-4 text-sm font-medium text-on-signal transition hover:brightness-110 cursor-pointer"
              >
                Apply
              </button>
            </div>
          </PopoverContent>
        </Popover>
        <ToolbarButton
          title="Horizontal Rule"
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <Minus className="w-4 h-4" />
        </ToolbarButton>
      </div>

      {/* Editor Content Area */}
      <div className="relative">
        <style jsx global>{`
          .ProseMirror p.is-empty::before {
            content: attr(data-placeholder);
            float: left;
            color: var(--ink-muted);
            pointer-events: none;
            height: 0;
          }
          .ProseMirror {
            outline: none;
            min-height: 220px;
          }
          .ProseMirror ul {
            list-style-type: disc;
            padding-left: 1.5rem;
            margin: 0.5rem 0;
          }
          .ProseMirror ol {
            list-style-type: decimal;
            padding-left: 1.5rem;
            margin: 0.5rem 0;
          }
          .ProseMirror blockquote {
            border-left: 3px solid var(--signal);
            padding-left: 1rem;
            color: var(--ink-2);
            font-style: italic;
            margin: 0.8rem 0;
          }
          .ProseMirror code {
            background-color: var(--surface-2);
            color: var(--ink);
            padding: 0.2rem 0.4rem;
            border-radius: 4px;
            font-family: var(--font-geist-mono), monospace;
            font-size: 0.85em;
          }
          .ProseMirror pre {
            background-color: var(--surface);
            color: var(--ink);
            padding: 0.8rem;
            border-radius: 8px;
            font-family: var(--font-geist-mono), monospace;
            overflow-x: auto;
            margin: 0.8rem 0;
            border: 1px solid var(--line);
          }
          .ProseMirror pre code {
            background-color: transparent;
            padding: 0;
            color: inherit;
            font-size: inherit;
          }
          .ProseMirror h1 {
            font-size: 1.8rem;
            font-weight: 700;
            margin-top: 1rem;
            margin-bottom: 0.5rem;
          }
          .ProseMirror h2 {
            font-size: 1.4rem;
            font-weight: 600;
            margin-top: 0.8rem;
            margin-bottom: 0.4rem;
          }
          .ProseMirror h3 {
            font-size: 1.2rem;
            font-weight: 600;
            margin-top: 0.6rem;
            margin-bottom: 0.3rem;
          }
          .ProseMirror hr {
            border: none;
            border-top: 1px solid var(--line-2);
            margin: 1.5rem 0;
          }
          .ProseMirror a {
            color: inherit;
            text-decoration: underline;
            text-underline-offset: 4px;
            cursor: pointer;
          }
        `}</style>
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
