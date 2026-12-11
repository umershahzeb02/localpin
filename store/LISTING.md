# Chrome Web Store listing

Everything the Chrome Web Store developer dashboard asks for, ready to paste. The images are in this folder.

**Package:** `localpin-extension-<version>.zip`, attached to each [GitHub release](https://github.com/umershahzeb02/localpin/releases), or built with `npm run pack:extension` into `dist/`.

**Before submitting:** the same version of localpin has to be on npm. Reviewers and users start the server with `npx localpin`, and the extension asks for an update when that server is older than itself.

## Store listing

| Field | Value |
| --- | --- |
| Name | localpin (from the manifest) |
| Summary | Point at any element of a page, leave a note, and it lands in your coding agent's session. (from the manifest) |
| Category | Developer Tools |
| Language | English |
| Store icon | `icon-128.png` |
| Screenshots | `screenshot-1-note.png`, `screenshot-2-reply.png`, `screenshot-3-area.png`, `screenshot-4-popup.png`, `screenshot-5-observe.png` (1280×800) |
| Small promo tile | `promo-small-440x280.png` |
| Homepage URL | https://github.com/umershahzeb02/localpin |
| Support URL | https://github.com/umershahzeb02/localpin/issues |

### Description

```text
Point at the part of the page you mean, say what should change, and the note lands in your coding agent's session: Claude Code, or any agent that can run a command.

localpin is for developers who build with a coding agent. Instead of describing "the second button in the card on the billing page", you click it. The agent gets your words with the element's selector and text (in React apps, its component and source file too), the page's address, and a screenshot if you took one. When it has made the change, its reply appears on the page next to the element.

How it works
• Run npx localpin in your project. It starts a small server on your computer.
• Click the localpin icon, or press Alt+Shift+F, on any page.
• Pick an element, Shift-click several, or drag an area. Write your note and press Send.
• Your agent runs npx localpin watch and gets each note as it arrives.

Observe
• For what only goes wrong in use: a button that jumps, a switch that turns itself off, a save that fails without a word.
• Press Observe after picking, use the page, and press Stop. localpin keeps what happened to what you picked: its changes, its size and position, your clicks, the page's requests and errors, and a few frames.
• Look it over in the note, event by event, before you send it. Typing is kept only as a count, and requests only by address and status, never what they carried.
• Your agent can ask to watch too. You press Start watching, do what it asked, and what happened goes back to it.

What the extension adds
• Connects to localpin on its own; nothing to set up.
• Screenshots what you picked, an element or an area, and takes Observe's frames, without asking to share the tab.
• Works on any site, including ones whose security rules block bookmarklets, and keeps its token out of reach of the page's scripts.
• Can start on a site every time you open it.
• Shows replies on its icon and as notifications while you're in your terminal.

Your notes go only to the localpin server you run. Nothing is sent to the developer or anyone else. The extension and the server are open source: github.com/umershahzeb02/localpin
```

## Privacy practices

### Single purpose

```text
localpin lets a developer point at elements of a web page and send a note about them to their coding agent, through the localpin server they run on their own computer, and shows the agent's replies on the page.
```

### Permission justifications

| Permission | Justification |
| --- | --- |
| activeTab | When the user clicks the icon or presses the shortcut, localpin starts on that tab and can screenshot the element or area the user picked, and take a few frames of it while the user records with Observe, without asking them to share the tab. |
| scripting | Injects localpin's picker into the tab the user starts it on, and registers it to start on sites where the user turned on "Start on this site every time". It also runs localpin's own packaged `hook.js` in that tab's main world, which reads React component names for the picker and, only while the user records with Observe, notes the page's requests (method, address, status, time) and errors. |
| storage | Keeps the localpin server's address, the token it pairs with, the sites set to start every time, and replies the user hasn't seen yet. |
| alarms | Wakes the background worker every 30 seconds so it keeps listening for the agent's replies from the localpin server. |
| notifications | Tells the user when their agent replies to a note and the note's page isn't in front of them. Clicking it opens the note. |
| Host permissions (`http://localhost/*`, `http://127.0.0.1/*`) | Talks to the localpin server on the user's computer, and lets localpin start every time on the user's own local development sites. |
| Optional host permissions (`http://*/*`, `https://*/*`) | Requested for one site at a time, and only when the user turns on "Start on this site every time" for it. Removed when they turn it off. |

### Remote code

No, I am not using remote code. All JavaScript is in the package, including `hook.js`, which it runs in the page's main world from the package's own file. The extension only exchanges JSON and screenshots with the localpin server the user runs.

### Data usage

Tick **Website content**: the comment the user writes, the page's address and title, a description of the elements they picked, and an optional screenshot of what they picked.

Tick **User activity**: while the user records with Observe, and only then, the elements they click, how many characters they type into a field (never the characters), and the page's network requests by method, address without its query, status and time (never their content).

All of it is sent only to the localpin server the user runs on their own computer, never to the developer or a third party.

Tick all three certifications: not sold to third parties, not used or transferred for purposes unrelated to the item's single purpose, not used or transferred to determine creditworthiness or for lending.

**Privacy policy URL:** https://github.com/umershahzeb02/localpin/blob/main/PRIVACY.md

## Distribution

Free, public, all regions.

## Test instructions for the reviewer

```text
localpin needs its local server, which needs Node.js 18 or later.
1. In any folder, run: npx localpin
2. Open any web page, click the localpin icon, and choose "Pick an element". The popup should say "Connected".
3. Click an element, type a note and press Send. The note is printed in the terminal where you run: npx localpin watch
4. To answer it as the agent would, run: npx localpin reply <id> "Done"
   The reply appears on the page next to the element.
5. Observe: pick an element, press "Observe" beside the camera, click around the page, then press Stop. The note box shows what happened. Press Send, then run: npx localpin timeline <id>
6. The agent asking to watch: run npx localpin reply <id> "May I watch?" --watch "Click it twice"
   The card asks you to Start watching. Do it, press Stop, and the result is printed where npx localpin watch runs.
```
