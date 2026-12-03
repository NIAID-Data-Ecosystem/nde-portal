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

Decisions from the filters pass (developer, 2026-12-03). Don't flag these again:

- `existsOptions.anyTooltip` ("One or more {{name}} is specified…") stays as
  worded.
- The checkbox's GTM events send the filter's display name. Kept, so renaming a
  filter in `filters-copy.json` also renames it in analytics.
- `useFilterQueries.ts` labels the exists terms `Any`/`No` (and the date's
  `Missing`) as data, not copy: the checkbox shows `existsOptions.any`/`none`,
  chosen by term, and the list's search still matches the data label.

## `diseases`

- `brushable-list-chart/brushable-bar-chart.tsx` names its brush with the
  keyboard instructions. The filters' date brush now has a short `aria-label`
  with the instructions as `aria-describedby` (developer, 2026-12-03). Apply the
  same fix.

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

## `src/utils/formatting`

- `formatResourceTypeForAPI` keeps its hard-coded display-label aliases
  (`resource catalog`, `computational tool`) on purpose (developer, 2026-12-03).
  It turns filter values from old links into API types, so it must keep
  accepting a label after `global.json` → `resourceTypes` renames it. Don't
  derive it from the JSON.

## `search`

- `CONTENT_TYPE_TOOLTIP` (`config/content-type.ts`) stays in code for the
  schema-definitions pass (developer, 2026-12-03). It stands in for the missing
  Content Type definition, `FILTER_CONFIGS` and the result card both read it,
  and its module must stay import-free. Don't flag it again.
