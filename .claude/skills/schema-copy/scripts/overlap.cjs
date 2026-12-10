#!/usr/bin/env node
'use strict';
/*
Read-only scan of where a scope's copy overlaps configs/schema-definitions.json,
for /schema-copy. Never writes, and never touches the schema file.

  node .claude/skills/schema-copy/scripts/overlap.cjs <file|dir>...
  node .claude/skills/schema-copy/scripts/overlap.cjs --base HEAD <file|dir>...

It lists three kinds of candidates, grouped by file:

  configs/content/home.json
      resources.table.columns.conditionsOfAccess "Conditions of Access"  key→conditionsOfAccess (alternateName "Conditions Of Access")  value≈ conditionsOfAccess.name, conditionsOfAccess.alternateName
  src/views/home/components/TableWithSearch/filters/index.tsx
      83:23 read SCHEMA_DEFINITIONS['type'].abstract['Dataset']
      40:7 prop:label "Research Domain"  value≈ genre.name, genre.alternateName

- Copy-JSON entries (`configs/content/*.json`, `*-copy.json`) found as explicit
  arguments, inside target directories, or imported by scanned source files.
  An entry is listed when its property segment (the last key that isn't a
  generic leaf such as `label` or `tooltip`) names a schema property (`key→`),
  or its value equals a schema `name`, `alternateName` or `abstract`, ignoring
  case (`value≈`).
- Code literals (from extract-copy's inventory) whose value matches the same
  way.
- Schema reads: `getMetadataName`, `getMetadataDescription`,
  `SCHEMA_DEFINITIONS[…]`, and the new `getSchemaLabel`, `getSchemaDefinition`
  and `getEnumDefinitions` calls.

Matches are candidates, not decisions: `Name`, `Description` or `Email` match
schema values without being metadata terminology. The skill classifies each
by concept.

`--base <ref>` also scans the same paths at a git ref: `+` marks candidates new
since then, and the summary counts the ones that are gone.

Tests: node --test .claude/skills/schema-copy/scripts/*.test.cjs
*/

const fs = require('fs');
const path = require('path');

const {
  compare,
  git,
  listFiles,
  listFilesAt,
  scanSource,
  toPosix,
} = require('../../extract-copy/scripts/inventory.cjs');

const SCHEMA_FILE = 'configs/schema-definitions.json';

/** Leaf keys that name a role, not a property (the rules → "JSON"). */
const GENERIC_KEYS = new Set([
  'heading',
  'title',
  'subtitle',
  'description',
  'body',
  'label',
  'placeholder',
  'ariaLabel',
  'tooltip',
  'id',
  'alt',
  'src',
  'href',
  'one',
  'other',
]);

const isCopyJson = file =>
  /^configs\/content\/.+\.json$/.test(file) || /-copy\.json$/.test(file);

const normalize = value => value.trim().replace(/\s+/g, ' ').toLowerCase();

/**
 * `values`: normalized text → [`property.field`], from each property's `name`,
 * `alternateName` and `abstract`. `properties`: top-level property → its
 * definition.
 */
const buildIndex = schema => {
  const values = new Map();
  const properties = new Map();
  const add = (text, tag) => {
    if (typeof text !== 'string' || !text.trim()) return;
    const key = normalize(text);
    if (!values.has(key)) values.set(key, []);
    if (!values.get(key).includes(tag)) values.get(key).push(tag);
  };
  for (const [property, definition] of Object.entries(schema)) {
    if (!definition || typeof definition !== 'object') continue;
    if (!property.includes('.')) properties.set(property, definition);
    add(definition.name, `${property}.name`);
    for (const field of ['alternateName', 'abstract']) {
      const byType = definition[field];
      if (byType && typeof byType === 'object')
        for (const text of Object.values(byType))
          add(text, `${property}.${field}`);
    }
  }
  return { values, properties };
};

const propertySegment = keyPath => {
  const segments = keyPath.split('.');
  for (let i = segments.length - 1; i >= 0; i -= 1)
    if (!GENERIC_KEYS.has(segments[i])) return segments[i];
  return undefined;
};

const labelOf = definition => {
  const alternate =
    definition.alternateName &&
    Object.values(definition.alternateName).find(Boolean);
  return alternate
    ? `alternateName ${JSON.stringify(alternate)}`
    : `name ${JSON.stringify(definition.name)}`;
};

