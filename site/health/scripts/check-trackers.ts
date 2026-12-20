// No trackers and no consent banner in the built site (owner decision 2026-12-20): Cloudflare Web Analytics
// only, added at deploy time by oriz-site scripts/deploy.mjs. No GA4, Clarity or PostHog, no cookie banner.
// Usage: node scripts/check-trackers.ts [outDir]   (default: out)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const BANNED: readonly [string, RegExp][] = [
  ['googletagmanager', /googletagmanager/i],
  ['gtag(', /gtag\(/],
  ['data-consent', /data-consent/],
  ['ConsentBanner', /ConsentBanner/],
  ['clarity.ms', /clarity\.ms/i],
  ['posthog', /posthog/i],
];

const out = resolve(process.cwd(), process.argv[2] ?? 'out');
if (!existsSync(out)) {
  console.error(`Missing ${out}. Run the build first.`);
  process.exit(1);
}

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(path));
    else if (/\.(html|js|mjs)$/.test(entry.name)) files.push(path);
  }
  return files;
}

const files = walk(out);
const hits = new Map<string, string[]>();
for (const file of files) {
  const text = readFileSync(file, 'utf8');
  for (const [label, re] of BANNED) {
    if (re.test(text)) hits.set(label, [...(hits.get(label) ?? []), relative(out, file)]);
  }
}

if (hits.size > 0) {
  for (const [label, list] of hits) {
    console.error(
      `Tracker check FAILED: "${label}" in ${list.length} files, e.g. ${list.slice(0, 3).join(', ')}`,
    );
  }
  process.exit(1);
}
console.log(`Tracker check OK: ${files.length} HTML and JS files, no trackers or consent banner.`);
