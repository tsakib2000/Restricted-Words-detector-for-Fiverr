import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizeEntry, rewrite } from "./rewriter.ts";
import { DEFAULT_WORDS } from "./words.ts";

const cases: [string, string, string, string[]?][] = [
  ["dashes restricted words", "Send payment by email.", "Send pay-ment by em-ail."],
  ["keeps letter case", "PayPal EMAIL Money", "Pay-Pal EM-AIL Mon-ey"],
  ["ignores words inside other words", "A bankrupt display repays", "A bankrupt display repays"],
  ["leaves split words alone", "pay-ment and e-mail", "pay-ment and e-mail"],
  ["leaves links and addresses alone", "https://paypal.com/pay a.email@bank.com", "https://paypal.com/pay a.email@bank.com"],
  ["keeps line breaks and spacing", "pay\n\n  money!", "pa-y\n\n  mon-ey!"],
  ["splits undashed entries in the middle", "wire it", "wi-re it", ["wire"]],
  ["supports phrases", "Google Meet now", "Goo-gle Me-et now", ["google meet"]],
  ["escapes special characters", "use c++x ok", "use c+-+x ok", ["c++x"]],
  ["handles an empty list", "pay me", "pay me", []],
  ["handles an empty message", "", ""],
];

for (const [name, input, expected, words = DEFAULT_WORDS] of cases) {
  test(name, () => {
    const once = rewrite(input, words);
    assert.equal(once, expected);
    assert.equal(rewrite(once, words), once, "rewriting twice changes nothing");
  });
}

test("normalizes entries", () => {
  assert.equal(normalizeEntry("  Pay--Ment- "), "pay-ment");
  assert.equal(normalizeEntry("-"), null);
  assert.equal(normalizeEntry("a"), null);
});
