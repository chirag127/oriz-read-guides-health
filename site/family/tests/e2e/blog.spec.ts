import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, test } from '@playwright/test';

const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const ROUTES = [
  '/blog/family/',
  '/blog/family/family-money-and-paperwork/',
  '/blog/family/family-money-and-paperwork/wills-nominees-and-estate/',
  '/blog/family/family-money-paperwork-india/',
  '/blog/family/nomination-rules-india-2026/',
  '/blog/family/pocket-money-system-kids-india/',
  '/blog/family/building-adult-friendships-boundaries-india/',
  '/blog/family/dating-matrimonial-safety-india/',
  '/blog/family/senior-citizens-act-maintenance-claim/',
] as const;

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(err.message));
  return errors;
}

async function expectNoSeriousViolations(page: Page): Promise<void> {
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const severe = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  expect(
    severe.map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
  ).toEqual([]);
}

for (const route of ROUTES) {
  test(`smoke: ${route} returns 200, has canonical and passes axe`, async ({ page }) => {
    const errors = trackErrors(page);
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://oriz.in${route}`);
    await expectNoSeriousViolations(page);
    expect(errors).toEqual([]);
  });
}

test('pillar post renders TL;DR, TOCs, glossary popover, chart, mermaid, JSON-LD', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/blog/family/family-money-paperwork-india/');
  await expect(page.getByRole('heading', { name: 'TL;DR' })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Table of contents' })).toBeVisible();
  await expect(page.locator('[data-chart="bar"]')).toHaveCount(1);
  await expect(page.locator('[data-mermaid]')).toHaveCount(2);
  await expect(page.locator('button[popovertarget]').first()).toBeVisible();

  const types = await page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
    nodes.flatMap((n) => {
      const parsed = JSON.parse(n.textContent ?? '{}');
      return Array.isArray(parsed['@graph'])
        ? parsed['@graph'].map((g: { '@type'?: string }) => g['@type'])
        : [parsed['@type']];
    }),
  );
  expect(types).toEqual(expect.arrayContaining(['Article', 'BreadcrumbList', 'FAQPage']));
});

test('sensitive post renders no ad slot', async ({ page }) => {
  await page.goto('/blog/family/dating-matrimonial-safety-india/');
  await expect(page.locator('[data-oriz-ad-slot]')).toHaveCount(0);
});

test('theme defaults to light and retains explicit dark and system choices', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/blog/family/');
  const root = page.locator('html');
  const themeColor = page.locator('meta[name="theme-color"]');
  const themeMenu = page.locator('summary[aria-label="Theme"]');
  const status = page.locator('[data-oriz-theme-status]');

  await expect(page.locator('[data-theme-choice="light"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(root).not.toHaveClass(/\bdark\b/);
  await expect(themeColor).toHaveAttribute('content', '#f7f5f0');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBeNull();

  await themeMenu.click();
  await page.locator('[data-theme-choice="dark"]').click();
  await expect(status).toHaveText('Theme preference saved.');
  await expect(root).toHaveClass(/\bdark\b/);
  await expect(themeColor).toHaveAttribute('content', '#111820');
  await page.reload();
  await expect(page.locator('[data-theme-choice="dark"]')).toHaveAttribute('aria-pressed', 'true');
  await expect(root).toHaveClass(/\bdark\b/);

  await themeMenu.click();
  await page.locator('[data-theme-choice="system"]').click();
  await expect(status).toHaveText('Theme preference saved.');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('system');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(root).not.toHaveClass(/\bdark\b/);
  await expect(themeColor).toHaveAttribute('content', '#f7f5f0');
  await page.goto('/blog/family/family-money-paperwork-india/');
  await expect(page.locator('[data-theme-choice="system"]')).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root).toHaveClass(/\bdark\b/);
  await expect(themeColor).toHaveAttribute('content', '#111820');
});
