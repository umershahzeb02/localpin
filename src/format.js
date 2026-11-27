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

const ANSWERS = {
  fixed: () => "fixed: the person confirmed it is done",
  "not-quite": (text) => `not quite: "${text}"`,
  answer: (text) => `answered: "${text}"`,
  reply: (text) => `replied: "${text}"`,
  resolved: () => "resolved: the person closed the thread",
};

/**
 * One line per entry. A note says what was said, about what, and where; an answer says how the
 * person answered a reply, under the note's own id, so the agent picks the note up again.
 */
export function lineFor(entry) {
  if (entry.type === "answer") {
    const words = ANSWERS[entry.kind]?.((entry.text ?? "").replace(/\s+/g, " ")) ?? entry.kind;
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
  // A note from a site that isn't your own app says which, so the agent weighs it as from there.
  const from = note.origin && !isLocalOrigin(note.origin) ? ` from ${note.origin}:` : "";
  return `[localpin #${note.id}]${from} "${note.comment.replace(/\s+/g, " ")}" on ${area}${where} at ${note.url ?? "?"}${el.source ? ` (${el.source})` : ""} · selector: ${selectors}${shot}`;
}
