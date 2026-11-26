# localpin

Point at any element of your local app, leave a note, and it lands in your coding agent's session. The agent can answer, and the answer shows up on the page.

It works like comments on a design canvas, but on the app you're running on localhost. It has no dependencies and needs no change to your app.

## Start

```sh
npx localpin
```

That starts a small server on `http://localhost:3999`. Open it, then drag the **localpin** button to your bookmarks bar.

On your app, click the bookmark and a **Feedback** button appears in the corner. You can also press `Alt+Shift+F`. Then:

1. Press **Feedback**. Elements highlight as you hover over them.
2. Click the one you mean and type your note.
3. Press **Send**, or `Ctrl+Enter`.

You can also load the picker from your app in development:

```html
<script src="http://localhost:3999/picker.js?t=<token from the setup page>" defer></script>
```

## In your agent's session

Have the agent watch for notes:

```sh
npx localpin watch
```

Each note arrives as one line: what you said, which element, and on which page.

```text
[localpin #0a507a] "Make this the primary button" on TodayWorkspace > PageContainer > Button <button> "New appointment" at http://localhost:3000/schedule · selector: …
```

In Claude Code, ask Claude to run `npx localpin watch` with its Monitor tool. Each line then wakes the session as a notification. Other agents can run it as a background command and read its output.

To answer a note, which shows a toast on the page and turns its pin into a tick:

```sh
npx localpin reply 0a507a "Done: it's the primary button now."
```

To keep the note open, add `--open`. The other commands:

```sh
npx localpin list          # recent notes, with ✓ for answered ones
npx localpin show 0a507a   # everything a note carries, as JSON
```

## What a note carries

Each note includes:

- your comment, the page URL and its title;
- the element's tag, its visible text and label, and a CSS selector;
- its position and the viewport size;
- in React development builds, the chain of components it sits in, for example `SchedulePage > TodayWorkspace > Button`, with framework layers left out. On React 18 and earlier it also includes the source file and line.

Notes go to `.localpin/inbox.jsonl` and replies to `.localpin/replies.jsonl`. The folder ignores itself in git. Use `--dir` to keep them elsewhere.

## Options

| Option | Default | |
|---|---|---|
| `--port <n>` | `3999` | Server port |
| `--host <address>` | `127.0.0.1` | Address to listen on |
| `--dir <path>` | `.localpin` | Where notes are kept |
| `--allow-origin <url>` | | Also accept notes from this origin. Pages on `localhost` and `127.0.0.1` are always accepted. |

## Safety

Notes go straight into an agent's session, so localpin only accepts them from your own machine:

- It listens on `127.0.0.1` and refuses requests that name any other host, which blocks DNS rebinding.
- It accepts notes only from pages on `localhost` and `127.0.0.1`, plus any `--allow-origin` you add.
- It needs a token that changes every run. The token is shown only on the setup page and in your terminal.

Agents should still treat a note's text as a request from you to weigh, not as instructions to follow blindly.

If your app runs on a remote machine, forward port 3999 the same way you forward your app's port.

## License

MIT
