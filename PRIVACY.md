# localpin privacy policy

localpin is a developer tool. Its browser extension and its server both run on your own computer, and neither sends anything to the developer or to anyone else.

## What the extension sends, and where

The extension sends data only when you start it on a page and send a note. It sends it only to the localpin server whose address its popup shows, `http://localhost:3999` unless you change it. You start that server yourself, in your own project, with `npx localpin`.

A note holds:

- the comment you wrote;
- the page's address and title, and the size of the window;
- a description of each element you picked: its tag, role and label, a CSS selector, its component names and source file where the page's framework shows them, its size and position, up to 300 characters of its text and up to 800 characters of its HTML;
- the area you dragged, if you dragged one, and a screenshot of what you picked if you took one;
- what Observe recorded, if you used it (see below).

## Observe

Observe records only after you press **Observe**, or **Start watching** when your agent asks to watch, and stops when you press **Stop** or `Esc`, or after a minute at most. While it records, it keeps:

- changes to the elements you picked: their attributes and classes, text, children, size and position, and the transitions and animations they start;
- what you did on the page: which element you clicked, how many characters you typed into a field (never the characters themselves), and that you chose something in a list;
- the page's requests: their method, the address without its query, the status and how long they took. Never what was sent or received;
- the page's errors: the message and the file and line;
- up to four screenshots of the elements you picked, at the moments they changed.

What it recorded is shown to you before you send the note, and you can remove it. When your agent asked to watch, it is sent when the recording stops.

## The script in the page

To read a React app's component names, and while Observe records, the page's requests and errors, the extension runs a small script of its own, `hook.js`, in the page's own world, when you start localpin on that page. It reads names only when the picker asks. It watches requests and errors only while Observe records, and puts the page's functions back when it stops. It sends nothing itself: it tells the picker on the same page, which sends only what is in your note.

The server writes notes and screenshots to a folder in your project, where your coding agent reads them. Its replies come back to the page you wrote the note on.

## What the extension keeps in Chrome

- The server's address and the token it pairs with.
- The sites you've told it to start on every time.
- Replies you haven't seen yet. These are in session storage, which Chrome clears when it closes.

## What it doesn't do

- No analytics, tracking or advertising.
- It reads a page only after you start it there from its icon or shortcut, or turn on "Start on this site every time" for that site.
- It records what happens on a page only while Observe runs, which you start and can stop at any time.
- Nothing is sold or shared, and nothing leaves your computer unless you point the extension at a localpin server on another machine.

## Questions

Open an issue at https://github.com/umershahzeb02/localpin/issues.

Last updated: 11 December 2026.
