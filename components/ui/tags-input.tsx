"use client";
// Adapted from UI Layouts (https://www.ui-layouts.com/components/tags-input), MIT License.

import { type KeyboardEvent, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface TagsInputProps {
  tags: string[];
  /** Saves typed text, replacing `previous` when a tag was edited. Returns false if it is not valid. */
  onSave: (text: string, previous?: string) => boolean;
  onRemove: (tag: string) => void;
  /** How a tag is shown, if that differs from its value. */
  format?: (tag: string) => string;
  /** Accessible name of the box where new tags are typed. */
  label: string;
  describedBy?: string;
  className?: string;
}

export function TagsInput({
  tags,
  onSave,
  onRemove,
  format = (tag) => tag,
  label,
  describedBy,
  className,
}: TagsInputProps) {
  const [input, setInput] = useState("");
  const [editing, setEditing] = useState<{ tag: string; text: string } | null>(null);
  const isEditing = useRef(false);

  function add(text: string) {
    if (onSave(text)) setInput("");
  }

  function startEditing(tag: string) {
    isEditing.current = true;
    setEditing({ tag, text: format(tag) });
  }

  // The ref stops the blur that follows Enter or Escape from saving again.
  function finishEditing(save: boolean) {
    if (!editing || !isEditing.current) return;
    isEditing.current = false;
    if (save && editing.text.trim()) onSave(editing.text, editing.tag);
    setEditing(null);
  }

  function handleEditKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" && event.key !== "Escape") return;
    event.preventDefault();
    finishEditing(event.key === "Enter");
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-background p-2",
        className,
      )}
    >
      {tags.map((tag) =>
        editing?.tag === tag ? (
          <input
            key={tag}
            autoFocus
            aria-label={`Edit ${format(tag)}`}
            value={editing.text}
            onChange={(event) => setEditing({ tag, text: event.target.value })}
            onKeyDown={handleEditKey}
            onBlur={() => finishEditing(true)}
            className="h-7 rounded-md border border-accent bg-surface px-2 text-base outline-none md:text-xs"
            style={{ width: `${editing.text.length + 4}ch` }}
          />
        ) : (
          <span
            key={tag}
            className="flex h-7 items-center rounded-md border border-border bg-surface text-xs hover:border-accent"
          >
            <button
              type="button"
              aria-label={`Edit ${format(tag)}`}
              className="h-full cursor-text pl-2"
              onClick={() => startEditing(tag)}
            >
              {format(tag)}
            </button>
            <button
              type="button"
              aria-label={`Remove ${format(tag)}`}
              className="h-full px-2 text-muted hover:text-foreground"
              onClick={() => onRemove(tag)}
            >
              ×
            </button>
          </span>
        ),
      )}
      <form
        className="flex min-w-44 flex-1 items-center gap-1.5"
        onSubmit={(event) => {
          event.preventDefault();
          add(input);
        }}
      >
        <input
          aria-label={label}
          aria-describedby={describedBy}
          value={input}
          onChange={(event) => {
            const text = event.target.value;
            setInput(text);
            if (text.includes(",") && text.replace(/,/g, "").trim()) add(text);
          }}
          placeholder="Add a word"
          className="h-7 min-w-0 flex-1 bg-transparent px-1 text-base outline-none placeholder:text-muted md:text-xs"
        />
        <button
          type="submit"
          className="h-7 rounded-md border border-border bg-surface px-3 text-xs font-medium hover:border-accent"
        >
          Add
        </button>
      </form>
    </div>
  );
}
