# Message Rewriter

A small web app that adds a dash to words that may be restricted on Fiverr, so `payment` becomes `pay-ment`.
Paste a message on the left and copy the rewritten version on the right.

Everything runs in your browser. Messages are not sent anywhere.

## Example

| Your message | Rewritten |
| --- | --- |
| `> Send the **payment** by PayPal` | `Send the pay-ment by Pay-Pal` |

## Features

- **Adds dashes as you type.** Only whole words are changed, and capital letters are kept.
- **Leaves some text alone.** Links, email addresses and words that already have a dash stay as they are.
- **Changes bold text to normal.** Works on `**bold**`, `__bold__` and special bold characters such as `𝗯𝗼𝗹𝗱`. Can be turned off.
- **Removes `>` at the start of lines.** A `>` inside a sentence is kept. Can be turned off.
- **Editable word list.** Your changes are saved in the browser you make them in.

## Getting started

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
git clone https://github.com/tsakib2000/Restricted-Words-detector-for-Fiverr.git
cd Restricted-Words-detector-for-Fiverr
npm install
npm run dev
```

Then open http://localhost:3000.

## Editing the word list

In the **Restricted words** panel:

- **Add:** type a word and press Enter. Separate several words with commas.
- **Choose where the dash goes:** type it yourself, as in `pay-ment`. Without one, the word is split in the middle.
- **Edit:** click a word. Enter saves and Escape cancels.
- **Remove:** click the × next to a word.
- **Start over:** click **Reset list** to bring back the starter list.

To change the starter list for everyone, edit `lib/words.ts`.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app for development |
| `npm run build` | Builds the app for production |
| `npm start` | Runs the production build |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code for problems |

## Project structure

| Path | Contents |
| --- | --- |
| `app/page.tsx` | The page |
| `app/globals.css` | Colours and theme |
| `components/ui/` | Interface components |
| `lib/rewriter.ts` | Finds words and adds dashes |
| `lib/removeBold.ts` | Changes bold text to normal |
| `lib/removeQuoteMarks.ts` | Removes `>` at the start of lines |
| `lib/words.ts` | Starter word list |
| `lib/useWordList.ts` | Saves the word list in the browser |

## Good to know

- The starter list is a best guess, not an official Fiverr list.
- Adding dashes does not change Fiverr's rules. Asking for payment or contact outside Fiverr can still get an account restricted.
- This project is not connected to Fiverr.

## Built with

[Next.js](https://nextjs.org), TypeScript and [Tailwind CSS](https://tailwindcss.com), with components from
[Magic UI](https://magicui.design) and [UI Layouts](https://www.ui-layouts.com).
