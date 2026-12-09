# Copy extraction conventions

The copy-string syntax and the `RichText` / `formatText` API are documented in
`src/components/rich-text/README.md`. This file covers where copy goes, what
counts as copy, and how JSX becomes copy strings. It holds rules, not the repo's
current state: find deviations with the inventory script or a targeted search,
and keep deferred decisions in `follow-ups.md`.

## Where copy lives

Agreed with the developer 2026-12-02. Each piece of copy goes in the narrowest
scope that owns it:

- **One page:** `configs/content/<page>.json`, named after the route (`/` is
  `home`; `knowledge-center`, `repository-matcher`). Import as `<PAGE>_COPY`
  (`HOME_COPY`, `KNOWLEDGE_CENTER_COPY`).
- **A feature or component that two or more pages render:**
  `<folder-name>-copy.json` in the feature's root folder, wherever it lives
  (`src/components/select-and-order-popover/select-and-order-popover-copy.json`,
  `src/views/search/components/filters/filters-copy.json`). Import as
  `<FOLDER_NAME>_COPY` (`SELECT_AND_ORDER_POPOVER_COPY`).
- **Vocabulary standardized on purpose across the app:**
  `configs/content/global.json`, imported as `GLOBAL_COPY`.
- **Site name, nav labels, breadcrumbs, SEO:** `configs/site.config.json`, as
  today, the account menu included (`navigation.account`). Reference it; never
  copy its values into `global.json`.

Ownership details:

- **Page or feature.** A folder whose exports render on only one page holds that
  page's copy, even under `src/components` (`resource-sections` →
  `resources.json`). Once a second page renders it, it's a feature with its own
  file, and its copy stays with it however many pages use it. A shared subfolder
  inside a page-owned folder (`resource-sections/components/navigation`) is its
  own feature.
- **Feature files.** One per feature, in its root folder, named after the folder
  exactly (kebab-case plus `-copy.json`). The name never has to be invented, and
  `src/**/*-copy.json` finds them all. Subcomponents read their feature's file.
  Files inside the feature import it relatively; consumers elsewhere import it
  from `src/…`.
- **`global.json`** holds only vocabulary standardized on purpose
  (`toggles.showMore`: `Show more`; `resourceTypes`, the `@type` labels;
  `researchDomains`, the `genre` labels with their definitions; `cmsPage`, the
  last-updated line and empty state of CMS pages; later `Cancel`, `Close`), the
  brand name and the contact email. Before adding an entry anywhere, check
  whether `global.json` already has one that fits. A new global entry needs the
  developer's approval.
- **The same text isn't the same copy.** Share a string only when it's the same
  concept and should always change together. Matches by coincidence stay in
  their own files and sections.
- **Extracting a page** extracts only its own copy. Shared features it renders
  keep their copy unchanged and are reported as candidates for their own feature
  pass (`/extract-copy src/views/search/components/filters`).
- **Existing shared files** are reviewed section by section, with a recommended
  owner for each. Nothing is moved or renamed wholesale.
- Split a page file into `configs/content/<page>/<area>.json` only past roughly
  400 lines, and ask first. Don't create a file until something goes in it.

### Route table

A route's page file is `src/pages/<route>.tsx` (or
`src/pages/<route>/[[...slug]].tsx`), its feature folder is `src/views/<route>`
when that exists, and its content file is `<route>.json`. Exceptions:

- `home`: `src/pages/index.tsx`, `src/views/home`
- `advanced-search`: `src/components/advanced-search`
- `knowledge-center`: `src/views/docs` and `src/views/integration`
- `resources`: `src/components/resource-sections` (its `navigation` is a shared
  feature → `navigation-copy.json` beside it) and
  `src/utils/formatting/formatSample.ts`
- `updates`: `src/views/news`. The `news` route is its page file only.
- `settings`: `src/pages/settings.tsx` and `src/components/settings`, which the
  welcome page renders too. That feature's copy is in `settings.json`, not a
  `settings-copy.json` (developer, 2026-12-08).

