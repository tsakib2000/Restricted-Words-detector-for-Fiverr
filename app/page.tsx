"use client";

import { type FormEvent, useMemo, useState } from "react";
import { copyText } from "@/lib/copyText";
import { removeBold } from "@/lib/removeBold";
import { normalizeEntry, rewriteSegments, splitEntry, wordKey } from "@/lib/rewriter";
import { useWordList } from "@/lib/useWordList";
import { DEFAULT_WORDS } from "@/lib/words";
import styles from "./page.module.css";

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
    <main className={styles.main}>
      <header>
        <h1>Message Rewriter</h1>
        <p className={styles.muted}>
          Paste a message and restricted words get a dash, like pay-ment.
        </p>
      </header>

      <label className={styles.option}>
        <input
          type="checkbox"
          checked={plainText}
          onChange={(event) => setPlainText(event.target.checked)}
        />
        Change bold text to normal
      </label>

      <div className={styles.panes}>
        <section className={styles.pane}>
          <div className={styles.bar}>
            <label htmlFor="message">Your message</label>
            <button type="button" onClick={() => setMessage("")} disabled={!message}>
              Clear
            </button>
          </div>
          <textarea
            id="message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Type or paste your message here"
          />
        </section>

        <section className={styles.pane} aria-labelledby="result-title">
          <div className={styles.bar}>
            <h2 id="result-title">
              Rewritten{" "}
              {message && (
                <span className={styles.muted}>
                  {changed} {changed === 1 ? "word" : "words"} changed
                </span>
              )}
            </h2>
            <button type="button" className={styles.primary} onClick={copy} disabled={!message}>
              <span aria-live="polite">
                {copyState === "copied" ? "Copied" : copyState === "failed" ? "Copy failed" : "Copy"}
              </span>
            </button>
          </div>
          <div className={styles.output}>
            {message ? (
              segments.map((segment, index) =>
                segment.changed ? <mark key={index}>{segment.text}</mark> : segment.text,
              )
            ) : (
              <span className={styles.muted}>The rewritten message appears here</span>
            )}
          </div>
        </section>
      </div>

      <section>
        <div className={styles.bar}>
          <h2>
            Restricted words <span className={styles.muted}>{words.length}</span>
          </h2>
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Replace your list with the starter list?")) setWords(DEFAULT_WORDS);
            }}
          >
            Reset list
          </button>
        </div>
        <form className={styles.addForm} onSubmit={addWord}>
          <input
            aria-label="Add a restricted word"
            aria-describedby="word-help"
            value={newWord}
            onChange={(event) => setNewWord(event.target.value)}
            placeholder="Add a word"
          />
          <button type="submit">Add</button>
        </form>
        <p id="word-help" className={styles.muted} role={wordError ? "alert" : undefined}>
          {wordError || "Type a dash to choose where it splits (pay-ment). Your list is saved in this browser."}
        </p>
        <ul className={styles.words}>
          {words.map((word) => (
            <li key={word}>
              {splitEntry(word)}
              <button
                type="button"
                aria-label={`Remove ${wordKey(word)}`}
                onClick={() => setWords(words.filter((other) => other !== word))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
