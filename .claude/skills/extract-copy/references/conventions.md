# Copy extraction conventions

The copy-string syntax and the `RichText` / `formatText` API are documented in
`src/components/rich-text/README.md`. This file covers where copy goes, what
counts as copy, and how JSX becomes copy strings.

## Files and naming

```
configs/content/
  <route>.json     one file per page or feature (home.json, search.json, …)
  shared.json      internal copy of shared components, extracted only when targeted
```

- Name the file after the route (`/` is `home`; `knowledge-center`,
  `repository-matcher`). Import it as `<NAME>_COPY`: `HOME_COPY`, `SEARCH_COPY`,
  `KNOWLEDGE_CENTER_COPY`, `SHARED_COPY`.
- One file per feature. Split into `configs/content/<feature>/<area>.json` only
  past roughly 400 lines, and ask first.
- Don't create `shared.json` until something actually goes in it.

### Route table

View folders are a starting point. Ownership is still checked per export (see
SKILL.md, step 2).

| Target                                                            | Page file                                    | Feature folders                                | Content file               |
| ----------------------------------------------------------------- | -------------------------------------------- | ---------------------------------------------- | -------------------------- |
| `home`                                                            | `src/pages/index.tsx`                        | `src/views/home`                               | `home.json`                |
| `search`                                                          | `src/pages/search.tsx`                       | `src/views/search`                             | `search.json`              |
| `advanced-search`                                                 | `src/pages/advanced-search.tsx`              | `src/components/advanced-search`               | `advanced-search.json`     |
| `diseases`                                                        | `src/pages/diseases/[[...slug]].tsx`         | `src/views/diseases`                           | `diseases.json`            |
| `features`                                                        | `src/pages/features/[[...slug]].tsx`         | `src/views/features`                           | `features.json`            |
| `knowledge-center`                                                | `src/pages/knowledge-center/[[...slug]].tsx` | `src/views/docs`, `src/views/integration`      | `knowledge-center.json`    |
| `ontology-browser`                                                | `src/pages/ontology-browser.tsx`             | `src/views/ontology-browser`                   | `ontology-browser.json`    |
| `program-collections`                                             | `src/pages/program-collections.tsx`          | `src/views/program-collections`                | `program-collections.json` |
| `repository-matcher`                                              | `src/pages/repository-matcher.tsx`           | `src/views/repository-matcher`                 | `repository-matcher.json`  |
| `resources`                                                       | `src/pages/resources.tsx`                    | (`src/components/resource-sections` is shared) | `resources.json`           |
| `saved`                                                           | `src/pages/saved.tsx`                        | `src/views/saved`                              | `saved.json`               |
| `sources`                                                         | `src/pages/sources.tsx`                      | `src/views/sources`                            | `sources.json`             |
| `updates`                                                         | `src/pages/updates.tsx`                      | `src/views/news`                               | `updates.json`             |
| `settings`, `welcome`                                             | `src/pages/<name>.tsx`                       | (`src/components/settings` is shared)          | `<name>.json`              |
| `login`, `about`, `faq`, `changelog`, `disclaimer`, `news`, `404` | `src/pages/<name>.tsx`                       | none                                           | `<name>.json`              |

New pages follow the same pattern. If a target isn't in the table and can't be
resolved unambiguously, ask.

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
  page**. Name a section for what it is (`resourcesTable`), not after its
  component (`tableWithSearch`). No `sections` wrapper.
- Keys are camelCase. Use this vocabulary for leaves where it fits:
  - `heading`: a section heading element
  - `title`: a card, dialog or alert title
  - `subtitle`, `description`, `body`
  - `label`: buttons, controls, fields, column headers
  - `placeholder`, `ariaLabel`, `tooltip`
  - `image: { src, alt }`
  - `cta: { label, href }`
  - `emptyState: { title, body }`
- List items are objects with a stable kebab-case `id`.
- Values are strings, plus the arrays and objects that hold them. Keep
  non-string data (`isExternal: true`) only where the existing JSON already has
  it.
- One sentence or paragraph is one string. Never split a sentence across keys,
  and never build it from fragments in code.

## Ownership: where each piece of copy goes

