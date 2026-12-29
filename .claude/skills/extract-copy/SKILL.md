---
name: extract-copy
description: >-
  Use when a developer asks to extract, externalize or move hard-coded,
  user-facing UI copy (headings, paragraphs, button and link labels, alt text,
  aria labels, placeholders, empty/error messages, tooltips) from a page,
  feature, component or directory into its JSON content file
  (configs/content/<page>.json, or <folder-name>-copy.json beside a shared
  feature), e.g. "/extract-copy home", "/extract-copy search --dry-run", "move
  the settings page copy into config". Not for API metadata
  (schema-definitions), Strapi CMS content, or the SEO/nav labels in
  site.config.json.
argument-hint: <page | path | dir> [--dry-run], or a question
---

# Extract hard-coded UI copy

Moves the hard-coded copy of **one page or feature** into its content file
(`configs/content/<page>.json`, or `<folder-name>-copy.json` beside a feature
that several pages render; see "Where copy lives" in the rules) and makes the
components read it. Rendered output must not change at all. The target and flags
are: `$ARGUMENTS`.

**Questions are read-only.** If `$ARGUMENTS` is a question rather than a target
("is the text parsed on every render?", "what would you improve?"), answer it
from the rules, the conventions, the code and read-only commands (the inventory
script is one). Don't extract, clean up, edit or create files, write the report,
or start the approval workflow.

Before starting, read:

- `CONTENT_RULES_AND_CONVENTIONS.md` (repo root), "the rules": the portal-wide
  rules, covering where copy lives, JSON and key naming, rendering modes,
  casing, numbers and bounds, labels from data, schema definitions and tests.
- `references/conventions.md` (in this skill): how a run applies the rules,
  covering its scope, the route table, the extract/exclude/flag table, how JSX
  becomes copy strings, re-runs, and the equivalence test and report templates.
- `references/follow-ups.md`: deferred work and decisions from earlier runs. If
  the target has an entry, start from it.
- `src/components/rich-text/README.md`: the copy-string syntax (`**bold**`,
  `_italic_`, `[text](href)`, `<tag>…</tag>`, `<tag/>`, `{{value}}`) and the
  `RichText` / `formatText` API.

## Hard rules

1. **Parity, not improvement.** Rendered text, DOM structure, attributes
   (including `aria-*` and `alt`), styles and behaviour stay exactly the same.
   Don't fix typos, wording, punctuation, plurals or accessibility issues. Put
   them in the report's **Flags** section instead. If the developer asks for
   specific fixes during the run, apply exactly those, list them as intended
   changes, and have the equivalence test assert them explicitly (everything
   else must still match HEAD).
2. **Only hard-coded copy.** Leave API-driven content (`SCHEMA_DEFINITIONS`, API
   responses, metadata names and tooltips), CMS content (Strapi fetches,
   `getStaticProps` data) and `site.config.json` (SEO, nav labels) where they
   are. Metadata terminology (property labels, definitions, enum value
   definitions) is `/schema-copy`'s: never extract it into copy JSON (see
   conventions → "Schema definition items").