Folders are a starting point. Ownership is still checked per export (see
SKILL.md, step 2). If a target can't be resolved unambiguously, ask.

## JSON shape

```json
{
  "hero": { "heading": "…", "subtitle": "…" },
  "gettingStarted": {
    "title": "…",
    "description": "…",
    "image": { "src": "/assets/…png", "alt": "…" },
    "cta": { "label": "…", "href": "/knowledge-center/…" }
  },
  "topics": {
    "heading": "…",
    "cards": [
      {
        "id": "diseases",
        "title": "…",
        "href": "/diseases",
        "description": "…"
      }
    ]
  }
}
```

- Top-level keys are the page's sections, **in the order they appear on the
  page**, after an optional `common` (see "Repetition within a file"). Name a
  section for what it is (`resourcesTable`), not after its component
  (`tableWithSearch`). No `sections` wrapper. Avoid nesting that groups nothing.
- Keys are camelCase. Use this vocabulary for leaves where it fits:
  - `heading`: a section heading element
  - `title`: a card, dialog or alert title
  - `subtitle`, `description`, `body`
  - `label`: buttons, controls, fields, column headers
  - `placeholder`, `ariaLabel`, `tooltip`
  - `image: { src, alt }`
  - `cta: { label, href }`
  - `emptyState: { title, body }`
- Keys ending in `ariaLabel`, `placeholder` or `alt` are always plain strings:
  `content-files.test.ts` fails on `**bold**`, links or tags in them. It doesn't
  check single `*…*` or `_…_` on purpose: plain text uses them as wildcards and
  in names (`*flu*`, `_id_`), and the parser reads those as italics. Check
  italic-looking text in plain fields by eye.
- List items are objects with a stable kebab-case `id`.
- Values are strings, plus the arrays and objects that hold them. Keep
  non-string data (`isExternal: true`) only where the existing JSON already has
  it.
- One sentence or paragraph is one string. Never split a sentence across keys,
  and never build it from fragments in code.

## Ownership: where each piece of copy goes

- **A literal in a file only the target renders:** `<route>.json`.
- **A literal the target's own files pass as a prop to a shared component:**
  `<route>.json`. It's the call site's copy.
- **A literal inside a shared component** (`src/components/**`, or rendered by
  other pages): skipped and reported as a candidate for its own feature pass.
  When that feature is the target: its `<folder-name>-copy.json`, or its page
  file if it has its own page (`advanced-search.json`).
- **A standard UI word or phrase** (`Show more`, `Hide`, `Close`):
  `global.json`, reusing an existing entry. A new entry only with the
  developer's approval.
- **Text that must change together everywhere** (portal name in prose): stays in
  the page file. Suggest `global.json` in the report, and move it only with the
  developer's approval. The contact email is already there: `contact.email`,
  filled into `mailto:{{email}}` hrefs (`formatText`, or RichText `values`).
- **Identical by coincidence on two pages:** each page's own file.
- **Route nav labels, breadcrumbs, SEO:** `site.config.json`. Reference it,
  never copy it. SEO text hard-coded in a page (a per-item description) moves
  into that page's `seo` there, as a `{{placeholder}}` template filled with
  `formatText`, but only with the developer's approval: otherwise the skill
  never edits `site.config.json`.
- **API or CMS content:** untouched.

### Repetition within a file

Agreed with the developer 2026-12-02:

- **Same pattern, different noun:** one template with a placeholder, filled in
  code, rather than one string per noun. `resources.json` → `identifiers` stores
  `Copy {{label}}` and `{{label}} Copied!` once for Resource ID, NCTID and DOI.
  Only when the placeholder is a value (a label, a name). Never assemble a
  sentence from phrases (`{{label}} about {{name}}`, where the label is itself
  `Show more`).
- **The same string in several sections of one page, for the same concept:** a
  `common` section at the top of that page's file (`resources.json` →
  `common.noName`). App-wide vocabulary goes in `global.json` instead.
- **Coincidental matches** (a `Name` column in three tables) stay where they
  are.