| Copy                                                                                | Goes to                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Literal in a file only the target renders                                           | `<route>.json`                                                                                                                                                                                                                |
| Literal the target's own files pass as a prop to a shared component                 | `<route>.json` (it's the call site's copy)                                                                                                                                                                                    |
| Literal inside a shared component (`src/components/**`, or rendered by other pages) | **Skipped and reported.** When that component is the target: `shared.json` → section named after it (camelCase folder name, e.g. `table`, `searchInput`), or the feature's own file if it has a page (`advanced-search.json`) |
| Text that must change together everywhere (contact email, portal name in prose)     | Stays in the page file. Suggest `shared.json` → `common` in the report. Only move it with the developer's approval.                                                                                                           |
| Identical by coincidence on two pages                                               | Each page's own file                                                                                                                                                                                                          |
| Route nav labels, breadcrumbs, SEO                                                  | `site.config.json`. Reference it, never copy it.                                                                                                                                                                              |
| API or CMS content                                                                  | Untouched                                                                                                                                                                                                                     |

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
  features cards' `name`/`shortDescription`, about/FAQ/disclaimer bodies).
- **Already externalized:** `getPageSeoConfig(...)`, `siteConfig.pages[...]` nav
  labels.
- **Data configs:** `sample-queries.json`, `advanced-search-fields.json`. Their
  labels are coupled to query logic. (Search-suggestion lists a page shows as
  buttons are _page copy_: move the whole list, titles and search terms, into
  the page's file, as was done with the home page's "Try these searches", now
  `home.json` → `hero.searchSuggestions.queries`.)
- **Technical:**
  - ids (`id='getting-started-card'`), query keys, routes used as logic
    (`pathname: '/search'`), CSS values, `colorPalette`, test ids, enum values
    (`'ResourceCatalog'`)
  - developer-facing errors and logs (`throw new Error('Data fetching error…')`,
    `console.*`, `'' + err`)
- **Glue:** whitespace or punctuation alone between dynamic values (the
  `{' '}&mdash;` between a CMS date and a description).
- **Decorative images:** `alt=""`, and their `src`.

**Flag** (report, never fix silently)

- **Copy problems:** typos, missing punctuation, inconsistent capitalization,
  plural bugs (`{n} results` when `n` is 1). When the developer asks for a
  plural fix, use plural forms (see the next section).
- **Accessibility:** vague or repeated accessible names (`aria-label='close'` on
  every filter tag), missing alt, alt that repeats visible text.
- **Copy used as logic or as React keys:** `route.title.includes('question')`.
  Decouple it with an `id` only when extraction needs it, with identical
  behaviour, and report it.
- **Duplicated API names:** hard-coded text that repeats a metadata name the API
  provides (a "Conditions of Access" column header).
- **Formatters over API values** (`formatDomainName` → `'IID'`). These are
  technical and stay in code.
- Copy found inside data configs.
- Legacy sources that other code still uses.
- Shared components seen but skipped (listed in their own report section).

## How each string is consumed

| Mode         | Use when                                                                     | Example                                                     |
| ------------ | ---------------------------------------------------------------------------- | ----------------------------------------------------------- |
| raw          | Plain text, as a child or a string prop                                      | `{HOME_COPY.topics.heading}`, `alt={COPY.image.alt}`        |
| `formatText` | Plain text with `{{placeholders}}`, child or string prop                     | `formatText(COPY.searchLabel, { name })`                    |
| `RichText`   | Markup, links, inline components, or React-node values                       | `<RichText text={COPY.intro} />`                            |
| `pluralForm` | Text that varies with a count. The JSON value is `{ "one": …, "other": … }`. | `formatText(pluralForm(COPY.resultCount, n), { count: n })` |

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
  Backslashes there are literal.
- **JS string literals** (`{'…'}`, object properties, template literals) use JS
  escapes, and entities stay literal.
- In JSON, write real characters (—, ’, “”). Exception: invisible ones, which
  are written as escapes (` ` for `&nbsp;`, `​`).

**Markup** (RichText strings only):

