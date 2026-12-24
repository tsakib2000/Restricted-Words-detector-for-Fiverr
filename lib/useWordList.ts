import { useSyncExternalStore } from "react";
import { DEFAULT_WORDS } from "./words";

const KEY = "message-rewriter:words";
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function load(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (Array.isArray(saved) && saved.every((w) => typeof w === "string")) {
      return saved;
    }
  } catch {
    // Storage is blocked or damaged: use the starter list.
  }
  return DEFAULT_WORDS;
}

function getSnapshot(): string[] {
  return (cache ??= load());
}

function subscribe(listener: () => void) {
  const onStorage = () => {
    cache = null;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function setWords(words: string[]) {
  cache = words;
  try {
    localStorage.setItem(KEY, JSON.stringify(words));
  } catch {
    // The list still works until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

/** The word list, saved in this browser. */
export function useWordList() {
  const words = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_WORDS);
  return [words, setWords] as const;
}
