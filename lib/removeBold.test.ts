import assert from "node:assert/strict";
import { test } from "node:test";
import { removeBold } from "./removeBold.ts";
import { rewrite } from "./rewriter.ts";

const cases: [string, string, string][] = [
  ["bold characters", "𝗛𝗲𝗹𝗹𝗼 𝐖𝐨𝐫𝐥𝐝 𝟭𝟐", "Hello World 12"],
  ["bold italic characters", "𝑯𝒊 𝙃𝙞", "Hi Hi"],
  ["Markdown bold", "**Hello** big __world__!", "Hello big world!"],
  ["several bold parts on a line", "**a b** and **c**", "a b and c"],
  ["leaves other stars and underscores", "2 ** 3, *hi*, snake__case__name", "2 ** 3, *hi*, snake__case__name"],
  ["leaves normal text, accents and emoji", "Café ½ ™ 👍\n\nok", "Café ½ ™ 👍\n\nok"],
];

for (const [name, input, expected] of cases) {
  test(name, () => assert.equal(removeBold(input), expected));
}

test("bold restricted words get a dash", () => {
  assert.equal(rewrite(removeBold("𝗣𝗮𝘆𝗺𝗲𝗻𝘁 by **email**"), ["pay-ment", "em-ail"]), "Pay-ment by em-ail");
});
