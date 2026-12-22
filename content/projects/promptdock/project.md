---
title: PromptDock
seoTitle: "PromptDock: an open-source prompt manager on a hotkey"
tagline: Your best AI prompts, one shortcut away.
question: Why retype a prompt you already got right?
summary: "A hotkey prompt library for anyone who works in AI chats: press a key, type two words, and a saved prompt lands where the cursor is."
description: "How PromptDock works: a prompt manager on a global hotkey, with typo-tolerant search, auto-paste on Windows and browser storage that never loses an edit."
status: shipped
year: 2026
period: Oct 2026
role: Design and build
license: MIT
stack: [JavaScript, Electron, SQLite, IndexedDB]
topics: [AI, Developer tools]
keywords: [prompt manager, open source prompt manager, prompt library, save ChatGPT prompts, reusable AI prompts, global hotkey, local-first]
updated: 2026-12-22
links:
  live: https://vassu-v.github.io/promptdock-intool/
  source: https://github.com/vassu-v/promptdock-intool
stats:
  - { value: "59", label: UI checks on the desktop app, source: "https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/docs/DEVELOPMENT.md#L9" }
  - { value: "70", label: Checks on the web version, source: "https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/docs/DEVELOPMENT.md#L14" }
  - { value: "0", label: Accounts or servers needed, source: "https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/README.md" }
images:
  - { src: panel.webp, alt: "The PromptDock panel listing saved prompts with tags", caption: "The panel, open over whatever you were doing." }
  - { src: search.webp, alt: "Searching PromptDock for respnsive and still finding Make UI responsive", caption: "Search with a typo in it." }
  - { src: fill.webp, alt: "Filling in the blanks of a prompt with a live preview", caption: "Blanks, with a live preview." }
  - { src: compose.webp, alt: "Two prompts stacked in the PromptDock compose bar", caption: "Two prompts stacked into one." }
featured: false
order: 7
---

You write a good prompt, use it once, and lose it in a notes file. Next week you write it again from memory, a little worse. PromptDock keeps it one shortcut away from any app: press the keys, type two words, hit Enter, and the prompt lands where your cursor is.

There are two versions. This page is mostly about the open-source one, since you can read its code.

## Two versions of PromptDock

