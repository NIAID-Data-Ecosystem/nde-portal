# Copy extraction conventions

How `/extract-copy` runs apply the portal's rules. The rules themselves (where
copy lives, JSON, rendering modes, casing, numbers and bounds, labels from data,
schema definitions, tests) are in `CONTENT_RULES_AND_CONVENTIONS.md` at the repo
root, called "the rules" below. Read them first, and record new rules there, not
here. The copy-string syntax is in `src/components/rich-text/README.md`.

This file covers a run's scope, what counts as copy, how JSX becomes copy
strings, re-runs, and the test and report templates. It holds rules, not the
repo's current state: find deviations with the inventory script or a targeted
search, and keep per-feature decisions in `follow-ups.md`.

## Scope of a run

- **A page target** extracts only its own copy, including literals its files
  pass as props to shared components. Shared features it renders keep their copy
  and are reported as candidates for their own pass
  (`/extract-copy src/views/search/components/filters`).
- **A feature target** writes its `<folder-name>-copy.json`, or its page file if
  it has its own page (`advanced-search.json`). `src/**/*-copy.json` finds every
  feature file.
- **Existing shared files** are reviewed section by section, with a recommended
  owner for each. Nothing is moved or renamed wholesale.
- **Proposed in the report, applied only when approved:** a new `global.json`
  entry (a standard UI word, text that must change together everywhere), a
  page-file split, and SEO text hard-coded in a page, which moves into that
  page's `seo` in `site.config.json` as a `{{placeholder}}` template filled with
  `formatText`. Otherwise the skill never edits `site.config.json`.
- Don't create a content file until something goes in it.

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
  `abstract`), metadata names and tooltips, and hard-coded copies of a
  property's label or definition (see "Schema definition items" below).
- **CMS:** anything from Strapi or `getStaticProps` props (news, events,
  features cards' `name`/`shortDescription`, about/disclaimer bodies).
- **Already externalized:** `getPageSeoConfig(...)`, `siteConfig.pages[...]` nav
  labels.
- **Data configs:** the ones the rules list as not copy. A page's
  search-suggestion buttons are page copy: move the whole list, titles and
  search terms, into the page's file, as `home.json` →
  `hero.searchSuggestions.queries` does.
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

- **Copy problems:** typos, missing punctuation, plural bugs (`{n} results` when
  `n` is 1), and anything that breaks the rules' Casing or "Numbers and bounds".
  When the developer asks for a plural fix, use `pluralForm`.
- **Accessibility:** anything that breaks the rules' Accessibility section
  (`aria-label='close'` on every filter tag, missing alt, alt that repeats
  visible text).
- **Copy used as logic or as React keys:** `route.title.includes('question')`
  (the inventory's `compare` lines). Decouple it with an `id` only when
  extraction needs it, with identical behaviour, and report it.
- **Ids shown as text** (the rules → "Labels from data"): often cased only by
  CSS `textTransform`. The inventory can't see these. Parity keeps the DOM text
  and the CSS, so dropping the CSS casing needs approval.
- **Labels a formatter over API values hard-codes** when `global.json` has them.
- Copy found inside data configs.
- Legacy sources that other code still uses.
- Shared components seen but skipped (listed in their own report section).

**Schema definition items** (the rules → "Schema definitions"). A hard-coded
string that labels or defines a metadata property, or one of its enum values (a
"Conditions of Access" column header, a filter's description), isn't extracted.
Exclude it as "schema definition" and leave it in code for
`/schema-copy <target>`. Decide by property, not by text: a downloads table's
`Name` column is copy. Don't flag code that patches or re-cases a definition,
and don't switch code to the schema helpers. Copy keys extracted before the rule
that duplicate a definition also wait for `/schema-copy`: don't remove them.
Suggest a `/schema-copy` run for the target in the summary when you excluded
any.

### Finding deviations

Flag each with its fix, and change it only when the developer asks. Find them in
the inventory of the target's scope, or with a search across the app
(`grep -rn "Clear all" src configs`) when a fix should apply everywhere. Strings
the developer decided to keep as they are are listed in `follow-ups.md`; don't
flag those again.

The rules' casing categories, as they appear in code:

- **Buttons:** `Button`, `InternalLinkButton`, `Button asChild` links.
- **Show/hide controls styled as text:** `CollapsibleTextTrigger`, accordion
  controls (`data-accordion-control`), `variant='unstyled'` underlined buttons,
  and the table cells' `Show 3 more` / `Show less`.

## How each string is consumed

The modes (raw, `formatText`, `RichText`, `pluralForm`) are in the rules →
"Rendering copy". Pick the lightest one that reproduces the original. For
plurals, the content check compares the forms with each other only: it doesn't
know which values the call site passes, so a value missing there shows only as a
`[RichText]` warning in development.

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
- In JSON, write a decoded entity as the rules → "JSON" say (`&mdash;` → `—`,
  `&nbsp;` → `\u00a0`, a zero-width space → `\u200b`).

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

**Never migrated:** `site.config.json`, `csp.json`, `socials.json`, and the
configs the rules list as not copy.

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

When an extraction or an approved fix breaks a test, fix that test as the rules
→ "Tests" say, and only that test. The equivalence test below is different: a
temporary parity check, deleted once it passes.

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

Reasons: API, schema definition, CMS, site config, data config, technical, glue,
decorative.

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
