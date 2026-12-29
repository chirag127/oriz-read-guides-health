import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Owner decision 2026-12-20: Cloudflare Web Analytics only (added at deploy time), no GA4, Clarity or
// PostHog, and no consent or cookie banner. The built-output check is scripts/check-trackers.ts.
const ROOT = process.cwd();
const BANNED = /@chirag127\/(?:oriz-)?consent|ConsentBanner|googletagmanager|gtag\(|GA4|CLARITY|POSTHOG/i;

function sourceFiles(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...sourceFiles(path));
    else if (/\.(astro|ts|tsx|mjs)$/.test(entry.name)) files.push(path);
  }
  return files;
}

describe('no trackers or consent banner', () => {
  it('has no consent package dependency', () => {
    const pkg = JSON.parse(readFileSync(resolve(ROOT, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    const deps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(deps)).not.toContain('@chirag127/consent');
    expect(Object.keys(deps)).not.toContain('@chirag127/oriz-consent');
  });

  it('has no banner or tracker code in src/', () => {
    const hits = sourceFiles(resolve(ROOT, 'src')).filter((file) => BANNED.test(readFileSync(file, 'utf8')));
    expect(hits).toEqual([]);
  });
});
