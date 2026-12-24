// Checklist for the guide layout, taken only from the post's own list sections.
// Nothing is invented: the first section whose heading names steps, documents or a checklist
// and that holds a Markdown list gives its top-level items, in the post's own words.
const HEADING = /^ {0,3}#{1,6}\s+(.*?)\s*#*\s*$/;
const WANTED = /\b(checklist|steps|what to do|documents|what to bring)\b/i;
const ITEM = /^ {0,3}(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(\S.*)$/;
const FENCE = /^ {0,3}(`{3,}|~{3,})/;

function plain(text: string): string {
  return text
    .replace(/<[^>]+>/g, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Returns up to `max` list items from the first matching section, or an empty list. */
export function extractChecklist(body: string, max = 12): string[] {
  const lines = body.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '').split(/\r?\n/);
  let fence: string | undefined;
  let active = false;
  let items: string[] = [];
  for (const line of lines) {
    const marker = FENCE.exec(line)?.[1];
    if (fence) {
      if (marker && marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) {
        fence = undefined;
      }
      continue;
    }
    if (marker) {
      fence = marker;
      continue;
    }
    const heading = HEADING.exec(line);
    if (heading) {
      if (active && items.length >= 2) break;
      active = WANTED.test(heading[1] ?? '');
      items = [];
      continue;
    }
    if (!active) continue;
    const item = ITEM.exec(line);
    const text = item?.[1] ? plain(item[1]) : '';
    if (text) items.push(text);
  }
  return items.length >= 2 ? items.slice(0, max) : [];
}
