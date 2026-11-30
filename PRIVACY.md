# localpin privacy policy

localpin is a developer tool. Its browser extension and its server both run on your own computer, and neither sends anything to the developer or to anyone else.

## What the extension sends, and where

The extension sends data only when you start it on a page and send a note. It sends it only to the localpin server whose address its popup shows, `http://localhost:3999` unless you change it. You start that server yourself, in your own project, with `npx localpin`.

A note holds:

- the comment you wrote;
- the page's address and title, and the size of the window;
- a description of each element you picked: its tag, role and label, a CSS selector, its component names and source file where the page's framework shows them, its size and position, up to 300 characters of its text and up to 800 characters of its HTML;
- the area you dragged, if you dragged one, and a screenshot of what you picked if you took one.

The server writes notes and screenshots to a folder in your project, where your coding agent reads them. Its replies come back to the page you wrote the note on.

## What the extension keeps in Chrome

- The server's address and the token it pairs with.
- The sites you've told it to start on every time.
- Replies you haven't seen yet. These are in session storage, which Chrome clears when it closes.

## What it doesn't do

- No analytics, tracking or advertising.
- It reads a page only after you start it there from its icon or shortcut, or turn on "Start on this site every time" for that site.
- Nothing is sold or shared, and nothing leaves your computer unless you point the extension at a localpin server on another machine.

## Questions

Open an issue at https://github.com/umershahzeb02/localpin/issues.

Last updated: 30 November 2026.
