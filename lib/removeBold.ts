// Bold letters and digits that text generators make from special characters.
const BOLD_CHARACTERS =
  /[\u{1D400}-\u{1D433}\u{1D468}-\u{1D49B}\u{1D4D0}-\u{1D503}\u{1D56C}-\u{1D59F}\u{1D5D4}-\u{1D607}\u{1D63C}-\u{1D66F}\u{1D7CE}-\u{1D7D7}\u{1D7EC}-\u{1D7F5}]/gu;

/** Turns bold characters (𝗯𝗼𝗹𝗱) and Markdown bold (**bold**, __bold__) into normal text. */
export function removeBold(message: string): string {
  return message
    .replace(BOLD_CHARACTERS, (char) => char.normalize("NFKC"))
    .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, "$1")
    .replace(/(?<![\p{L}\p{N}_/])__(?=[^\s_])(.+?)(?<=[^\s_])__(?![\p{L}\p{N}_])/gu, "$1");
}