| Original                                                                                                                      | Copy string                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `<strong>…</strong>`                                                                                                          | `**…**`                                                                                                                                                                                                                                                                                                                           |
| `<em>…</em>`                                                                                                                  | `_…_` (`*…*` when inside a word)                                                                                                                                                                                                                                                                                                  |
| `<b>`, `<i>`, `<Text as='span' …>`, `<Span>`, `<Highlight>`, …                                                                | A named tag mapped to the exact original element. `**` would turn `<b>` into `<strong>`.                                                                                                                                                                                                                                          |
| A plain link: `Link` from `src/components/link` with only `href` (± `isExternal`), `Link asChild` + `NextLink`, or `NextLink` | `[…](href)`. The default renders the portal link (see the RichText README). Where that differs from the original (a portal page now navigates client-side; another site gains a new tab and the icon; `mailto:` drops `_blank`), it's an approved upgrade (2026-11-30): apply it and list it as a behaviour change in the report. |
| A link with other props or styles, a button (`InternalLinkButton`), or one that must stay as it was                           | `[…](href)` plus a `renderLink` that reproduces it. Mixed link kinds in one string: branch on `href` in `renderLink`, or use a named tag.                                                                                                                                                                                         |
| Icons, tooltips, badges, `<br />`                                                                                             | Named tags: `<bookmark/>`, `<term>…</term>`, `<br/>` with `br: <br />`                                                                                                                                                                                                                                                            |
| `{count}`, `{label}`                                                                                                          | `{{count}}`, `{{label}}`                                                                                                                                                                                                                                                                                                          |
| `` `Use your ${label} account` ``                                                                                             | `"Use your {{label}} account"`                                                                                                                                                                                                                                                                                                    |
| `{cond ? 'a' : 'b'}`                                                                                                          | Two keys; the condition stays in code                                                                                                                                                                                                                                                                                             |

- Presentation stays in code: an icon inside a button label is a component, and
  only its words go in the JSON.
- **Escaping:** in a RichText string, literal characters from the original that
  would read as markup get a `\`: `*` or `_` that would pair up, `[…](`,
  `<name>`, `\`. Raw and `formatText` strings are never escaped. A literal `{{`
  can't be expressed: flag it.

## Legacy sources

Migrate a legacy source when its page is the target, but only after grepping
`src`, `e2e`, `scripts`, `configs` and root config files for every user.

| Source                                             | Expected users                               | Migrate to                                    | Notes                                                                                                                                                                                                                                           |
| -------------------------------------------------- | -------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `configs/docs.json`                                | `src/pages/knowledge-center/[[...slug]].tsx` | `knowledge-center.json`                       |                                                                                                                                                                                                                                                 |
| `src/views/diseases/disease/disease-page.json`     | `src/views/diseases/disease/**`              | `diseases.json`                               | Move the values as they are, and keep its `MarkdownContent`/`fillTemplatePlaceholders` rendering (react-markdown + `rehype-raw`, with `{{Topic}}` capitalizing). Don't convert it to RichText, because that changes the DOM. Flag `rehype-raw`. |
| `SETTINGS_COPY`, `WELCOME_COPY`, `SAVED_PAGE_COPY` | the same page file                           | `settings.json`, `welcome.json`, `saved.json` | JSX values become RichText strings with `components`                                                                                                                                                                                            |

Already migrated: `configs/homepage.json` and
`configs/queries/home-queries.json` → `home.json` (2026-11-30).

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

## Equivalence test template

Write it as `src/components/rich-text/__tests__/tmp-extract-<name>.test.tsx`,
run it with `yarn test <path> -w 2`, and delete it after it passes. The
"original" side is **pasted verbatim from `git show HEAD:<file>`**, so the JSX
compiler, not you, decides what the original rendered.

**Compare whole components too, not just strings.** Copy each changed
component's HEAD version into `__tests__/tmp-head/`:

```sh
git show HEAD:<file> > src/components/rich-text/__tests__/tmp-head/<Name>.tsx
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
  `replaceAll`, and require the rest to be identical.

Delete `tmp-head/` along with the test.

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
- Content file: configs/content/<name>.json (new | existing: N keys)
- Legacy sources: <source> → used by <files> → migrate and remove | keep (why)

### Proposed content

<the full JSON file after merging>

### Code changes

| File | Line | Now | Becomes | Mode | For each RichText conversion, show the
original JSX and the copy string. For each copy-as-logic decoupling, show before
and after.

### Excluded

| file:line | Text | Reason (API / CMS / site config / data config / technical /
glue / decorative) |

### Shared components skipped

| Component | File | Also rendered by | Copy seen | Follow-up target |

### Flags

Copy problems, accessibility, copy as logic, duplicated API names, legacy users,
and anything else for the developer. Each with file:line and a suggested fix,
not applied.

### Validation

Dry run: the checks that will run. Final: each check's result, with output for
any failure.

### Open questions

Only decisions the developer has to make.
```
