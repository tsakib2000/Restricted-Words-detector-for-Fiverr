import assert from "node:assert/strict";
import { test } from "node:test";
import { removeQuoteMarks } from "./removeQuoteMarks.ts";

const cases: [string, string, string][] = [
  [
    "quoted message, keeping > inside a line",
    "> Hi [Name],\n>\n> Open it from your admin (Apps > PuppetVendors).\n> \n> Thank you!",
    "Hi [Name],\n\nOpen it from your admin (Apps > PuppetVendors).\n\nThank you!",
  ],
  ["nested and unspaced marks", ">> one\n> > two\n>three", "one\ntwo\nthree"],
  ["Windows line endings", "> a\r\n>\r\n> b", "a\r\n\r\nb"],
  ["leaves other text alone", "a -> b\n\n  indented\n1 > 0", "a -> b\n\n  indented\n1 > 0"],
];

for (const [name, input, expected] of cases) {
  test(name, () => assert.equal(removeQuoteMarks(input), expected));
}
