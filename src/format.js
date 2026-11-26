/** One line per note: what was said, about what, and where. */
export function lineFor(note) {
  const el = note.element ?? {};
  const what = [
    el.components?.length ? el.components.slice(-3).join(" > ") : undefined,
    el.tag ? `<${el.tag}>` : undefined,
    el.text ? `"${el.text.slice(0, 80)}"` : el.label ? `[${el.label}]` : undefined,
  ]
    .filter(Boolean)
    .join(" ");
  return `[localpin #${note.id}] "${note.comment.replace(/\s+/g, " ")}" on ${what || el.selector || "the page"} at ${note.url ?? "?"}${el.source ? ` (${el.source})` : ""} · selector: ${el.selector ?? "?"}`;
}