/** Copy-JSON entries that overlap the schema. */
const scanJson = (json, file, index) => {
  const entries = [];
  const visit = (node, keyPath) => {
    if (typeof node === 'string') {
      const segment = propertySegment(keyPath);
      const definition = segment && index.properties.get(segment);
      const valueMatches = index.values.get(normalize(node)) ?? [];
      if (definition || valueMatches.length)
        entries.push({
          file,
          kind: 'json',
          name: keyPath,
          value: node,
          keyMatch: definition ? `${segment} (${labelOf(definition)})` : null,
          valueMatches,
        });
    } else if (Array.isArray(node)) {
      node.forEach((item, i) =>
        visit(item, `${keyPath}[${item && item.id ? item.id : i}]`),
      );
    } else if (node && typeof node === 'object') {
      for (const [key, value] of Object.entries(node))
        visit(value, keyPath ? `${keyPath}.${key}` : key);
    }
  };
  visit(json, '');
  return entries;
};

/** Code literals whose value matches a schema value. */
const scanCode = (text, file, index) =>
  scanSource(text, file)
    .candidates.map(c => ({
      ...c,
      valueMatches: index.values.get(normalize(c.value)) ?? [],
    }))
    .filter(c => c.valueMatches.length);

const SCHEMA_READ =
  /\b(?:getMetadata(?:Name|Description)|getSchema(?:Label|Definition)|getEnumDefinitions)\([^)]*\)|\bSCHEMA_DEFINITIONS(?:\[[^\]]+\]|\.\w+)+/g;

const lineAndCol = (text, offset) => {
  const before = text.slice(0, offset).split('\n');
  return { line: before.length, col: before[before.length - 1].length + 1 };
};

/** Reads of schema definitions, with position. */
const findSchemaReads = (text, file) =>
  [...text.matchAll(SCHEMA_READ)].map(match => ({
    file,
    kind: 'read',
    value: match[0]
      .replace(/\s+/g, ' ')
      .replace(/(\.(slice|split|map|trim|replace|toLowerCase|length))+$/, ''),
    ...lineAndCol(text, match.index),
  }));

const JSON_IMPORT = /from\s+['"]([^'"]+\.json)['"]/g;

/** Copy-JSON files a source file imports, relative to the repo root. */
const jsonImports = (text, file) =>
  [...text.matchAll(JSON_IMPORT)]
    .map(([, spec]) =>
      spec.startsWith('.')
        ? toPosix(path.join(path.dirname(file), spec))
        : spec,
    )
    .filter(isCopyJson);

/** Copy-JSON files named or found under the targets. */
const listJsonFiles = (targets, root) => {
  const out = new Set();
  const visit = relative => {
    const full = path.join(root, relative);
    if (!fs.existsSync(full)) return;
    if (fs.statSync(full).isDirectory()) {
      if (/(^|\/)(node_modules|__tests__|__extract-copy-tmp__)$/.test(relative))
        return;
      for (const entry of fs.readdirSync(full).sort())
        visit(toPosix(path.join(relative, entry)));
    } else if (isCopyJson(relative)) out.add(relative);
  };
  targets.forEach(visit);
  return out;
};

const scanScope = ({ sourceFiles, jsonFiles, read, schema }) => {
  const index = buildIndex(schema);
  const json = new Set(jsonFiles);
  const code = [];
  const reads = [];
  for (const file of sourceFiles) {
    const text = read(file);
    if (text === null) continue;
    code.push(...scanCode(text, file, index));
    reads.push(...findSchemaReads(text, file));
    jsonImports(text, file).forEach(f => json.add(f));
  }
  const entries = [];
  for (const file of [...json].sort()) {
    const text = read(file);
    if (text === null) continue;
    entries.push(...scanJson(JSON.parse(text), file, index));
  }
  return { entries, code, reads, fileCount: sourceFiles.length + json.size };
};

const describeMatches = c => {
  const parts = [];
  if (c.keyMatch) parts.push(`key→${c.keyMatch}`);
  if (c.valueMatches && c.valueMatches.length) {
    const shown = c.valueMatches.slice(0, 3).join(', ');
    const more =
      c.valueMatches.length > 3 ? ` +${c.valueMatches.length - 3}` : '';
    parts.push(`value≈ ${shown}${more}`);
  }
  return parts.length ? `  ${parts.join('  ')}` : '';
};

