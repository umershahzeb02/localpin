<img src="https://raw.githubusercontent.com/umershahzeb02/localpin/main/assets/logo.svg" width="96" height="96" alt="localpin logo, a hand-drawn compass">

# localpin

Point at any element of the app you're working on, leave a note, and it lands in your coding agent's session. The agent answers on the page, and you can go back and forth there until it's right.

It works like comments on a design canvas, but on your running app, or on any other site when you want to show the agent something there. It has no dependencies and needs no change to your app.

## Start

```sh
npx localpin
```

That starts a small server on `http://localhost:3999`. Open it for the three setup steps: add localpin to your app, tell your agent, and press localpin. The page has a prompt you can paste to your agent as it is.

To add it to your app, drag the **localpin** button to your bookmarks bar and click it on your app, or load the picker from your app in development:

```html
<script src="http://localhost:3999/picker.js?t=<token from the setup page>" defer></script>
```

A **localpin** button, with the compass, appears in the corner. Press it, or `Alt+Shift+F`, and elements are outlined as you hover, labelled with their component and size. Then:

| Key | While picking |
|---|---|
| Click | Pick the element and write your note |
| `↑` / `↓` | Step out to the element around it, or back in |
| `⇧` Click | Add an element, to say something about several at once |
| Drag | Pick an area; the note names what is inside it |
| `Enter` | Write the note for what is highlighted |
| `Esc` | Stop |

The settings button beside it has **Keep picker on**: with it on, picking goes on after you send a note, until you click **Picking** or press `Esc`. Each site remembers the choice.

Press **Send**, or `Ctrl+Enter` (`⌘↵` on a Mac). The note's card opens below what you picked and stays open as the conversation: it shows "Agent is working on it" while the agent works, and a dashed line moves round what you picked.

### Screenshots

After you pick an element, or several, or drag out an area, a camera button sits just below it. Press it and the browser asks to share this tab; localpin then takes a screenshot of what you picked (an element with a few pixels around it), without its own outlines, and puts it in your note with an × to remove it. Sharing stops as soon as the shot is taken, so the browser asks each time. It arrives with the note, as a PNG in `.localpin/shots/`, and the note's line gives its path so the agent can open it:

```text
[localpin #3fa1c2] "Round these corners" on the area 220 × 120 at 90,90 with … · screenshot: /home/you/app/.localpin/shots/91388ea8375da789.png (220 × 120)
```

The camera is offered on pages served from `localhost` or over https, where browsers allow a page to ask to share itself. Chrome and Edge offer this tab straight away; in Firefox and Safari, choose this tab in the list.

### Observe

Some things only go wrong while you use them: a button that jumps when you click it, a switch that turns itself back off, a save that fails without a word. After you pick something, press **● Observe** beside the camera and use the page as you would. A bar at the bottom counts what happens to what you picked, and shows the latest thing, until you press **Stop** or `Esc`, for up to a minute.

While it records, localpin keeps:

- the changes to what you picked: attributes and classes, text, children added or removed, its size and position, and what moved beside it;
- the transitions and animations it starts;
- what you did: clicks, how many characters you typed in a field (never the characters), choices in a list;
- the page's requests, by method, address without its query, status and time, never what they carried, and the errors it threw or logged;
- up to four frames of what you picked, at the moments it changed.

The note box then shows what was observed: the counts, a strip of when things happened, and the frames. **Timeline** opens it event by event, with filters. Moments that repeat an earlier one are folded into one "again" row. Press × to drop it, or send it with your note.

Frames need what screenshots need. From the bookmark or a script tag, the browser asks once to share the tab; the extension takes them without asking. Without sharing, Observe still records, without frames.

Notes survive a reload, which is often the agent's own change reloading your app: the pins come back, a card you had open opens again with its conversation, and a reply that arrived meanwhile opens once. When localpin restarts with a newer picker, an open page loads it by itself.

### Browser extension (Chrome)

The `extension` folder is a Chrome extension that does what the bookmark does, and more:

- **No setup.** It connects to localpin on `localhost:3999` by itself; use **Change** in its popup for another port.
- **Screenshots without the prompt.** Started from its toolbar icon or `Alt+Shift+F`, it takes the screenshot, and Observe's frames, itself instead of asking to share the tab, on any page.
- **Any site, safely.** The token stays in the extension, out of reach of the page's scripts, and it works on sites whose content rules block the bookmark.
- **Every time.** Turn on **Start on this site every time** in the popup, and localpin is there after each reload. Chrome asks for that site only; your own `localhost` apps need no asking.
- **Replies while you're elsewhere.** A reply you haven't seen shows as a count on the icon and a notification. Click either to go to the note.

