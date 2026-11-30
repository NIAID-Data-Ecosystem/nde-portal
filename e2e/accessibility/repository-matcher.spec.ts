/**
 * Accessibility tests for the Repository Matcher route (`/repository-matcher`).
 *
 * Strategy: run @axe-core/playwright WCAG 2.0/2.1 Level A + AA scans against the
 * rendered page. We report every violation in the HTML report but only FAIL the
 * build on `serious` or `critical` impact, so minor/moderate noise doesn't block
 * CI. See e2e/utils/axe.ts and the canonical about.spec.ts.
 *
 * The route reads two client-side endpoints (both via `useSourcesList`), mocked
 * per state so the page is deterministic and never touches the live network:
 *   - `**​/query*`    — ResourceCatalog search (useResourceCatalogs)
 *   - `**​/metadata*` — repository metadata (fetchMetadata)
 *
 * State coverage: loading / empty / populated / error, plus the customize
 * columns popover. The error state used to be indistinguishable from the empty
 * one (the page ignored the hook's `error`); the shared DataTable now renders
 * an alert in its place. The mocks answer 404, which the fetch helpers don't
 * retry, so only React Query's own backoff (~7s) delays it.
 */
import { expect, type Page, test, type TestInfo } from '@playwright/test';

import { runAxeScans } from '../utils/axe';
import {
  expectNoSkeletonsLoading,
  expectSkeletonsLoading,
} from '../utils/skeleton';

// --- Per-route configuration -------------------------------------------------

const ROUTE = '/repository-matcher';

// External API(s) this route depends on (NOT under `/api/` — they're the NDE
// query + metadata endpoints). Mock both so the page never hits the network.
const API_GLOBS = ['**/query*', '**/metadata*'];

// A ResourceCatalog hit (served from `**/query*`). Catalog records carry no
// `_RepoMatcherApproved`, so it survives the route's enrichment filter via the
// `creativeWorkStatus === 'Accepting Data'` fallback (and is not a Data/Sample
// Repository), so it renders as a populated table row.
const RESOURCE_CATALOG_FIXTURE = {
  _id: 'catalog-accessibility-fixture',
  '@type': 'ResourceCatalog',
  name: 'Accessibility Fixture Catalog',
  description:
    'A deterministic resource catalog fixture used to verify the enriched repository matcher page.',
  url: '/resources/catalog-accessibility-fixture',
  creativeWorkStatus: 'Accepting Data',
  genre: ['IID'],
  conditionsOfAccess: 'Open',
  healthCondition: [{ name: 'Influenza' }],
  infectiousAgent: [{ name: 'Influenza A virus' }],
  species: [{ name: 'Human' }],
  measurementTechnique: [{ name: 'Sequencing' }],
  topicCategory: [{ name: 'Genomics' }],
  temporalCoverage: [{ startDate: '2020-01-01', endDate: '2024-12-31' }],
  license: 'CC-BY-4.0',
};

// A repository source (served from `**/metadata*`). `_RepoMatcherApproved` and
// neither a Data nor Sample Repository, so it survives enrichment too.
const METADATA_FIXTURE = {
  build_date: '2026-06-17T00:00:00Z',
  src: {
    fixtureRepository: {
      sourceInfo: {
        identifier: 'fixture-repository',
        name: 'Accessibility Fixture Repository',
        description:
          'A deterministic repository fixture that exercises the metadata-enriched table state.',
        url: '/resources/fixture-repository',
        _RepoMatcherApproved: true,
        creativeWorkStatus: 'Accepting Data',
        collectionType: ['Resource Catalog'],
        genre: ['Generalist'],
        conditionsOfAccess: 'Registered',
        healthCondition: [{ name: 'COVID-19' }],
        infectiousAgent: [{ name: 'SARS-CoV-2' }],
        species: [{ name: 'Human' }],
        measurementTechnique: [{ name: 'Proteomics' }],
        topicCategory: [{ name: 'Immunology' }],
        temporalCoverage: [{ name: 'Current' }],
        license: 'https://creativecommons.org/licenses/by/4.0/',
      },
    },
  },
};

// --- Shared checks run in every state ---------------------------------------

/**
 * The axe scans every state runs: a full WCAG A/AA scan, a focused
 * color-contrast scan, and a focused button/link-name scan, each reported
 * separately, plus a screenshot. Split out from runSharedChecks so the
 * interaction states (open popover, expanded filter) can run the same scans
 * without the resting-layout structure/form assertions, which can flake when a
 * portal is covering the page chrome.
 */
async function runSharedChecks(page: Page, testInfo: TestInfo, state: string) {
  // Structural sanity — also proves the page rendered the intended chrome.
  await expect(page.getByRole('main')).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 1, name: 'Repository Matcher' }),
  ).toBeVisible();

  // Forms: the search input is the primary form control on the route and must
  // be programmatically labelled (ariaLabel on the SearchInput).
  const search = page.getByRole('textbox', { name: /search repositories/i });
  await expect(search).toBeVisible();
  await expect(search).toBeEditable();

  await runAxeScans(page, testInfo, state);
}

/** Fulfill both endpoints with the populated fixtures and wait for the enriched
 * table — the shared setup for the interaction scans below. */
