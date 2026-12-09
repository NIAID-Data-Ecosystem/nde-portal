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
  entry.
- Program collections, diseases and features stopped showing `error.message`,
  the developer error their fetchers throw: they always show
  `status.serverError`, and the fetchers log the details (developer,
  2026-12-07/08). Flag the same in pages whose fetchers throw developer
  messages.

## Suggest-a-source link

- `home.json` → `resources.helpLinks` (`suggest-source`) and `sources.json` →
  `header.suggestSource` both link to the GitHub `suggest-a-source.yml`
  template, the current one (developer, 2026-12-07), with the same label. They
  are separate entries, so change both together. Moving them to one
  `global.json` entry wasn't decided.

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

## `src/components/table-of-contents`

- Skipped by the sources pass, for its own pass (`table-of-contents-copy.json`).
  Resources, program collections, diseases and features render it too.
- The sources page appends a markdown link (`Visit {{name}} website`) to each
  API description it passes to `StyledCardDescription`, so that component must
  keep rendering markdown. It renders with `rehype-raw`, so raw HTML in an API
  description renders too: flag it.

## `src/components/badges`

- Skipped by the sources pass, for its own pass (`badges-copy.json`): the preset
  labels and tooltips in `config.ts`. The sources page's NIAID badge is page
  copy (`sources.json` → `common.niaidBadge`), not a preset.

## `src/components/brush`

- The brush keyboard instructions are in two files, word for word:
  `filters-copy.json` → `dateFilter.brush.instructions` and `diseases.json` →
  `charts.treemapList.brush.instructions`. Both describe
  `useBrushKeyboardNavigation`. Kept separate for now (developer, 2026-12-08);
  this pass should give both brushes one copy in `brush-copy.json`.

## `src/components/info-label`

- Its tooltip opens on hover only: the trigger is a `Text`, not focusable, so
  keyboard and screen-reader users never reach the content. Seen in the diseases
  pass (log scale, facet labels, the IID/Generalist legend definitions). Flag it
  in this pass.

## `src/components/bookmark-buttons`

- Skipped by the saved pass, for its own pass (`bookmark-buttons-copy.json`):
  the default labels (`Save this resource`, `Remove from saved`, `Save`,
  `Saved`). `BookmarkIconButton`'s tooltip shows its whole `aria-label`, so the
  saved page's labels, which name the item, show the full name in the tooltip.

## `src/components/alert`

- Skipped by the saved pass, for its own pass (`alert-copy.json`): `Read More`
  and `Read Less` are text toggles, so sentence case under the casing standard.

## `src/hooks/useUserData`

- Its error messages (`Unable to load your saved queries and resources…`,
  `Couldn't save your preferences…`) are copy that search, resources, saved,
  settings and welcome show. Skipped by the saved pass; needs its own pass.

## `src/utils/auth`

- Its login error messages (`{{label}} is temporarily unavailable…`,
  `Signing in with {{label}} could not be completed…`) are copy, shown by the
  login error banner. Skipped by the login pass; needs its own pass. The
  provider labels (`GitHub`, `ORCID`, `NIH Login`) are product names and stay.
- Login button text is page copy, in `login.json` → `providers.loginText` keyed
  by provider id, not in `KNOWN_PROVIDERS` (developer, 2026-12-09).

## `src/components/navigation-bar`