## Classification

**Extract**

- JSX text: headings, paragraphs, button and link labels.
- String props that render: `title`, `label`, `header`, `description`,
  `placeholder`, `aria-label`/`ariaLabel`, `alt`, `tooltip`/`content`,
  `emptyState`.
- Images with a non-empty `alt`: extract `{ src, alt }` together. Hero
  backgrounds and card illustrations both qualify.
- Hrefs inside sentences, and CTA hrefs together with their labels.
- Static card and link lists (`TOPIC_CARDS`), and labels in module-level config
  (column headers).
- User-facing empty, error and notification messages that are static.

**Exclude** (and say why in the report)

- **API:** `SCHEMA_DEFINITIONS[…]` text, values from API responses (`item.name`,
  `abstract`), metadata names and tooltips.
- **CMS:** anything from Strapi or `getStaticProps` props (news, events,
  features cards' `name`/`shortDescription`, about/disclaimer bodies).
- **Already externalized:** `getPageSeoConfig(...)`, `siteConfig.pages[...]` nav
  labels.
- **Data configs:** `sample-queries.json`, `advanced-search-fields.json`. Their
  labels are coupled to query logic. (Search-suggestion lists a page shows as
  buttons are _page copy_: move the whole list, titles and search terms, into
  the page's file, as `home.json` → `hero.searchSuggestions.queries` does.)
- **Technical:**
  - ids (`id='getting-started-card'`), query keys, routes used as logic
    (`pathname: '/search'`), CSS values, `colorPalette`, test ids, enum values
    (`'ResourceCatalog'`), analytics event names
  - developer-facing errors and logs (`throw new Error('Data fetching error…')`,
    `console.*`, `'' + err`)
- **Glue:** whitespace or punctuation alone between dynamic values (the
  `{' '}&mdash;` between a CMS date and a description).
- **Decorative images:** `alt=""`, and their `src`.

**Flag** (report, never fix silently)

- **Copy problems:** typos, missing punctuation, capitalization that breaks the
  casing standard (below), plural bugs (`{n} results` when `n` is 1). When the
  developer asks for a plural fix, use plural forms (see the next section).
- **Accessibility:** vague or repeated accessible names (`aria-label='close'` on
  every filter tag), missing alt, alt that repeats visible text.
- **Copy used as logic or as React keys:** `route.title.includes('question')`
  (the inventory's `compare` lines). Decouple it with an `id` only when
  extraction needs it, with identical behaviour, and report it.
- **Ids shown as text:** an enum value or id rendered as a visible label, often
  cased only by CSS `textTransform` (chart types `pie`/`bar`). The inventory
  can't see these. The fix is labels in the JSON keyed by the id; parity keeps
  the DOM text and the CSS, so dropping the CSS casing needs approval. A `@type`
  shown as text reuses `formatAPIResourceTypeForDisplay` (labels in
  `global.json` → `resourceTypes`; `fallback: 'type'` for types the portal
  doesn't hold).
- **Formatters over API values** (`formatDomainName`) stay in code as functions.
  The labels they return come from `global.json` when it has them
  (`researchDomains`).
- Copy found inside data configs.
- Legacy sources that other code still uses.
- Shared components seen but skipped (listed in their own report section).

**Not flagged: schema definition items.** Schema definition labels get their own
pass (developer, 2026-12-02). Don't flag text that repeats or patches a
`schema-definitions.json` name or description, such as a "Conditions of Access"
column header or code that capitalizes a definition. Hard-coded labels like
these are still extracted as page copy.

### Casing standard

Agreed with the developer 2026-12-01, toggles added 2026-12-02:

- **Title Case:** page and section headings, card titles, section and nav
  labels, tab labels, column headers, and **buttons**, including links styled as
  buttons (`InternalLinkButton`, `Button asChild`) and a button's own tooltip
  and `aria-label` (`Visual Summary`, `Back to Home`, `Select All`, `Clear All`,
  `Copy Resource ID`).
- **Sentence case:** text links and link sentences, menu and sort options,
  placeholders, other `aria-label`s and tooltips, table captions, and the titles
  of alerts, empty states and errors
  (`Learn more about {{name}} on the Sources page`, `No items match`,
  `List of downloadable files`).
- **Sentence case, too: show/hide controls styled as text,** even though they
  are buttons: `CollapsibleTextTrigger`, accordion control labels
  (`data-accordion-control`), and `variant='unstyled'` underlined buttons
  (`Show more`, `Hide`, `Show details`, `Show metadata`, `Show hidden terms`,
  and the table cells' `Show 3 more` / `Show less`). Their `aria-label`s start
  with the visible label (`Show more about {{name}}`). A real button that loads
  more stays Title Case (`Show More` on the updates page, an outline button).
- Proper nouns and product names keep their capitals in both
  (`Knowledge Center`, `NIAID`, `Discovery Portal`, `GitHub`).

Flag deviations with the fix, and change them only when the developer asks. Find
them in the inventory of the target's scope, or with a search across the app
(`grep -rn "Clear all" src configs`) when a fix should apply everywhere. Strings
the developer decided to keep as they are, for now, are listed in
`follow-ups.md`; don't flag those again.

### Bounds

Write lower and upper bounds as `≥ {{value}}` and `≤ {{value}}` (developer,
2026-12-09), never `>`/`<`, `>=`/`<=` or `{{value}}+`: `>` means "more than",
not "at least", and screen readers drop `>=` and `+` when punctuation is turned
off. They always speak `≥`/`≤` ("greater-than or equal to").

### Numbers

Numbers shown to users have thousands separators (`1,000`, not `1000`), added
in code (`toLocaleString()`, or `formatNumber` in `src/utils/helpers.ts`) before
they fill a `{{value}}`. Flag numbers shown without them.

## How each string is consumed

- **raw:** plain text, as a child or a string prop.
  `{HOME_COPY.topics.heading}`, `alt={COPY.image.alt}`
- **`formatText`:** plain text with `{{placeholders}}`, as a child or a string
  prop. `formatText(COPY.searchLabel, { name })`
- **`RichText`:** markup, links, inline components, or React-node values.
  `<RichText text={COPY.intro} />`
- **`pluralForm`:** text that varies with a count. The JSON value is
  `{ "one": …, "other": … }`: `other` is required, `one` may leave values out
  (`About the Funder`) but can't add its own.
  `formatText(pluralForm(COPY.resultCount, n), { count: n })`. The content check
  compares the forms with each other only. It doesn't know which values the call
  site passes, so a value missing there still shows only as a `[RichText]`
  warning in development.

Use the lightest mode that reproduces the original. Markup only works in
`RichText` fields, so never put `**`/`[…](…)` into a raw or `formatText` string.

## From JSX to a copy string

**Whitespace** (how JSX compiles text):

- Text on one line keeps its spaces.
- A line break between two pieces of text, plus the indentation around it,
  becomes **one space**.
- A line break next to a tag or `{expression}` is **removed**, along with its
  indentation.
- `{' '}` is a literal space.
- Leading and trailing whitespace of the whole string should be empty. If the
  original has it, it's glue: keep it in code.

**Entities and escapes:**

- **JSX text and JSX attribute strings decode HTML entities:** `&mdash;` → `—`,
  `&amp;` → `&`, `&rsquo;` → `’`. `alt='Tom &amp; Jerry'` is `Tom & Jerry`.
  Backslashes there are literal. (The inventory shows values as written, before
  decoding.)
- **JS string literals** (`{'…'}`, object properties, template literals) use JS
  escapes, and entities stay literal.
- In JSON, write real characters (—, ’, “”). Exception: invisible ones, which
  are written as escapes (`\u00a0` for `&nbsp;`, `\u200b` for a zero-width
  space).

**Markup** (RichText strings only):

- `<strong>…</strong>` → `**…**`.
- `<em>…</em>` → `_…_` (`*…*` when inside a word).
- `<b>`, `<i>`, `<Text as='span' …>`, `<Span>`, `<Highlight>`, … → a named tag
  mapped to the exact original element. `**` would turn `<b>` into `<strong>`.
- **A plain link** (`Link` from `src/components/link` with only `href`, ±
  `isExternal`; `Link asChild` + `NextLink`; or `NextLink`) → `[…](href)`. The
  default renders the portal link (see the RichText README). Where that differs
  from the original (a portal page now navigates client-side; another site gains
  a new tab and the icon; `mailto:` drops `_blank`), it's an approved upgrade
  (2026-11-30): apply it and list it as a behaviour change in the report.
- **A link with other props or styles, a button (`InternalLinkButton`), or one
  that must stay as it was** → `[…](href)` plus a `renderLink` that reproduces
  it. Mixed link kinds in one string: branch on `href` in `renderLink`, or use a
  named tag.
- Icons, tooltips, badges, `<br />` → named tags: `<bookmark/>`,
  `<term>…</term>`, `<br/>` with `br: <br />`.
- `{count}`, `{label}` → `{{count}}`, `{{label}}`.
- `` `Use your ${label} account` `` → `"Use your {{label}} account"`.
- `{cond ? 'a' : 'b'}` → two keys; the condition stays in code.

Also:

- Presentation stays in code: an icon inside a button label is a component, and
  only its words go in the JSON.
- **Escaping:** in a RichText string, literal characters from the original that
  would read as markup get a `\`: `*` or `_` that would pair up, `[…](`,
  `<name>`, `\`. Raw and `formatText` strings are never escaped. A literal `{{`
  can't be expressed: flag it.

## Legacy sources

Migrate a legacy source when its page is the target, but only after grepping
`src`, `e2e`, `scripts`, `configs` and root config files for every user.

- In-code `SETTINGS_COPY` → `settings.json`. JSX values become RichText strings
  with `components`.

**Never migrated:** `site.config.json`, `schema-definitions.json`,
`sample-queries.json`, `advanced-search-fields.json`, `csp.json`,
`socials.json`.

## Re-runs and merging

- Existing keys keep their name, position and value. If code still renders a
  literal that differs from an existing key's value, don't overwrite it. Flag
  the mismatch and keep what the page renders today.
- New keys go into their section in page order. New sections go between existing
  ones by page position, and existing ones never move.
- A key that nothing references any more is a removal _candidate_, listed in the
  report. Remove it only with approval. Check with `grep -rn "<NAME>_COPY"` and
  follow aliases and destructuring.
- On a name collision, pick a more specific key. Never overwrite.

## Tests and copy

Tests check behaviour, and they test wording only where the wording is the
point:

- **Hard-code the expected text** when the test is about the words: wording,
  formatting, pluralization, or a specific accessible name.
- **Import the copy** (`<NAME>_COPY`) when the text is incidental: finding an
  element to test functionality, navigation or accessibility.
- When an extraction or an approved fix breaks a test, apply this to that test
  only. Don't migrate other tests.

The equivalence test below is different: a temporary parity check, deleted once
it passes.

## Equivalence test template

Write it as `src/__extract-copy-tmp__/<run>/equivalence.test.tsx`, where `<run>`
is your own `<name>-<yyyymmdd-hhmmss>` folder. The folder is gitignored and kept
out of `tsc`, ESLint and normal Jest runs, so run it explicitly:

```sh
npx jest --testPathIgnorePatterns=/node_modules/ -w 2 src/__extract-copy-tmp__/<run>
```

The "original" side is **pasted verbatim from `git show HEAD:<file>`**, so the
JSX compiler, not you, decides what the original rendered.

**Compare whole components too, not just strings.** Copy each changed
component's HEAD version into the run folder's `head/`:

```sh
git show HEAD:<file> > src/__extract-copy-tmp__/<run>/head/<Name>.tsx
```

Rewrite its relative imports to absolute `src/…` paths with `sed`, except
imports of other HEAD copies. Then render both versions with the same props and
compare the HTML. This catches changes the string checks can't see (a lost
space, a changed element).

- Normalize React `useId` values, which differ between renders:
  `.replace(/:r[0-9a-z]+:/g, ':id:')`.
- Components that use react-query need a `QueryClientProvider` with
  `staleTime: Infinity`, so `initialData` isn't refetched.
- For changes the developer asked for, assert the new markup, undo it with
  `replaceAll`, and require the rest to be identical. When fixes add or remove
  attributes, reconcile the two DOMs instead: remove the attribute from the side
  that has it, since adding one moves it to the end of the serialization.
- `jest.setup.js` stubs `remark` as a no-op, so markdown parsed with it (the
  docs sidebar's table of contents) never renders: mock it in the test with a
  small stand-in. RTL's `unmount()` leaves its container in `<body>`; remove it
  before rendering the other version.

Delete your run folder after the test passes, and only yours.

```tsx
/* Temporary: written by /extract-copy, deleted once it passes. */
import COPY from 'configs/content/<name>.json';
import React from 'react';
import { render } from 'src/__tests__/utils/render';
import { formatText, RichText } from 'src/components/rich-text';
// …plus every component the original JSX used (Link, icons, Text, …)

const html = (ui: React.ReactElement) => render(ui).container.innerHTML;
const same = (actual: React.ReactElement, original: React.ReactElement) =>
  expect(html(actual)).toBe(html(original));

describe('<name> copy renders exactly as before', () => {
  it('JSX text', () => {
    same(<>{COPY.topics.heading}</>, <>Find Resources By Topic</>);
  });

  it('attribute strings (JSX decodes entities in both)', () => {
    same(
      <span title={COPY.gettingStarted.image.alt} />,
      <span title='…original…' />,
    );
  });

  it('JS string literals', () => {
    expect(COPY.resourcesTable.columns.name).toBe('Name');
  });

  it('formatText', () => {
    same(
      <>{formatText(COPY.resourcesTable.resultCount, { count: 3 })}</>,
      <>{3} results</>,
    );
  });

  it('RichText', () => {
    same(
      <RichText text={COPY.resources.intro} />,
      <>
        The following <strong>Resource Catalogs</strong> (collections
        {/* …original JSX, unchanged… */}
      </>,
    );
  });
});
```

## Report template

Use the same structure for the dry run and the final summary. In the final
summary, replace "plan" with results.

```markdown
## /extract-copy <target> [dry run]

### Scope

- Entry: <page file> (+ <view folder>)
- In scope: <files, one line each, with why when not obvious>
- Inventory: <the script's summary line>
- Content file: configs/content/<name>.json (new | existing: N keys)
- Legacy sources: <source> → used by <files> → migrate and remove | keep (why)
- Follow-ups: <the target's entry in follow-ups.md, if any>

### Proposed content

New file: the full JSON. Existing file: only what changes, each entry with its
key path; unchanged keys aren't shown.

- **Added:** `filters.clearAll: "Clear all"`
- **Changed** (approved fixes only): `filters.heading: "Old" → "New"`
- **Removed:** keys this run deletes (legacy content folded in elsewhere, or
  unreferenced keys the developer approved), and unreferenced keys proposed for
  removal, marked as candidates

### Code changes

| File | Line | Now | Becomes | Mode |
| ---- | ---- | --- | ------- | ---- |

For each RichText conversion, show the original JSX and the copy string. For
each copy-as-logic decoupling, show before and after.

### Excluded

| file:line | Text | Reason |
| --------- | ---- | ------ |

Reasons: API, CMS, site config, data config, technical, glue, decorative.

### Shared components skipped

| Component | File | Also rendered by | Copy seen | Follow-up target |
| --------- | ---- | ---------------- | --------- | ---------------- |

### Flags

Copy problems, accessibility, copy as logic, legacy users, and anything else for
the developer. Each with file:line and a suggested fix, not applied.

### Validation

Dry run: the checks that will run. Final: each check's result, with output for
any failure.

### Open questions

Only decisions the developer has to make.
```