async function gotoPopulated(page: Page) {
  await page.route('**/query*', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        hits: [RESOURCE_CATALOG_FIXTURE],
        total: 1,
        facets: null,
      }),
    }),
  );
  await page.route('**/metadata*', route =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(METADATA_FIXTURE),
    }),
  );
  await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });
  await expect(
    page.getByRole('link', { name: 'Accessibility Fixture Catalog' }),
  ).toBeVisible();
}

// --- Loading -----------------------------------------------------------------

test.describe('a11y: Repository Matcher — loading', () => {
  test('passes axe while loading', async ({ page }, testInfo) => {
    // Keep both data endpoints pending so the route stays in its skeleton state.
    for (const glob of API_GLOBS) {
      await page.route(glob, () => new Promise<void>(() => {}));
    }
    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });

    // Wait for the heading plus a loading skeleton row. Skeletons have no
    // accessible surface, so e2e/utils/skeleton.ts detects them by their
    // styles instead.
    await expect(
      page.getByRole('heading', { level: 1, name: 'Repository Matcher' }),
    ).toBeVisible();
    await expectSkeletonsLoading(page);
    // Prove we're not already in the empty or populated DOM.
    await expect(page.getByText('No repositories match')).toHaveCount(0);
    await expect(
      page.getByRole('link', { name: 'Accessibility Fixture Catalog' }),
    ).toHaveCount(0);

    await runSharedChecks(page, testInfo, 'loading');
  });
});

// --- Empty -------------------------------------------------------------------

test.describe('a11y: Repository Matcher — empty', () => {
  test('passes axe with no matching repositories', async ({
    page,
  }, testInfo) => {
    // Resolve both endpoints with empty payloads so the route renders its
    // completed no-results UI instead of skeletons or enriched rows.
    await page.route('**/query*', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ hits: [], total: 0, facets: null }),
      }),
    );
    await page.route('**/metadata*', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          build_date: METADATA_FIXTURE.build_date,
          src: {},
        }),
      }),
    );

    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });

    // Wait for the user-facing empty-state message.
    await expect(page.getByText('0 results')).toBeVisible();
    await expect(page.getByText('No repositories match')).toBeVisible();
    await expect(
      page.getByText('Try clearing some filters or broadening your search.'),
    ).toBeVisible();
    await expectNoSkeletonsLoading(page);

    await runSharedChecks(page, testInfo, 'empty');
  });
});

// --- Populated ---------------------------------------------------------------

test.describe('a11y: Repository Matcher — populated', () => {
  test('passes axe with enriched table data', async ({ page }, testInfo) => {
    // Fulfill both endpoints with fixtures that survive the enrichment filter
    // so the page reaches a deterministic, fully-loaded populated table.
    await page.route('**/query*', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          hits: [RESOURCE_CATALOG_FIXTURE],
          total: 1,
          facets: null,
        }),
      }),
    );
    await page.route('**/metadata*', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(METADATA_FIXTURE),
      }),
    );

    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });

    // Wait for both enriched rows (1 catalog + 1 repository) so scans and the
    // report screenshot capture the real populated UI, not the skeleton shell.
    await expect(page.getByText('2 results')).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Accessibility Fixture Catalog' }),
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Accessibility Fixture Repository' }),
    ).toBeVisible();
    await expect(page.getByText('No repositories match')).toHaveCount(0);
    await expectNoSkeletonsLoading(page);

    await runSharedChecks(page, testInfo, 'populated');
  });
});

// --- Interaction states ------------------------------------------------------
//
// The states above scan the table at rest. This scans distinct markup that only
// exists after a user action and that a resting scan never sees (axe skips
// hidden nodes; the popover is mounted-on-open). We scan the open popover at
// rest; we don't drive a keyboard drag inside it — the dnd-kit drag-overlay
// a11y surface is already covered (as a known issue) by advanced-search.spec.ts.
//
// NOT scanned: the Filters panel. Its sections render EXPANDED by default in the
// populated state, so their checkbox term lists are already in the resting DOM
// and covered by the populated scan above — expanding another is "more of the
// same".

// --- Customize Columns popover (SelectAndSortPopover) -------------------------

test.describe('a11y: Repository Matcher — error', () => {
  test('passes axe when the repositories fail to load', async ({
    page,
  }, testInfo) => {
    for (const glob of API_GLOBS) {
      await page.route(glob, route =>
        route.fulfill({ status: 404, json: { message: 'Not found' } }),
      );
    }
    await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });

    await expect(
      page.getByRole('alert').filter({ hasText: /could not be loaded/i }),
    ).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText('No repositories match')).toHaveCount(0);

    await runSharedChecks(page, testInfo, 'error');
  });
});

test.describe('a11y: Repository Matcher — customize columns popover', () => {
  test('passes axe with the customize-columns popover open', async ({
    page,
  }, testInfo) => {
    await gotoPopulated(page);

    // The toolbar's "Customize Columns (n/n)" button opens a Popover
    // (src/components/select-and-order-popover) whose checkbox + reorder list is
    // not in the DOM until opened.
    await page.getByRole('button', { name: /customize columns/i }).click();
    await expect(page.getByPlaceholder('Search columns')).toBeVisible();

    await runAxeScans(page, testInfo, 'customize-columns-popover');
  });
});