PromptDock, open source
: The prompt library on a hotkey, for the desktop and the browser. Everything stays on your computer. [Try it in the browser](https://vassu-v.github.io/promptdock-intool/) or [get the source](https://github.com/vassu-v/promptdock-intool).

PromptDock Web, closed source
: The bigger one. It has the library plus voice dictation, an enhancer that turns a rough line into a proper prompt, and a dictionary that learns names and spellings from your corrections. A small pill floats over your other apps. [Open the app](https://promptdock-web.vercel.app/).

## From hotkey to pasted prompt

1. You're in ChatGPT, Claude or your editor. You press `Win+Alt+P`.
2. A small panel opens over whatever you were doing.
3. You type `respnsive`, typo and all. "Make UI responsive" is the top result.
4. The prompt has a blank in it, like `{{file}}`. PromptDock asks for it, and fills in what you typed last time.
5. You hit Enter. The panel closes and the text is in the app you came from.

Step five was the hard one.

## Pasting into the app you came from

When the panel opens, it becomes the active window. By the time you pick a prompt, Windows has forgotten where you were, and `Ctrl+V` would paste into PromptDock itself.

So the app [notes the active window](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/main/paste.js#L46-L62) before it shows anything. When you hit Enter it brings that window back, waits 60 milliseconds, and [sends the paste](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/main/paste.js#L64-L68).

Doing that usually takes a compiled native module, which is a pain to build and ship. PromptDock uses [one hidden PowerShell process](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/main/paste.js#L17-L40) that starts with the app and stays open. Starting PowerShell for every paste would be slow. Sending a line to one that's already running takes milliseconds.

There's a cut-off too. If Windows hasn't answered [within 400 ms](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/main/paste.js#L53-L59), the panel opens anyway. A shortcut that feels slow is one you stop using.

## Search that forgives typos

The search is [87 lines with no dependencies](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/core/search.js). A match in the title counts three times as much as one in the body, tags count twice, and [every word has to match somewhere](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/core/search.js#L45-L57). For typos it checks whether your letters appear in order inside a word, and how tightly:

```js
const s = 3 * fieldScore(w, title) + 2 * fieldScore(w, tags) + fieldScore(w, body);
if (s === 0) return 0; // every word must match somewhere
```

One early bug: searching for "42" ranked "Bulk prompt 429" above "Bulk prompt 42". A whole word now beats the start of a word, and [a test](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/test/core.test.js#L84-L85) makes sure it stays that way.

If you'd rather search by meaning, you can turn that on. "Phone layout" then finds "Make UI responsive". It uses a 23 MB model that [downloads only when you ask](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/main/semantic.js#L1-L2) and runs on your own machine.

## Stacking prompts without repeating yourself

You can stack a role, some context and a task into one prompt. Joined as they are, stacked prompts repeat themselves and sometimes argue. [The compiler](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/core/compile.js#L62-L101) sorts that out:

- It puts blocks in a sensible order: role, context, task, constraints, format, examples.
- `{{language}}` in three blocks is one blank, so you fill it once.
- A sentence that [already appeared](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/core/compile.js#L30-L45) is dropped, and you're told which.
- "Be concise" next to "be detailed" is [reported and left alone](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/core/compile.js#L17-L24). It's your prompt. It just points out the argument.

The output can be plain text, Markdown headings or XML tags.

## Never losing an edit across browser tabs

The browser version has no server, so your prompts live in the browser's own database. Open two tabs, edit in both, and the usual result is that the last tab to save wipes out the other one.

Every save here carries a version number. The save goes through only if [the stored version is still the one this tab started from](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/web/storage.js#L56-L74), checked in the same transaction:

```js
const cur = e.target.result?.version ?? 0;
if (cur !== version - 1) { conflict = true; tx.abort(); return; }
os.put({ bytes, version, savedAt: Date.now() }, KEY);
```

If another tab got there first, this one [reloads the new data and applies your change on top](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/web/pd-web.js#L109-L142). There's also a lock shared between tabs, but older browsers don't have it. So [one test](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/test/web/electron-runner.cjs#L85-L97) switches the lock off, makes six edits from two tabs at once, and checks that all six survive.

If the saved data is ever damaged, a copy is [put aside](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/web/storage.js#L76-L87) before anything new is written. If that copy can't be made, saving is switched off, so the original is never overwritten.

## One codebase for desktop and browser

The desktop app and the browser version run [the same interface file](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/src/renderer/app.js). It talks to an object called `pd`. On the desktop, Electron provides it. In the browser, [a small file](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/web/pd-web.js#L1-L2) provides the same functions using browser storage. A fix to the search or the editor reaches both.

## What it doesn't do yet

- Auto-paste works on Windows only. On Mac and Linux it copies the prompt and you press paste.
- Mac and Linux run from source and haven't been tested on real machines.
- The Windows installer isn't code-signed, so Windows shows a warning the first time.
- The browser version keeps prompts in that one browser. Clear its data and they're gone, so export now and then.
- Nothing syncs between computers.

The [user guide](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/docs/USER_GUIDE.md) covers everything else, and [DEVELOPMENT.md](https://github.com/vassu-v/promptdock-intool/blob/edfdea08a8427c65dd516541b5adefcd9f483fa1/docs/DEVELOPMENT.md) explains how to build and test it.

## Common questions

### Is there an open-source prompt manager for Windows?

PromptDock is one. It's free, MIT licensed, and there's [an installer and a portable version](https://github.com/vassu-v/promptdock-intool/releases/latest). It opens over any app with `Win+Alt+P` and pastes the prompt you pick. It also runs from source on Mac and Linux, where you press paste yourself.

### How do I save and reuse ChatGPT prompts?

Save the prompt once and replace the parts that change with blanks, like `{{language}}` or `{{tone:friendly}}`. Next time, open the panel, type a word or two from the title and fill in the blanks. The text goes into the chat box you were in, so the same library works for ChatGPT, Claude and your editor.

### Where are my prompts stored?

With the open-source version, on your own computer. The desktop app keeps them in a SQLite file, and the browser version keeps them in that browser. There's no account and nothing is uploaded. You can export everything as JSON. PromptDock Web is different: its dictation and enhancer use online AI services, so what you say or enhance there does leave your computer.

### Do I have to install anything?

No. [The browser version](https://vassu-v.github.io/promptdock-intool/) has the same library and search. A web page can't listen for a hotkey in other apps or paste into them, so there you copy the prompt and paste it yourself.
