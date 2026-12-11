import { isLocalOrigin } from "./origins.js";

/** One element as a phrase: its components, its tag and what it says. */
function elementWords(el) {
  return [
    el.components?.length ? el.components.slice(-3).join(" > ") : undefined,
    el.tag ? `<${el.tag}>` : undefined,
    el.text ? `"${el.text.slice(0, 80)}"` : el.label ? `[${el.label}]` : undefined,
  ]
    .filter(Boolean)
    .join(" ");
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** What an observation saw: "12 changes, 2 requests (2 failed), 2 errors". */
function sawWords(observation) {
  const { changes = 0, requests = 0, failed = 0, errors = 0 } = observation.counts ?? {};
  return [
    plural(changes, "change"),
    requests ? `${plural(requests, "request")}${failed ? ` (${failed} failed)` : ""}` : undefined,
    errors ? plural(errors, "error") : "no errors",
  ]
    .filter(Boolean)
    .join(", ");
}

/** Where an observation's timeline and frames are, for the agent to open. */
const observedFiles = (observation) => ` · timeline: ${observation.path}${observation.frames ? ` · frames: ${observation.frames}` : ""}`;

const ANSWERS = {
  fixed: () => "fixed: the person confirmed it is done",
  "not-quite": (text) => `not quite: "${text}"`,
  answer: (text) => `answered: "${text}"`,
  reply: (text) => `replied: "${text}"`,
  resolved: () => "resolved: the person closed the thread",
  observed: (_text, entry) =>
    entry.observation ? `watched ${entry.observation.duration} s: ${sawWords(entry.observation)}${observedFiles(entry.observation)}` : "watched",
  declined: () => "not now: the person didn't start watching",
};

/** An observation's timeline, a line each: `+1.22  text     "Save" → "Saving…"`. */
export function timelineLines(observation) {
  return (observation.rows ?? []).map(
    (row) => `${`+${Number(row.t).toFixed(2)}`.padEnd(7)}${String(row.kind).padEnd(9)}${String(row.text).replace(/[“”]/g, '"')}`,
  );
}

/**
 * One line per entry. A note says what was said, about what, and where; an answer says how the
 * person answered a reply, under the note's own id, so the agent picks the note up again.
 */
export function lineFor(entry) {
  if (entry.type === "answer") {
    const words = ANSWERS[entry.kind]?.((entry.text ?? "").replace(/\s+/g, " "), entry) ?? entry.kind;
    return `[localpin #${entry.note}] ${words}`;
  }
  const note = entry;
  const el = note.element ?? {};
  const elements = note.elements ?? [el];
  const where =
    elements.length > 1
      ? `${elements.length} elements: ${elements.map((each, index) => `(${index + 1}) ${elementWords(each) || each.selector}`).join("; ")}`
      : elementWords(el) || el.selector || "the page";
  const area = note.area ? `the area ${note.area.width} × ${note.area.height} at ${note.area.x},${note.area.y} with ` : "";
  const selectors = elements.map((each) => each.selector ?? "?").join(" | ");
  const shot = note.shot?.path ? ` · screenshot: ${note.shot.path} (${note.shot.width} × ${note.shot.height})` : "";
  const observed = note.observation ? ` · observed ${note.observation.duration} s: ${sawWords(note.observation)}${observedFiles(note.observation)}` : "";
  // A note from a site that isn't your own app says which, so the agent weighs it as from there.
  const from = note.origin && !isLocalOrigin(note.origin) ? ` from ${note.origin}:` : "";
  return `[localpin #${note.id}]${from} "${note.comment.replace(/\s+/g, " ")}" on ${area}${where} at ${note.url ?? "?"}${el.source ? ` (${el.source})` : ""}${observed} · selector: ${selectors}${shot}`;
}
