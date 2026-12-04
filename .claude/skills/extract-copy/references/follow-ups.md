# Follow-ups

Work that `/extract-copy` runs deferred, one entry per feature folder or page,
for the run that targets it. An entry holds only what the code can't tell that
run: decisions, couplings, and why something waited. The inventory script finds
the strings themselves.

- A run starts from its target's entry, if there is one.
- At the end of a run, add each shared feature it skipped, or merge it into its
  existing entry (one entry per folder). Delete entries and lines the run
  resolved, and anything no longer true.

## Server-error fallback

- `global.json` → `status.serverError`
  (`It’s possible that the server is experiencing some issues.`) is the one copy
  of this fallback (developer, 2026-12-04). Pages that render it read the global
  entry. Knowledge center's two fallbacks use a straight `'`, so switching them
  changes it to `’`.

## `src/views/search/components/filters`

Decisions from the filters pass (developer, 2026-12-03). Don't flag these again:

- `existsOptions.anyTooltip` ("One or more {{name}} is specified…") stays as
  worded.
- The checkbox's GTM events send the filter's display name. Kept, so renaming a
  filter in `filters-copy.json` also renames it in analytics.
- `useFilterQueries.ts` labels the exists terms `Any`/`No` (and the date's
  `Missing`) as data, not copy: the checkbox shows `existsOptions.any`/`none`,
  chosen by term, and the list's search still matches the data label.

## `advanced-search`

- The number input's operator options keep their `=`, `>`, `>=`, `<=`, `<`
  symbols for now (developer, 2026-12-03), although the Bounds rule asks for
  words. The labels and terms use words (`Greater than or equal to`). Don't
  flag the symbols again.

## `src/components/search-with-predictive-text`

- Skipped by the advanced-search pass. Its own pass comes once advanced search
  is done (developer, 2026-12-03), and its copy goes in
  `search-with-predictive-text-copy.json` even while only one page renders it.

## `src/components/error`

- Skipped by the advanced-search pass, for its own pass afterwards (developer,
  2026-12-03). `ErrorBanner` goes in `error-copy.json` with the rest of the
  folder, even while only advanced search renders it.
- Only `ErrorBanner`'s headings (`Errors`, `Warnings`, `Information`) are its
  own: the titles and messages it lists come from `advanced-search.json` →
  `common.queryErrors` and `queryBuilder.rawQuery.noResultsWarning`. Leave them
  there.

## `src/components/input-with-dropdown`

- Skipped by the ontology-browser pass. An approved fix waits for this pass
  (developer, 2026-12-04): `DropdownInput` requires `ariaLabel` and renders it
  as a second, visually hidden `<label htmlFor={id}>`, so a caller with its own
  visible label (the ontology browser's search) gives the input two labels.
  Make the hidden label optional, then drop the ontology search's `ariaLabel`.

## `src/components/checkbox-list`

- Skipped by the ontology-browser pass. Its select-all toggle's `Clear all`
  breaks the casing standard; `global.json` → `actions.clearAll` has
  `Clear All`.

## `src/components/page-container`

- Skipped by the about pass, for its own pass (`page-container-copy.json`).
  Every page renders it.

## `src/components/mdx`

- Skipped by the about pass, for its own pass (`mdx-copy.json`). It renders CMS
  markdown, so only its own fallbacks (the video tag message) are copy.

## `src/components/table`

- Skipped by the repository-matcher pass, for its own pass (`table-copy.json`).

## `src/components/search-input`

- Skipped by the repository-matcher pass, for its own pass
  (`search-input-copy.json`).

## `diseases`

- `brushable-list-chart/brushable-bar-chart.tsx` names its brush with the
  keyboard instructions. The filters' date brush now has a short `aria-label`
  with the instructions as `aria-describedby` (developer, 2026-12-03). Apply the
  same fix.

## `disclaimer`

Same code as `src/pages/about.tsx` had. Decisions from the about pass
(2026-12-04):

- The build-time `Request failed with status code …` message stays in code as
  technical: it copies axios's own error message, which the client-side path
  renders as-is in the same place.
- Its server-error fallback reads `global.json` → `status.serverError`.
- Apply the about pass's bug fixes (approved 2026-12-04): a failed build-time
  fetch must return `error`, never the caught error as `data`; no status glued
  to axios's message (`404Request failed…`); drop the never-set
  `contentError.name`.

## `home`

- `formatDomainName` (`TableWithSearch/helpers.tsx`: `'IID'`, `'Generalist'`)
  stays in code as it is (developer, 2026-12-02). Don't flag it again.

## `knowledge-center`

- The hero background, `ecosystem-hero-nodes.png`, is decorative (developer,
  2026-12-02). Home and login render it with `alt=''`, but
  `src/views/docs/components/HeroBanner.tsx` still gives it the long descriptive
  alt. Flag it so the same fix can be applied.

## `ontology-browser`

- The `NCBI Taxonomy` option name stays in code in `ONTOLOGY_BROWSER_OPTIONS`
  (`utils/api-helpers.ts`), the ontology's own name, shared with `/search`'s
  popup (developer, 2026-12-04). Don't flag it again.

## `repository-matcher`

Decisions from the repository-matcher pass (developer, 2026-12-04). Don't flag
these again:

- The dictionary terms' `label`s stay in code (`table-config.tsx`): they're the
  data values the table and filters show, and `DataDictionary` lists a term
  only when its label is present in the data. Only their descriptions are in
  `repository-matcher.json`.
- The filter drawer's `Reset` and `Done` stay page-owned for now, rather than
  global entries.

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