const formatReport = (candidates, summary) => {
  const lines = [];
  const byFile = new Map();
  for (const c of candidates) {
    if (!byFile.has(c.file)) byFile.set(c.file, []);
    byFile.get(c.file).push(c);
  }
  for (const file of [...byFile.keys()].sort()) {
    lines.push(file);
    const items = byFile
      .get(file)
      .sort(
        (a, b) => (a.line ?? 0) - (b.line ?? 0) || (a.col ?? 0) - (b.col ?? 0),
      );
    for (const c of items) {
      const mark = c.isNew ? '+' : ' ';
      if (c.kind === 'json')
        lines.push(
          `${mark}   ${c.name} ${JSON.stringify(c.value)}${describeMatches(c)}`,
        );
      else if (c.kind === 'read')
        lines.push(`${mark}   ${c.line}:${c.col} read ${c.value}`);
      else {
        const place = c.name ? `${c.kind}:${c.name}` : c.kind;
        lines.push(
          `${mark}   ${c.line}:${c.col} ${place} ${JSON.stringify(
            c.value,
          )}${describeMatches(c)}`,
        );
      }
    }
  }
  lines.push(summary);
  return lines.join('\n');
};

const all = result => [...result.entries, ...result.code, ...result.reads];

const counts = result =>
  `${result.entries.length} copy entries, ${result.code.length} code literals, ${result.reads.length} schema reads in ${result.fileCount} files`;

const USAGE =
  'Usage: overlap.cjs [--base <git-ref>] <file|dir>...  (read-only; see the header comment)';

const main = argv => {
  let base;
  const args = [];
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--base') base = argv[(i += 1)];
    else if (argv[i] === '-h' || argv[i] === '--help') {
      console.log(USAGE);
      return 0;
    } else args.push(argv[i]);
  }
  if (!args.length || (argv.includes('--base') && !base)) {
    console.error(USAGE);
    return 2;
  }

  let root;
  try {
    root = git(['rev-parse', '--show-toplevel'], process.cwd()).trim();
  } catch {
    if (base) {
      console.error('--base needs a git repository.');
      return 2;
    }
    root = process.cwd();
  }
  const targets = args.map(arg =>
    toPosix(path.relative(root, path.resolve(arg))),
  );
  const missing = targets.filter(t => !fs.existsSync(path.join(root, t)));
  if (missing.length && !base) {
    console.error(`Not found: ${missing.join(', ')}`);
    return 2;
  }

  const readNow = file => {
    const full = path.join(root, file);
    return fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : null;
  };
  const schema = JSON.parse(readNow(SCHEMA_FILE));
  const current = scanScope({
    sourceFiles: listFiles(targets, root),
    jsonFiles: listJsonFiles(targets, root),
    read: readNow,
    schema,
  });

  if (!base) {
    console.log(formatReport(all(current), counts(current)));
    return 0;
  }

  let baseSources;
  try {
    baseSources = listFilesAt(base, targets, root);
  } catch {
    console.error(`Can't read ${base}: not a git ref?`);
    return 2;
  }
  const baseJson = git(
    ['ls-tree', '-r', '--name-only', '--full-name', base, '--', ...targets],
    root,
  )
    .split('\n')
    .filter(isCopyJson);
  const readAt = file => {
    try {
      return git(['show', `${base}:${file}`], root);
    } catch {
      return null;
    }
  };
  const before = scanScope({
    sourceFiles: baseSources,
    jsonFiles: baseJson,
    read: readAt,
    schema: JSON.parse(readAt(SCHEMA_FILE) ?? readNow(SCHEMA_FILE)),
  });
  const { candidates, gone } = compare(all(before), all(current));
  const added = candidates.filter(c => c.isNew).length;
  console.log(
    formatReport(
      candidates,
      `${counts(
        current,
      )} (${added} new since ${base}, ${gone} gone; was ${counts(before)})`,
    ),
  );
  return 0;
};

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = {
  buildIndex,
  findSchemaReads,
  jsonImports,
  propertySegment,
  scanCode,
  scanJson,
  scanScope,
};
