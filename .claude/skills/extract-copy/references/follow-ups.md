# Follow-ups

Work that `/extract-copy` runs deferred, one entry per feature folder or page,
for the run that targets it. An entry holds only what the code can't tell that
run: decisions, couplings, and why something waited. The inventory script finds
the strings themselves.

- A run starts from its target's entry, if there is one.
- At the end of a run, add each shared feature it skipped, or merge it into its
  existing entry (one entry per folder). Delete entries and lines the run
  resolved, and anything no longer true.

## `src/views/search/components/filters`

Skipped by the search run: `FILTER_CONFIGS` (`config.ts`) is also read by
`src/views/saved/table-config.tsx`, `date-filter` is rendered by
`src/components/visualizations/histogram`, and `list.tsx`/`section.tsx` by the
repository matcher.

- The category names in `config.ts` ("Shared / Dataset", "Computational Tool",
  "Sample", "Data Collection") are sidebar headings and also `===`/`case` logic
  (the inventory's `compare` lines). Decouple them with ids in this pass.
- `components/filters.tsx` keys the category accordion items by `category` and
  each `FiltersSection` by `name`, both display text. Left on purpose
  (developer, 2026-12-01); switch them to stable ids in the same pass.
- `filters-chart-toggle.tsx` holds the search-only `FiltersDisclaimer` beside
  the shared toggle.

## `home`

- `formatDomainName` (`TableWithSearch/helpers.tsx`: `'IID'`, `'Generalist'`)
  stays in code as it is (developer, 2026-12-02). Don't flag it again.

## `knowledge-center`

- The hero background, `ecosystem-hero-nodes.png`, is decorative (developer,
  2026-12-02). Home and login render it with `alt=''`, but
  `src/views/docs/components/HeroBanner.tsx` still gives it the long descriptive
  alt. Flag it so the same fix can be applied.

## `resources`

- Kept with only the first word capitalized, for now (developer, 2026-12-01).
  Don't flag again: `resources.json` → `provenance.sourceInformation` and
  `collectionInformation.label`, `exampleOfWork` labels,
  `dataCollection.actionProcess.nameFallback`.
