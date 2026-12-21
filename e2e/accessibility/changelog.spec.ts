/**
 * Accessibility tests for the Changelog route (`/changelog`).
 *
 * Strategy: run @axe-core/playwright WCAG 2.0/2.1 Level A + AA scans against the
 * rendered page. We report every violation in the HTML report but only FAIL the
 * build on `serious` or `critical` impact, so minor/moderate noise doesn't block
 * CI. See e2e/utils/axe.ts and the canonical repository-matcher.spec.ts.
 *
 * State coverage note — this route is intentionally a SINGLE state, not the
 * four-state matrix, because of how `src/pages/changelog.tsx` is built:
 *   - The page is fully static. It imports `CHANGELOG.md` (via asset/source) and
 *     `package.json` at build time and renders them through ReactMarkdown. There
 *     is no data hook, no API request, and therefore no loading/empty/error
 *     state to drive — nothing here is interceptable with `page.route`, and the
 *     content is deterministic across runs.
 * The only meaningful, reachable state is the populated changelog content, which
 * is what we scan below.
 */
import { expect, type Page, test, type TestInfo } from '@playwright/test';

import { runAxeScans } from '../utils/axe';

// --- Per-route configuration -------------------------------------------------

const ROUTE = '/changelog';

// --- Shared checks run in every state ---------------------------------------

async function runSharedChecks(page: Page, testInfo: TestInfo, state: string) {
  // Structural sanity — also proves the page rendered the intended chrome. The
  // page renders exactly one h1 ("Changelog"); the markdown's own `# Changelog`
  // title is suppressed by the component, and every version entry is an h2/h3.
  await expect(page.getByRole('main')).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Changelog', exact: true }),
  ).toBeVisible();

  // This route does not render the site-wide search bar (PageContainer's
  // `includeSearchBar` defaults to false and Changelog does not opt in), so
  // there is no primary form control to assert here.

  await runAxeScans(page, testInfo, state);
}

// --- Populated ---------------------------------------------------------------

test.describe('a11y: Changelog — populated content', () => {
  test('passes axe with the rendered changelog', async ({ page }, testInfo) => {
    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });

    // Wait for content that only the rendered changelog produces — the page h1
    // and the version badge — so we know the markdown finished rendering before
    // we scan.
    await expect(
      page.getByRole('heading', { level: 1, name: 'Changelog', exact: true }),
    ).toBeVisible();
    // The badge is configs/content/changelog.json -> header.versionBadge.
    await expect(page.getByText(/^Version \d/)).toBeVisible();

    await runSharedChecks(page, testInfo, 'populated');
  });
});
