/** Removes the ">" quote marks at the start of lines. Any other ">" is kept. */
export function removeQuoteMarks(message: string): string {
  return message.replace(/^[ \t]*(?:>[ \t]?)+/gm, "");
}
