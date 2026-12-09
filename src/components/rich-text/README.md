# RichText

Renders copy strings from the content files (`configs/content/*.json`, and
`*-copy.json` beside shared features) that contain formatting, links,
placeholders or inline components. No HTML is ever injected: the string is
parsed into a tree, and only React elements chosen in code are rendered.

## Syntax

| Write                | Renders                                           |
| -------------------- | ------------------------------------------------- |
| `**bold**`           | `<strong>`                                        |
| `_italic_`           | `<em>`                                            |
| `[link text](/path)` | the portal link (or the call site's `renderLink`) |
| `<name>text</name>`  | the component the call site maps to `name`        |
| `<name/>`            | the same, with no content (icons, badges)         |
| `{{name}}`           | a value passed by the call site                   |

These nest: `**bold [link](/x)**`, `[<icon/> Save](/saved)`,
`<tip>a _term_</tip>`, `_{{topic}}_`, `[View all]({{query}})`.

Rules:

- **Use Markdown for ordinary formatting and links, tags only for components.**
  There's no `<strong>` tag: write `**…**`.
- **Tag and placeholder names are camelCase**: `<saveButton>`,
  `{{resultCount}}`. Tags take no attributes. `<a href="…">`, `<img …>` and
  comments are shown as typed, as text.
- **Links** may be relative (`/search`, `#filters`, `?q=…`) or use `https:`,
  `http:`, `mailto:` or `tel:`. Anything else (`javascript:`, `data:`) renders
  as plain text without a link. Parentheses in URLs are fine. Links render the
  way CMS content does (`MDXComponents.a`): portal pages navigate client-side
  (pasted `data.niaid.nih.gov` URLs too), other sites open in a new tab with the
  external-link icon, and `mailto:`/`tel:` stay in the tab.
- **Literal characters**: prefix with `\` to show `*`, `_`, `[` or `<` that
  would otherwise be read as markup (`\*`, `\[`). Lone characters such as
  `2 * 3`, `snake_case` or `p < 0.05` need no escaping. `&amp;` shows as typed.
- **One line, inline only**: no headings, lists, images, line breaks or blank
  lines. Block syntax (`# `, `- `, `1. `) is shown as typed.
- Problems (an unclosed tag, an unknown component, a missing value) never break
  the page: the content renders as text, and development builds log a
  `[RichText]` warning. `content-files.test.ts` fails on them in CI.

Markup only works in fields rendered with `RichText`. A field rendered directly
(`{COPY.heading}`) or through `formatText` shows `**` and `[…](…)` as typed.

## Usage

```tsx
import HOME_COPY from 'configs/content/home.json';
import { formatText, pluralForm, RichText } from 'src/components/rich-text';

// Formatting and links: nothing to wire up
<Text><RichText text={HOME_COPY.resources.intro} /></Text>

// Placeholders: values may be strings, numbers or React nodes
<RichText text={COPY.count} values={{ count: total.toLocaleString() }} />

// Components: an element (content replaces its children) or a function
<RichText
  text={COPY.saveHint} // "Use the <saveButton>Save</saveButton> button."
  components={{
    bookmark: <BookmarkIcon />,
    saveButton: chunks => <SaveLabel>{chunks}</SaveLabel>,
  }}
/>

// A different link component for this string
<RichText
  text={COPY.docsHint}
  renderLink={(href, children) => (
    <Link href={href} isExternal>{children}</Link>
  )}
/>

// Strings for props and attributes: placeholders only, no markup
<SearchInput ariaLabel={formatText(COPY.searchLabel, { name })} />

// Plurals: an object of forms, { "one": "{{count}} result", "other": "{{count}} results" }
{formatText(pluralForm(COPY.resultCount, rows.length), { count: rows.length })}
```

`pluralForm` picks the English plural form for a number (`one` for 1, `other`
otherwise, including 0) and returns that string. Fill it with `formatText` or
`RichText` as usual. `other` is required. `one` is optional for strings that
read the same either way.

`RichText` returns a fragment, so it can sit inside `Text`, `Heading` or a `<p>`
without adding a wrapper.

Each mounted `RichText` parses its string once (memoized on `text`), so
re-renders from state changes reuse the parsed tree. New `values`, `components`
or `renderLink` props don't parse again; only a remount does, and a typical
string parses in a fraction of a millisecond. `formatText` and `pluralForm`
never parse: they're a placeholder replace and a lookup, cheap on every render.

`formatText` and `pluralForm` live in `format.ts`, which imports no React. A
module that must stay out of the UI (the API formatters a Node script loads)
imports them from `src/components/rich-text/format`; everything else uses
`src/components/rich-text`.

Parsing uses `mdast-util-from-markdown` (CommonMark) with block syntax switched
off (see `parse.ts`). It's the parser `react-markdown` already uses, so the
pinned major version should move with `react-markdown`'s.
