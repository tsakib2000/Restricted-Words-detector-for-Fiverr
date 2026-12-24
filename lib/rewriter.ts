export type Segment = { text: string; changed: boolean };

/** The word without its split marks: "pay-ment" -> "payment". */
export function wordKey(entry: string): string {
  return entry.replace(/-/g, "").trim().replace(/\s+/g, " ").toLowerCase();
}

/** Cleans an entry for the list. Returns null if there is nothing to split. */
export function normalizeEntry(raw: string): string | null {
  const entry = raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  const key = wordKey(entry);
  return key.length >= 2 && /[\p{L}\p{N}]/u.test(key) ? entry : null;
}

/** Adds a dash to the middle of each word that has no dash of its own. */
export function splitEntry(entry: string): string {
  if (entry.includes("-")) return entry;
  return entry
    .split(" ")
    .map((word) => {
      const chars = Array.from(word);
      if (chars.length < 2) return word;
      const middle = Math.ceil(chars.length / 2);
      return `${chars.slice(0, middle).join("")}-${chars.slice(middle).join("")}`;
    })
    .join(" ");
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Copies the dashes of `split` into `original`, keeping its letter case. */
function applyDashes(original: string, split: string): string {
  const letters = Array.from(original);
  let next = 0;
  return Array.from(split)
    .map((char) => (char === "-" ? "-" : letters[next++]))
    .join("");
}

// Links and email addresses are left alone, because a dash would break them.
const LINK = String.raw`(?:https?:\/\/|www\.)\S+|[^\s@]+@[^\s@]+\.[^\s@]+`;

export function rewriteSegments(message: string, entries: string[]): Segment[] {
  const splits = new Map<string, string>();
  for (const raw of entries) {
    const entry = normalizeEntry(raw);
    if (entry) splits.set(wordKey(entry), splitEntry(entry));
  }
  if (!message) return [];
  if (splits.size === 0) return [{ text: message, changed: false }];

  // Optional dashes let us recognise words that are already split and skip them.
  const words = [...splits.keys()]
    .sort((a, b) => b.length - a.length)
    .map((key) =>
      Array.from(key)
        .map((char) => (char === " " ? "\\s" : escapeRegExp(char)))
        .join("-?"),
    )
    .join("|");
  const pattern = new RegExp(
    `${LINK}|(?<![\\p{L}\\p{N}_])(${words})(?![\\p{L}\\p{N}_])`,
    "giu",
  );

  const segments: Segment[] = [];
  let plain = "";
  let last = 0;
  for (const match of message.matchAll(pattern)) {
    const word = match[1];
    const split =
      word && !word.includes("-")
        ? splits.get(word.replace(/\s/g, " ").toLowerCase())
        : undefined;
    if (!split) continue;
    plain += message.slice(last, match.index);
    if (plain) segments.push({ text: plain, changed: false });
    plain = "";
    segments.push({ text: applyDashes(word, split), changed: true });
    last = match.index + word.length;
  }
  plain += message.slice(last);
  if (plain) segments.push({ text: plain, changed: false });
  return segments;
}

export function rewrite(message: string, entries: string[]): string {
  return rewriteSegments(message, entries)
    .map((segment) => segment.text)
    .join("");
}
