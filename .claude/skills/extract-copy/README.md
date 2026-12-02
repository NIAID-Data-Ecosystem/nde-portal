# `/extract-copy` quick start

## Overview

`/extract-copy` moves hard-coded UI copy (headings, labels, alt text, aria
labels, messages) out of components and into JSON content files, so wording can
be reviewed and changed without touching component code. Each run covers one
page or feature, without intentionally changing the rendered output. Typos and
wording problems are flagged in the report and only fixed if you ask.

Copy goes to `configs/content/<page>.json` for a page, to
`<folder-name>-copy.json` beside a feature that several pages render, or to
`configs/content/global.json` for app-wide words such as `Show more`.

## Usage

| Command                                             | What it does                                                               |
| --------------------------------------------------- | -------------------------------------------------------------------------- |
| `/extract-copy home --dry-run`                      | Home page, report only: what would move, flags, questions. Writes nothing. |
| `/extract-copy home`                                | Home page, full run: reports, then extracts and validates.                 |
| `/extract-copy src/views/search/components/filters` | A shared feature (→ `filters-copy.json`)                                   |
| `/extract-copy src/pages/sources.tsx`               | One file (uses its page's content file)                                    |
| `/extract-copy how are plural strings handled?`     | A question: answered read-only, nothing changes                            |

The word after `/extract-copy` is the target: a route name (`home` for `/`,
`search`, `resources`, …), a file or a directory.

## Workflow

1. **You:** start with a dry run: `/extract-copy <target> --dry-run`.
2. **Skill:** finds the target's files and reports the proposed keys (added,
   changed, removed), code changes, exclusions, shared components it skipped,
   flags and open questions.
3. **You:** answer the open questions and say which flags to fix. Anything you
   don't approve stays as it is.
4. **You:** run it without `--dry-run`, or tell Claude to go ahead. A full run
   doesn't pause after its report, so review the dry run first.
5. **Skill:** writes the content file and updates the components. It then checks
   the result: a temporary before-and-after render test, the content lint,
   related tests, the typecheck, lint, and a sweep for leftover strings. Skipped
   shared features are noted in `references/follow-ups.md`.
6. **You:** decide whether to run the e2e/a11y specs it offers (they need a
   static build). Then review the diff and commit; the skill never commits.

## Inventory

`scripts/inventory.cjs` lists every string in the given files that could be UI
copy, with its line, where it sits (JSX text, an attribute, a prop, a
comparison) and its value. The skill runs it for you, before extracting and
again afterwards to find leftovers. It's read-only and only a starting point: it
also lists ids, CSS and enum values, and the skill decides which lines are copy.

You only need to run it yourself to size up a target before a run, or to check
for leftovers after editing by hand.

## Key conventions

| Use              | When                                                                                      | Example                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Direct reference | Plain text                                                                                | `{SEARCH_COPY.heading}`, `alt={COPY.image.alt}`                              |
| `formatText`     | Plain text with `{{placeholders}}`, or a prop that needs a string                         | `aria-label={formatText(COPY.removeLabel, { label })}`                       |
| `RichText`       | Bold, italics, links or inline components                                                 | `<RichText text={COPY.intro} components={{ bookmark: <BookmarkIcon /> }} />` |
| `pluralForm`     | Text that varies with a count (`{ "one": …, "other": … }`), then filled with `formatText` | `formatText(pluralForm(COPY.resultCount, n), { count: n })`                  |

Use the simplest option that works. Markup such as `**bold**` and
`[link](/path)` only renders through `RichText`.

More detail: copy-string syntax in `src/components/rich-text/README.md`;
ownership, key naming and casing in `references/conventions.md`; the full
workflow in `SKILL.md`.

## Useful manual commands

Run these from the repo root.

| Task                               | Command                                                                                             |
| ---------------------------------- | --------------------------------------------------------------------------------------------------- |
| Extract                            | `/extract-copy <target> --dry-run`, then `/extract-copy <target>`                                   |
| List copy candidates               | `node .claude/skills/extract-copy/scripts/inventory.cjs <files or dirs>`                            |
| What changed since the last commit | `node .claude/skills/extract-copy/scripts/inventory.cjs --base HEAD <files or dirs>`                |
| Content lint and RichText tests    | `yarn test src/components/rich-text -w 2`                                                           |
| Tests related to your changes      | `npx jest --findRelatedTests <files> -w 2`                                                          |
| Typecheck                          | `yarn tsc --noEmit -p tsconfig.json` (`yarn typecheck` also regenerates Chakra's theme types first) |
| Lint and format                    | `npx eslint --fix <files>`, then `npx prettier --write <files>`                                     |
| a11y spec for a page               | `yarn test:a11y e2e/accessibility/<page>.spec.ts` (builds the site first)                           |
