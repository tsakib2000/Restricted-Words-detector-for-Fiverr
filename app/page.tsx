"use client";

import { useMemo, useState } from "react";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
} from "@/components/ui/accordion";
import { BorderBeam } from "@/components/ui/border-beam";
import { DotPattern } from "@/components/ui/dot-pattern";
import { MagicCard } from "@/components/ui/magic-card";
import { NumberTicker } from "@/components/ui/number-ticker";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { TagsInput } from "@/components/ui/tags-input";
import { copyText } from "@/lib/copyText";
import { removeBold } from "@/lib/removeBold";
import { removeQuoteMarks } from "@/lib/removeQuoteMarks";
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
  "min-h-44 p-3 text-base leading-relaxed wrap-anywhere whitespace-pre-wrap md:min-h-60 md:text-sm lg:min-h-80 lg:p-4 lg:text-base";
const quietButton =
  "rounded-md px-2 py-1 text-xs text-muted hover:text-foreground disabled:opacity-50";

export default function Home() {
  const [message, setMessage] = useState("");
  const [plainText, setPlainText] = useState(true);
  const [unquote, setUnquote] = useState(true);
  const [words, setWords] = useWordList();
  const [wordError, setWordError] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");

  const segments = useMemo(() => {
    let text = message;
    if (unquote) text = removeQuoteMarks(text);
    if (plainText) text = removeBold(text);
    return rewriteSegments(text, words);
  }, [message, unquote, plainText, words]);
  const changed = segments.filter((segment) => segment.changed).length;

  async function copy() {
    const copied = await copyText(segments.map((s) => s.text).join(""));
    setCopyState(copied ? "copied" : "failed");
    setTimeout(() => setCopyState("idle"), 2000);
  }

  function saveWords(text: string, previous?: string) {
    const entries = new Map<string, string>();
    for (const part of text.split(",")) {
      const entry = normalizeEntry(part);
      if (entry) entries.set(wordKey(entry), entry);
    }
    if (entries.size === 0) {
      setWordError("Enter a word with at least two characters.");
      return false;
    }
    // Saving a word that is already listed replaces it, so its split can be changed.
    const kept = words.flatMap((word) => {
      if (word === previous) return [...entries.values()];
      return entries.has(wordKey(word)) ? [] : [word];
    });
    setWords(previous ? kept : [...kept, ...entries.values()]);
    setWordError("");
    return true;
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

      <main className="relative mx-auto grid max-w-[1520px] gap-3 px-4 py-6 lg:gap-5 lg:px-8">
        <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-lg font-semibold tracking-tight">Message Rewriter</h1>
          <p className="text-sm text-muted">Restricted words get a dash, like pay-ment.</p>
        </header>

        <div className="grid gap-3 md:grid-cols-2 lg:gap-5">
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
            <div className="flex min-h-10 flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-border px-3 py-2 text-xs">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  className="size-3.5 accent-accent"
                  checked={plainText}
                  onChange={(event) => setPlainText(event.target.checked)}
                />
                Change bold text to normal
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  className="size-3.5 accent-accent"
                  checked={unquote}
                  onChange={(event) => setUnquote(event.target.checked)}
                />
                Remove {">"} at the start of lines
              </label>
            </div>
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
          <Accordion defaultValue="words">
            <AccordionItem value="words" className="mb-0 rounded-none border-0">
              <AccordionHeader className="h-11 px-3 py-0 text-sm font-medium text-foreground hover:bg-transparent hover:text-foreground data-active:bg-transparent data-active:text-foreground dark:data-active:bg-transparent dark:data-active:text-foreground [&_svg]:size-4 [&_svg]:text-muted focus-visible:-outline-offset-2">
                <span>
                  Restricted words <span className="font-normal text-muted">{words.length}</span>
                </span>
              </AccordionHeader>
              <AccordionPanel
                className="bg-transparent px-0 text-foreground data-active:bg-transparent dark:bg-transparent dark:text-foreground dark:data-active:bg-transparent"
                articleClassName="border-t border-border p-3"
              >
                <TagsInput
                  tags={words}
                  onSave={saveWords}
                  onRemove={(word) => setWords(words.filter((other) => other !== word))}
                  format={splitEntry}
                  label="Add a restricted word"
                  describedBy="word-help"
                />
                <div className="flex items-center justify-between gap-3">
                  <p
                    id="word-help"
                    className="text-xs text-muted"
                    role={wordError ? "alert" : undefined}
                  >
                    {wordError ||
                      "Click a word to move its dash. Add several at once with commas. Saved in this browser."}
                  </p>
                  <button
                    type="button"
                    className={`${quietButton} shrink-0`}
                    onClick={() => {
                      if (window.confirm("Replace your list with the starter list?")) setWords(DEFAULT_WORDS);
                    }}
                  >
                    Reset list
                  </button>
                </div>
              </AccordionPanel>
            </AccordionItem>
          </Accordion>
        </MagicCard>
      </main>
    </div>
  );
}