3. **Skip shared components.** If a component is rendered by pages outside the
   target, don't touch its file. List it under **Shared components skipped**.
   Copy _passed as props_ from the target's own files is still the target's
   copy. Only extract a shared component's internal copy when the target _is_
   that component or feature, into its own `<folder-name>-copy.json` (see "Where
   copy lives" in the rules).
4. **Idempotent.** Read the existing content file first. Never rename or reorder
   existing keys. Reuse an existing key when its value already matches. Add only
   what's new. Skip call sites that already read from `*_COPY`. Before adding a
   standard UI word or phrase (`Show more`, `Hide`, `Close`), check
   `configs/content/global.json` and reuse its entry; propose a new global entry
   rather than adding one.
5. **Migrate legacy copy only when it's provably the target's.** Before deleting
   a legacy source (`configs/homepage.json`, an in-code `*_COPY` object, …),
   grep the whole repo (`src`, `e2e`, `scripts`, `configs`, `*.config.*`) for
   other users. If anything else uses it, leave it and report it. Never change
   unrelated configs.
6. **`--dry-run` writes nothing**: no content files, no code edits, no temporary
   tests. Report and stop.
7. **Don't commit.** Leave changes for the developer to review.
8. **Be gentle with the machine.** Never start `next dev` (a second one breaks a
   running server's `.next`). Run targeted Jest with `-w 2`, never the full
   suite. Typecheck once per approved batch (see Validate).

## Workflow

### 1. Resolve the target

Parse `$ARGUMENTS` into a target and an optional `--dry-run`. The target can be
a route name, a file, or a directory:

- **Route name** → page file + view folder, using the route table in the
  conventions (`home` → `src/pages/index.tsx` + `src/views/home`). The content
  file is named after the route (`home.json`).
- **File or directory under `src/pages` or `src/views`** → the owning page's
  content file (work out the page from importers).
- **Shared component or feature** (rendered by two or more pages, under
  `src/components` or `src/views`) → `<folder-name>-copy.json` in its root
  folder (`src/components/select-and-order-popover` →
  `select-and-order-popover-copy.json`, `src/views/search/components/filters` →
  `filters-copy.json`), or its page file when it's a feature with its own page
  (`src/components/advanced-search` → `advanced-search.json`).

If the target is ambiguous or matches nothing, stop and ask. Don't guess.

### 2. Discover the files in scope

Start from the entry files and follow **local** imports (`src/…`, relative). A
module is in scope when every component or value it exports, as used, is
rendered or consumed only by files already in scope. Check usage per export, not
per module. `src/pages/updates.tsx` imports `fetchNews` from `NewsCarousel.tsx`
but never renders `<NewsCarousel>`, so the carousel's copy is still home-only.

```sh
grep -rn "<ExportName\b" src --include=*.tsx | grep -v test      # who renders it
grep -rnE "\bExportName\b" src --include=*.ts --include=*.tsx | grep -v test  # who uses it otherwise
```

- Anything under `src/components/**` is shared unless the target is inside it.
- Anything else used outside scope is shared. Record its consumers and skip it.
- Read every in-scope file in full. Copy hides in config modules (`config/`,
  `columns.tsx`, `table-config.tsx`), helpers that return labels, and default
  props.

### 3. Inventory and classify

Run the inventory script on the scope's files and folders:

```sh
node .claude/skills/extract-copy/scripts/inventory.cjs <files and dirs in scope>
```

It lists candidate strings by file with `line:col`, where each one sits (`text`,
`attr:<name>`, `prop:<name>`, `var:<name>`, `return`, `arg:<callee>`, `compare`,
`value`) and its value as written. It supplements your reading, it doesn't
replace it. Classify every line: analytics names, routes, ids, CSS and values
used as logic can appear, and `compare` lines are text used as logic. It can't
see copy assembled at runtime, so still read every in-scope file.

For every user-facing string in scope, record:

- its `file:line`;
- a category: **extract**, **exclude** (with the reason), or **flag** (from the
  conventions table);
- for extracted strings: the proposed key, the exact value, and how it's
  consumed: **raw** (`{COPY.x}`), **formatText** (needs a string, has
  placeholders), or **RichText** (has markup or inline components).

Convert JSX to copy strings with the conventions' JSX rules (whitespace,
entities, `{' '}`, markup mapping, escaping). One sentence or paragraph is one
string, never split across keys or glued together in code.

### 4. Plan the content file

- Read the content file if it exists, `configs/content/global.json`, and any
  legacy sources for this target (conventions → "Legacy sources").
- Build the merged JSON. Existing keys stay as they are, new sections and keys
  go in page order, and legacy content is folded in under the new key names.
- For each legacy source, list every consumer found by grep and say whether it
  can be removed.

### 5. Report

Write the report using the conventions' **report template**. With `--dry-run`,
**stop here**.

### 6. Write the content file

Create or update the content file (2-space indent, then `npx prettier --write`
on it).

### 7. Refactor the code

- Import once per file as `<NAME>_COPY`
  (`import HOME_COPY from 'configs/content/home.json'`; a feature file as
  `<FOLDER_NAME>_COPY`, `global.json` as `GLOBAL_COPY`). Module-level config
  such as columns and card lists reads from it at module level.
- **Raw** strings replace the literal directly. **formatText** fills string
  props. **RichText** renders strings with markup. Pass `components` for named
  tags and `renderLink` when the original link wasn't the default `Link`.
- Copy used as logic (`title.includes('question')`, labels used as ids) gets a
  stable `id` in the JSON, and the logic switches to it with identical
  behaviour.
- Remove legacy sources that step 4 proved unused, and their imports.
- Don't change the props or API of any component used outside scope.

### 8. Validate

Run all of these and fix anything that fails before summarizing:

1. **Equivalence test (temporary).** Make your own run folder,
   `src/__extract-copy-tmp__/<name>-<yyyymmdd-hhmmss>/`, and write
   `equivalence.test.tsx` there from the conventions template. It asserts that
   every extracted value equals the original text, and that every
   `RichText`/`formatText` conversion renders the same HTML as the original JSX,
   copied verbatim from `git show HEAD:<file>`. The folder is gitignored and
   kept out of `tsc`, ESLint and normal Jest runs, so run it explicitly:
   `npx jest --testPathIgnorePatterns=/node_modules/ -w 2 <run folder>`. Then
   delete your run folder, and only yours: other folders there may belong to
   another or an interrupted run. Mention them in the summary, and never delete
   them.
2. **Content check:** `yarn test src/components/rich-text -w 2` (includes
   `content-files.test.ts`, which lints every string in `configs/content` and in
   every `src/**/*-copy.json`).
3. **Related tests:** `npx jest --findRelatedTests <changed files> -w 2`. A test
   that breaks because copy moved or an approved fix changed it follows the
   rules → "Tests". Change that test only.
4. **Types, once per approved batch**, after all of its edits, with the
   project's TypeScript and config: `yarn tsc --noEmit -p tsconfig.json`. Never
   typecheck files on their own with a separate config.

   - **Chakra's generated types first.** `tsc` checks Chakra props against types
     `yarn theme:typegen` writes into `node_modules` (installs run it as
     `postinstall`). They're stale when `src/theme` changed without an install
     (a branch switch, a pull, an edit), after `--ignore-scripts`, or when
     they're missing. Regenerate them then (about 4 s and 0.4 GB):

     ```sh
     gen=node_modules/@chakra-ui/react/dist/types/styled-system/generated/token.gen.d.ts
     { [ ! -f "$gen" ] || [ -n "$(find src/theme -newer "$gen" -print -quit)" ]; } && yarn theme:typegen
     ```

     If `tsc` still reports errors on Chakra props or tokens in files the batch
     didn't touch, run `yarn theme:typegen` and check once more before calling
     them pre-existing.

   - **Memory.** A full check peaks around 1.7 GB, and on this box it has
     OOM-killed a running dev server before. First check for one by process, not
     port: `pgrep -af '[n]ext dev|[n]ext-server'`, then `free -m`. If one is
     running and less than about 2.5 GB is available, ask the developer before
     running it. Never run it alongside Jest.
   - Errors in files the batch didn't change are pre-existing: report them,
     don't fix them.

5. **Lint and format:** `npx eslint --fix <changed files>`, then
   `npx prettier --write <changed files and JSON>`, then `npx eslint` again.
6. **Leftover sweep:**
   `node .claude/skills/extract-copy/scripts/inventory.cjs --base HEAD <scope>`.
   Every remaining line must be in the report's excluded or flagged lists. A `+`
   line is new since HEAD: an intended change, or a regression to fix. The
   summary's gone count and copy-reference count should match what you
   extracted.
7. **e2e:** find the specs that load the target's routes by route path, not by
   file name. Grep `e2e` for the path, then for the constants, fixtures and
   helpers that hold it, and the specs that import them:

   ```sh
   grep -rlE "['\"\`]/search([?/#'\"\`]|$)" e2e  # specs, ROUTE constants, fixtures, helpers
   grep -rl "search-tables'" e2e                 # specs that import a helper or fixture found above
   ```

   Offer to run them. They need `yarn build:a11y`, so ask first and don't run
   them unprompted.

### 9. Summarize

Re-issue the report with real results: extracted entries per section, files
modified, legacy sources migrated or kept (and why), exclusions, shared
components skipped (as suggested follow-up targets), flags, and validation
output. If a check failed, say so with its output.

Then update `references/follow-ups.md`:

- **Issues found**, such as bugs and copy problems not fixed, go in "Issues
  found while working on the copy" (B). Undecided wording, deferred work and
  skipped shared features go in "Other open items" (O). Describe each once, for
  a reader who doesn't know the code, under the next free number.
- **Settled decisions and couplings** go in the target's entry under
  "Reference": one entry per folder, never a duplicate. Record only what the
  code can't tell the next run, and point to issues by id.
- Delete what this run resolved or proved stale, and what pointed to it. Never
  renumber or reuse ids.