To install it, download `localpin-extension-<version>.zip` from the [latest release](https://github.com/umershahzeb02/localpin/releases/latest) and unzip it. Then open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick the unzipped folder. From a clone of this repository, pick its `extension` folder instead. It needs localpin 0.4.0 or later.

`npm run pack:extension` builds that zip into `dist/`. The Chrome Web Store listing, its images and the answers to its privacy questions are in [`store/`](store/LISTING.md), and the extension's privacy policy is [PRIVACY.md](PRIVACY.md).

After a reload on a site set to start every time, Chrome lets the extension take the tab only once you've used its icon or shortcut there, so until then the camera asks to share the tab as before.

## In your agent's session

Have the agent watch for notes:

```sh
npx localpin watch
```

Each note arrives as one line: what you said, which element, and on which page.

```text
[localpin #0a507a] "Make this the primary button" on TodayWorkspace > PageContainer > Button <button> "New appointment" at http://localhost:3000/schedule · selector: …
```

A note about several elements lists each one, and an area note gives the area and what is inside it. When the person answers a reply on the page, the answer arrives the same way, under the note's id:

```text
[localpin #0a507a] not quite: "It still wraps at 1024 px"
[localpin #0a507a] answered: "Two cards a row"
[localpin #0a507a] fixed: the person confirmed it is done
[localpin #0a507a] replied: "And the Deleted tab?"
[localpin #0a507a] resolved: the person closed the thread
```

A note sent with what Observe saw ends with it, and with where its timeline and frames are:

```text
[localpin #a1b2c3] "It jumps when I click Save, and nothing gets saved." on SaveButton <button> "Save" at http://localhost:3000/settings · observed 8.2 s: 12 changes, 2 requests (2 failed), 2 errors · timeline: /home/you/app/.localpin/observations/a1b2c3.json · frames: /home/you/app/.localpin/shots/a1b2c3-frames.png · selector: …
```

`npx localpin timeline a1b2c3` prints the timeline, one line per event, and the frames are one PNG with each frame's moment under it:

```text
+0.00  start    SaveButton button "Save", 80 × 36 at 816, 360
+1.21  you      clicked "Save"
+1.22  attr     disabled added · class +loading
+1.22  text     "Save" → "Saving…"
+1.22  size     80 × 36 → 96 × 36 · Cancel moved 16 px left
+1.22  request  POST /api/settings → 500 in 340 ms
+1.56  error    TypeError: Cannot read properties of undefined (reading 'id'), settings.tsx:88
+1.56  size     96 × 36 → 80 × 36 · Cancel moved back
+4.80  you      typed 4 characters in Workspace name
+6.10  you      clicked "Save"
+6.11  again    the same as at +1.22: 6 changes, POST → 500 and the TypeError
+8.20  stop     the person stopped it
```

In Claude Code, ask Claude to run `npx localpin watch` with its Monitor tool. Each line then wakes the session as a notification. Other agents can run it as a background command and read its output.

To answer a note:

```sh
npx localpin reply 0a507a "Done: it's the primary button now."
```

The reply comes into the note's card as a message from "Agent"; a click on the note in the card scrolls to the element. The pin turns into a tick, and the person can press **Fixed**, which closes the thread, or **Not quite** and say what's still wrong. Their answer joins the thread, and the card shows the agent working again. Words in backticks show as code, and file names it mentions show as chips.

- `--ask` asks a question instead. The pin shows a `?` and the card has a box for the answer, or **Resolve** to let it go.
- `--open` sends an update while the work goes on, or an answer to the person's own question. The dashed line keeps moving, and the card has **Reply** and **Resolve**.
- `--watch "<what to do>"` asks to watch the note's element while the person does what you say, for 30 seconds, or up to 60 with `--for <seconds>`. The card shows your request with **Start watching** and **Not now**, and while it records, the bar at the bottom shows your words. When it stops, what it saw comes back as `watched 6.1 s: … · timeline: … · frames: …`, or `not now: the person didn't start watching`.

Every card can be answered or closed. A reply arrives as `replied: "…"`, and closing a thread as `resolved: the person closed the thread`.

The other commands:

```sh
npx localpin list          # recent notes, with ✓ for answered ones
npx localpin show 0a507a   # everything a note carries, as JSON
npx localpin timeline 0a507a   # what Observe saw, one line per event
```

## What a note carries

Each note includes:

- your comment, the page URL and its title;
- the element's tag, its visible text and label, and a CSS selector, for each element picked (up to 20), and the area if you dragged one;
- the screenshot, if you took one: a PNG, JPEG or WebP of at most 8 MB, kept in `.localpin/shots/`;
- its position and the viewport size;
- what Observe saw, if you used it: the events in `.localpin/observations/`, and the frames as one PNG in `.localpin/shots/`;
- in React development builds, the chain of components it sits in, for example `SchedulePage > TodayWorkspace > Button`, with framework layers left out. On React 18 and earlier it also includes the source file and line.

Notes, and the person's answers to replies, go to `.localpin/inbox.jsonl`, replies to `.localpin/replies.jsonl`, screenshots to `.localpin/shots/`, and what Observe saw to `.localpin/observations/`. None of it leaves your machine. The folder ignores itself in git. Use `--dir` to keep them elsewhere.

## Options

| Option | Default | |
|---|---|---|
| `--port <n>` | `3999` | Server port |
| `--host <address>` | `127.0.0.1` | Address to listen on |
| `--dir <path>` | `.localpin` | Where notes are kept |
| `--local-only` | | Accept notes only from pages on `localhost` and `127.0.0.1`, plus any `--allow-origin`. By default any site you open the picker on may send them. |
| `--allow-origin <url>` | | With `--local-only`, also accept notes from this origin. |

## Safety

Notes go straight into an agent's session, so localpin keeps who can send one narrow:

- It listens on `127.0.0.1` and refuses requests that name any other host, which blocks DNS rebinding.
- Every note needs a token, shown only on the setup page and in your terminal. The token is kept in the notes folder so your bookmark keeps working after a restart; delete `.localpin/token` for a new one.
- It takes notes from any site you open the picker on, so you can point at something on another website and ask for it in your app. A note from anywhere but `localhost` says which site it came from (`[localpin #3fa1c2] from https://example.com: "…"`), and a reply goes back only to pages on that site. A page reloaded on one site gets back only that site's notes.

While the picker runs on a site from the bookmark or a script tag, that site's own scripts can read the token from the picker's address and send notes as you. The extension keeps the token to itself, so with it they can't. On sites you don't trust, close the picker when you're done, and start localpin with `--local-only` to take notes only from your own app. Agents should treat a note's text as a request from you to weigh, not as instructions to follow blindly, and more so one from another site.

If your app runs on a remote machine, forward port 3999 the same way you forward your app's port.

## License

MIT
