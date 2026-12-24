import { describe, expect, it } from 'vitest';
import { extractChecklist } from '@/lib/checklist';

describe('extractChecklist', () => {
  it('takes items only from a steps or documents section', () => {
    const body =
      '## Intro\n\n- not this\n- nor this\n\n## Steps\n\n1. **Book** a visit.\n2. Bring [your ID](https://x.test).\n\n## More\n\n- later\n- later two\n';
    expect(extractChecklist(body)).toEqual(['Book a visit.', 'Bring your ID.']);
  });
  it('stops at a top-level heading instead of including an unrelated list', () => {
    const body = '## Steps\n\n- First real step\n- Second real step\n\n# Appendix\n\n- Not a step\n';
    expect(extractChecklist(body)).toEqual(['First real step', 'Second real step']);
  });
  it.each(['```', '~~~'])('ignores %s inside a longer fenced example', (marker) => {
    const body = `## Steps\n\n- First real step\n- Second real step\n\n\`\`\`\`markdown\n${marker}\n- Example only\n\`\`\`\`\n`;
    expect(extractChecklist(body)).toEqual(['First real step', 'Second real step']);
  });
  it.each([1, 2, 3])('recognizes headings indented by %i spaces', (width) => {
    const indent = ' '.repeat(width);
    const body = `${indent}## Steps\n- First step\n- Second step\n${indent}# Appendix\n- Unrelated item\n`;
    expect(extractChecklist(body)).toEqual(['First step', 'Second step']);
  });
  it.each([1, 2, 3])('stops at a heading indented by %i spaces', (width) => {
    const body = `## Steps\n- First step\n- Second step\n${' '.repeat(width)}###### Appendix\n- Unrelated item\n`;
    expect(extractChecklist(body)).toEqual(['First step', 'Second step']);
  });
  it('returns nothing when no section matches', () => {
    expect(extractChecklist('## Intro\n\n- a\n- b\n')).toEqual([]);
  });
});
