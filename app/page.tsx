"use client";

import { type FormEvent, useMemo, useState } from "react";
import { BorderBeam } from "@/components/ui/border-beam";
import { DotPattern } from "@/components/ui/dot-pattern";
import { MagicCard } from "@/components/ui/magic-card";
import { NumberTicker } from "@/components/ui/number-ticker";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { copyText } from "@/lib/copyText";
import { removeBold } from "@/lib/removeBold";
import { normalizeEntry, rewriteSegments, splitEntry, wordKey } from "@/lib/rewriter";
import { useWordList } from "@/lib/useWordList";
import { DEFAULT_WORDS } from "@/lib/words";

// Cards sit on the lighter surface colour and glow green under the pointer.
const card = {
  className: "rounded-xl [--color-background:var(--surface)]",
  gradientFrom: "var(--accent)",
  gradientTo: "var(--border)",
  gradientColor: "var(--mark)",
  gradientOpacity: 0.25,
};
const bar = "flex h-11 items-center justify-between gap-3 border-b border-border px-3";
// Both message cards grow with their text and stay the same height.
const messageCard = {
  ...card,
  className: `${card.className} h-full [&>div:last-child]:flex [&>div:last-child]:h-full [&>div:last-child]:flex-col`,
};
const messageText =
  "min-h-44 p-3 text-base leading-relaxed wrap-anywhere whitespace-pre-wrap md:min-h-60 md:text-sm";
const quietButton =
  "rounded-md px-2 py-1 text-xs text-muted hover:text-foreground disabled:opacity-50";

export default function Home() {
  const [message, setMessage] = useState("");
  const [plainText, setPlainText] = useState(true);
  const [words, setWords] = useWordList();
  const [newWord, setNewWord] = useState("");
  const [wordError, setWordError] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const segments = useMemo(
    () => rewriteSegments(plainText ? removeBold(message) : message, words),
    [message, plainText, words],
  );
  const changed = segments.filter((segment) => segment.changed).length;

  async function copy() {
    const copied = await copyText(segments.map((s) => s.text).join(""));
    setCopyState(copied ? "copied" : "failed");
    setTimeout(() => setCopyState("idle"), 2000);
  }

  function addWord(event: FormEvent) {
    event.preventDefault();
    const entry = normalizeEntry(newWord);
    if (!entry) {
      setWordError("Enter a word with at least two characters.");
      return;
    }
    // Adding a word again replaces it, so its split can be changed.
    const others = words.filter((word) => wordKey(word) !== wordKey(entry));
    setWords([entry, ...others]);
    setNewWord("");
    setWordError("");
  }

  return (
    <div className="relative min-h-dvh">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden" aria-hidden="true">
        <DotPattern
          width={20}
          height={20}
          className="text-muted/40 mask-[linear-gradient(to_bottom,black,transparent)]"
        />
      </div>

      <main className="relative mx-auto grid max-w-4xl gap-3 px-4 py-6">
        <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-lg font-semibold tracking-tight">Message Rewriter</h1>
          <p className="text-sm text-muted">Restricted words get a dash, like pay-ment.</p>
        </header>

        <div className="grid gap-3 md:grid-cols-2">
          <MagicCard {...messageCard}>
            <div className={bar}>
              <label htmlFor="message" className="text-sm font-medium">
                Your message
              </label>
              <button
                type="button"
                className={quietButton}
                onClick={() => setMessage("")}
                disabled={!message}
              >
                Clear
              </button>
            </div>
            {/* The hidden copy of the text makes the textarea as tall as the message. */}
            <div className="grid flex-1">
              <div aria-hidden="true" className={`${messageText} invisible col-start-1 row-start-1`}>
                {`${message}\n`}
              </div>
              <textarea
                id="message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Type or paste your message here"
                className={`${messageText} col-start-1 row-start-1 w-full resize-none overflow-hidden outline-none placeholder:text-muted`}
              />
            </div>
            <label className="flex h-10 cursor-pointer items-center gap-2 border-t border-border px-3 text-xs">
              <input
                type="checkbox"
                className="size-3.5 accent-accent"
                checked={plainText}
                onChange={(event) => setPlainText(event.target.checked)}
              />
              Change bold text to normal
            </label>
          </MagicCard>

          <section className="relative rounded-xl" aria-labelledby="result-title">
            <MagicCard {...messageCard}>
              <div className={bar}>
                <h2 id="result-title" className="text-sm font-medium">
                  Rewritten
                </h2>
                <ShimmerButton
                  type="button"
                  onClick={copy}
                  disabled={!message}
                  background="var(--accent)"
                  borderRadius="6px"
                  className="px-3 py-1 text-xs font-medium text-on-accent disabled:cursor-default disabled:opacity-50"
                >
                  <span aria-live="polite">
                    {copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy"}
                  </span>
                </ShimmerButton>
              </div>
              <div className={`${messageText} flex-1`}>
                {message ? (
                  segments.map((segment, index) =>
                    segment.changed ? (
                      <mark key={index} className="rounded-sm bg-mark text-inherit">
                        {segment.text}
                      </mark>
                    ) : (
                      segment.text
                    ),
                  )
                ) : (
                  <span className="text-muted">The rewritten message appears here</span>
                )}
              </div>
              <p className="flex h-10 items-center gap-1 border-t border-border px-3 text-xs text-muted">
                <NumberTicker value={changed} className="tracking-normal text-foreground dark:text-foreground" />
                {changed === 1 ? "word" : "words"} changed
              </p>
            </MagicCard>
            {changed > 0 && (
              <BorderBeam size={80} duration={8} colorFrom="var(--accent)" colorTo="var(--mark)" />
            )}
          </section>
        </div>

        <MagicCard {...card}>
          <div className={bar}>
            <h2 className="text-sm font-medium whitespace-nowrap">
              Restricted words <span className="font-normal text-muted">{words.length}</span>
            </h2>
            <button
              type="button"
              className={quietButton}
              onClick={() => {
                if (window.confirm("Replace your list with the starter list?")) setWords(DEFAULT_WORDS);
              }}
            >
              Reset list
            </button>
          </div>
          <div className="grid gap-2 p-3">
            <form className="flex gap-2" onSubmit={addWord}>
              <input
                aria-label="Add a restricted word"
                aria-describedby="word-help"
                value={newWord}
                onChange={(event) => setNewWord(event.target.value)}
                placeholder="Add a word"
                className="h-8 w-44 rounded-md border border-border bg-background px-2.5 text-base placeholder:text-muted md:text-xs"
              />
              <button
                type="submit"
                className="h-8 rounded-md border border-border px-3 text-xs font-medium hover:border-accent"
              >
                Add
              </button>
            </form>
            <p id="word-help" className="text-xs text-muted" role={wordError ? "alert" : undefined}>
              {wordError || "Type a dash to choose where it splits (pay-ment). Your list is saved in this browser."}
            </p>
            <ul className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
              {words.map((word) => (
                <li
                  key={word}
                  className="flex h-6 items-center rounded-md border border-border bg-background pl-2 text-xs"
                >
                  {splitEntry(word)}
                  <button
                    type="button"
                    className="h-full px-1.5 text-muted hover:text-foreground focus-visible:-outline-offset-2"
                    aria-label={`Remove ${wordKey(word)}`}
                    onClick={() => setWords(words.filter((other) => other !== word))}
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </MagicCard>
      </main>
    </div>
  );
}