- Nav labels come from `site.config.json` where it describes the nav (developer,
  2026-12-09): the account menu is `navigation.account` (its fallback label
  `Account`, and its links from the pages' `nav`), and the login button reads
  `pages['/login'].nav.label`. `Log Out` and `Loading...` are `global.json`
  entries (`actions.logOut`, shared with the settings page; `status.loading`).
  Only the aria-labels and the new-tab hint are in `navigation-bar-copy.json`.
- The account menu isn't filtered by `env`, unlike the primary nav: `/saved`'s
  `env` (dev, staging) would hide it in production, where auth is on.

## `src/components/footer`

- All footer copy is in `site.config.json` → `footer` (developer, 2026-12-09):
  the data-harvest link (`dataHarvest`, filled with `{{date}}`, shown once the
  date loads) and the last-update link's wording (`contentUpdate`), which
  `scripts/generate-footer-content.ts` reads to write `lastUpdate` at build
  time. Edit `contentUpdate`, not `lastUpdate`.
- The Disclaimer link keeps `isExternal: true`, although `/disclaimer` is a
  portal page, so it looks like the other policy links (developer, 2026-12-09).
  Don't flag it again.

## `src/components/logos`

- Skipped by the nav-bar pass, for its own pass (`logos-copy.json`): the logo's
  `alt` (`NIAID Data Ecosystem Logo`). The nav bar and footer render it.

## `src/components/search-input`

- Skipped by the repository-matcher pass, for its own pass
  (`search-input-copy.json`).
- `SearchInput` uses the caller's `ariaLabel` copy as the input's `id` and its
  hidden label's `htmlFor` (seen in the program-collections pass), so the id
  has spaces and changes whenever the copy does. Flag it in this pass.

## `diseases`

- The strings that came from `disease-page.json` (`showcase`, the chart headings
  and descriptions, `external`) still render through `MarkdownContent` and
  `fillTemplatePlaceholders` (react-markdown; `{{Topic}}` capitalizes the
  value). Keep them there: RichText changes the DOM. `MarkdownContent` dropped
  `rehype-raw` (developer, 2026-12-08), so HTML in those templates shows as
  text; `IntroSection` keeps it for the CMS description and image caption.
- The chart analytics categories are fixed values in code
  (`DISEASE_ANALYTICS_CATEGORIES`, the facets' `analyticsLabel`), so renaming
  copy doesn't rename them (developer, 2026-12-08). Event labels still send
  display text (`global.json` → `resourceTypes`, `formatConditionsOfAccess`):
  not decided.

## `features`

- The list cards' button text is the page title, the same as the card's title.
  Kept as it is (developer, 2026-12-08). Don't flag it again.

## `settings`

- The page's own `SETTINGS_COPY` (heading, subtitle, section titles, `Log Out`)
  is still in `src/pages/settings.tsx`. Its section titles
  (`Communication preferences`, `Search preferences`) are sentence case next to
  the shared toggles' Title Case labels: flag them in this pass.
- `/settings` is in `site.config.json` since the nav-bar pass (developer,
  2026-12-09): SEO title `Settings`, nav label `Account Settings` for the
  account menu. Breadcrumbs prefer a page's nav label, so the page passes
  `breadcrumbsTitle` from its own heading to keep `Settings`. Move that to the
  page's heading key when this pass extracts it.
- `/settings`, `/saved` and `/welcome` set `preventIndexing` (developer,
  2026-12-09), but `/settings` has no `env`, so the sitemap still lists it.

## `saved`

- The page is `Saved Searches`, as its nav label and SEO title say; what it
  lists are "queries" (`Saved Queries`), and the search page's bookmark labels
  say query too (developer, 2026-12-09). The welcome tips still say "To save a
  search": not decided.
- `SavedTableSection`'s default `noItemsState` (`common.noItems.body`) never
  renders: both callers pass their own. Extracted at parity; removing it isn't
  decided.

## `welcome`

- `welcome.json` names two user-menu items in its copy, `Saved Searches` and
  `Account Settings`, as literal text (developer, 2026-12-08). The menu's own
  labels are `site.config.json` → `pages['/saved'].nav` and
  `pages['/settings'].nav`, so renaming one there doesn't update the welcome
  page: change both.

## `home`

- `global.json` → `contact.email` holds the contact address (developer,
  2026-12-07); the updates page reads it. `home.json` → `resources.helpLinks`
  (`ask-question`) still hard-codes it: switch to `mailto:{{email}}`. The
  footer's copy in `site.config.json` stays.
- `fetchNews` (`NewsCarousel.tsx`) rethrows `err.response`, which is undefined
  when a request gets no response. The updates page guards against it
  (`error?.message`). Home's carousel query still reads `error.message`. Flag it
  in the home pass.

## `ontology-browser`

- The `NCBI Taxonomy` option name stays in code in `ONTOLOGY_BROWSER_OPTIONS`
  (`utils/api-helpers.ts`), the ontology's own name, shared with `/search`'s
  popup (developer, 2026-12-04). Don't flag it again.

## `repository-matcher`

Decisions from the repository-matcher pass (developer, 2026-12-04). Don't flag
these again:

- The dictionary terms' `label`s stay in code (`table-config.tsx`): they're the
  data values the table and filters show, and `DataDictionary` lists a term only
  when its label is present in the data. Only their descriptions are copy, in
  `global.json` → `researchDomains` (developer, 2026-12-08).
- The filter drawer's `Reset` and `Done` stay page-owned for now, rather than
  global entries.

## `resources`

- Kept with only the first word capitalized, for now (developer, 2026-12-01).
  Don't flag again: `resources.json` → `provenance.sourceInformation` and
  `collectionInformation.label`, `exampleOfWork` labels,
  `dataCollection.actionProcess.nameFallback`.
- The About section's Research Domain shows each `genre` as the API sends it,
  not the `global.json` → `researchDomains` labels (developer, 2026-12-08).
  Don't flag it again.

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
