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
| Screenshots | `screenshot-1-note.png`, `screenshot-2-reply.png`, `screenshot-3-area.png`, `screenshot-4-popup.png` (1280×800) |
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

What the extension adds
• Connects to localpin on its own; nothing to set up.
• Screenshots what you picked, an element or an area, without asking to share the tab.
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
| activeTab | When the user clicks the icon or presses the shortcut, localpin starts on that tab and can screenshot the element or area the user picked, without asking them to share the tab. |
| scripting | Injects localpin's picker into the tab the user starts it on, and registers it to start on sites where the user turned on "Start on this site every time". |
| storage | Keeps the localpin server's address, the token it pairs with, the sites set to start every time, and replies the user hasn't seen yet. |
| alarms | Wakes the background worker every 30 seconds so it keeps listening for the agent's replies from the localpin server. |
| notifications | Tells the user when their agent replies to a note and the note's page isn't in front of them. Clicking it opens the note. |
| Host permissions (`http://localhost/*`, `http://127.0.0.1/*`) | Talks to the localpin server on the user's computer, and lets localpin start every time on the user's own local development sites. |
| Optional host permissions (`http://*/*`, `https://*/*`) | Requested for one site at a time, and only when the user turns on "Start on this site every time" for it. Removed when they turn it off. |

### Remote code

No, I am not using remote code. All JavaScript is in the package. The extension only exchanges JSON and screenshots with the localpin server the user runs.

### Data usage

Tick **Website content**: the comment the user writes, the page's address and title, a description of the elements they picked, and an optional screenshot of what they picked. It is sent only to the localpin server the user runs on their own computer, never to the developer or a third party.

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
```
