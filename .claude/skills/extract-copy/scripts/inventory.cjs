#!/usr/bin/env node
'use strict';
/*
Read-only inventory of candidate UI copy in .ts/.tsx files, for /extract-copy.

Lists JSX text, string literals and template literals that could be
user-facing copy, with their position, where they sit (JSX text, an attribute,
an object property, …) and their value. It finds candidates; the conventions
decide what each one is. Analytics names, routes, ids, CSS and values used as
logic can still appear: classify them, never extract them because they're
listed. References to existing copy (`SEARCH_COPY.x`) aren't literals, so they
never appear; literals next to them still do.

  node .claude/skills/extract-copy/scripts/inventory.cjs <file|dir>...
  node .claude/skills/extract-copy/scripts/inventory.cjs --base HEAD <file|dir>...

Output, grouped by file and sorted by position:

  src/views/x/index.tsx
    12:5 attr:aria-label "Close"
  + 20:9 text "Showing results for"

`--base <ref>` also scans the same paths at a git ref: `+` marks candidates
that are new since then, and the summary counts the ones that are gone.
Directories skip tests, stories, `.d.ts`, `__tests__`, `__mocks__` and
`__extract-copy-tmp__`; files named explicitly are always scanned.

Tests: node --test .claude/skills/extract-copy/scripts/*.test.cjs
*/

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ts = require('typescript');

const SOURCE = /\.tsx?$/;
const SKIP_FILE = /(\.d\.ts|\.(test|spec|stories)\.tsx?)$/;
const SKIP_DIRS = new Set([
  'node_modules',
  '__tests__',
  '__mocks__',
  '__extract-copy-tmp__',
  '.next',
  'out',
]);

/** Names whose values are technical, whatever they look like. */
const TECHNICAL_NAME =
  /^(key|id|className|class|style|css|href|src|srcSet|to|as|type|role|variant|size|colorPalette|colorScheme|htmlFor|target|rel|method|pathname|queryKey|testId|data-[\w-]+|@\w+)$|[a-z](Id|Key|Url|Href|Path|Src|ClassName|Type|Variant|Size)$/;

/** Names whose values are UI copy by convention (props, keys, variables). */
const COPY_NAME =
  /^(alt|title|label|placeholder|tooltip|content|header|heading|subtitle|description|caption|message|text|legend|summary|aria-(label|description|roledescription|valuetext|placeholder))$|[a-z](Label|Title|Text|Message|Description|Placeholder|Tooltip|Heading|Caption|Copy)$/;

const URL_OR_PATH = /^(\/|\.{1,2}\/|#|\?|[a-z][a-z\d+.-]*:\/\/|mailto:|tel:)/i;
const CSS_LIKE = /\d(px|r?em|vh|vw|ch|fr|ms|s|deg|%)(\s|$)|\w\(|!important/;
const IDENTIFIER_LIKE =
  /^([a-z]\w*|[a-z\d]+(-[a-z\d]+)+|[A-Z\d_]+|\p{Lu}\p{Ll}+(\p{Lu}[\p{Ll}\d]*)+|[\w-]+(\.[\w-]+)+)$/u;
const COPY_REFERENCE = /^[A-Z][A-Z\d]*(_[A-Z\d]+)*_COPY$/;

const COMPARE_OPERATORS = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
]);
/** Operators that pass a value on: `a || 'x'`, `a ?? 'x'`, `a && 'x'`, `'a' + b`. */
const PASS_OPERATORS = new Set([
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.PlusToken,
]);
const COMPARE_METHODS = new Set([
  'includes',
  'startsWith',
  'endsWith',
  'indexOf',
  'lastIndexOf',
  'localeCompare',
]);
/** Developer-facing calls: logs, error constructors, module loading. */
const DEVELOPER_CALL =
  /^(console\.\w+|require|assert|invariant|([A-Z]\w*)?Error)$/;

/** Has a letter once HTML entities (`&mdash;`, `&#8212;`) are set aside. */
const hasLetters = value =>
  /\p{L}/u.test(value.replace(/&(#\d+|#x[\da-f]+|\w+);/gi, ''));

const SKIP = null;

/** A string without obvious technical shape: prose, a capitalized word, a sentence. */
const looksLikeProse = value => {
  const text = value.trim();
  if (!hasLetters(text)) return false;
  if (
    URL_OR_PATH.test(text) ||
    CSS_LIKE.test(text) ||
    IDENTIFIER_LIKE.test(text)
  )
    return false;
  return (
    /^\p{Lu}/u.test(text) ||
    /[.!?:…]$/.test(text) ||
    text.split(/\s+/).length >= 3
  );
};

/** JSX text as React receives it (the JSX whitespace rules, as Babel applies them). */
const cleanJsxText = raw => {
  const lines = raw.split(/\r\n|\n|\r/);
  let lastNonEmpty = -1;
  lines.forEach((line, i) => {
    if (/[^ \t]/.test(line)) lastNonEmpty = i;
  });
  let out = '';
  lines.forEach((line, i) => {
    let text = line.replace(/\t/g, ' ');
    if (i > 0) text = text.replace(/^ +/, '');
    if (i < lines.length - 1) text = text.replace(/ +$/, '');
    if (text) out += i === lastNonEmpty ? text : `${text} `;
  });
  return out;
};

const propertyName = name =>
  ts.isIdentifier(name) ||
  ts.isStringLiteral(name) ||
  ts.isNumericLiteral(name) ||
  ts.isPrivateIdentifier(name)
    ? name.text
    : undefined;

/** The name of the function a `return` or arrow body belongs to, if it has one. */
const functionName = node => {
  let fn = node;
  while (fn && !ts.isFunctionLike(fn)) fn = fn.parent;
  if (!fn) return undefined;
  if (fn.name) return propertyName(fn.name);
  const holder = fn.parent;
  if (
    holder &&
    (ts.isVariableDeclaration(holder) || ts.isPropertyAssignment(holder))
  )
    return propertyName(holder.name);
  return undefined;
};

const passesValueOn = (parent, child) =>
  ts.isParenthesizedExpression(parent) ||
  ts.isAsExpression(parent) ||
  ts.isSatisfiesExpression(parent) ||
  ts.isNonNullExpression(parent) ||
  ts.isTypeAssertionExpression(parent) ||
  ts.isArrayLiteralExpression(parent) ||
  ts.isSpreadElement(parent) ||
  (ts.isConditionalExpression(parent) && parent.condition !== child) ||
  (ts.isBinaryExpression(parent) &&
    PASS_OPERATORS.has(parent.operatorToken.kind));

/**
 * Where a literal's value ends up: `{ kind, name }`, or SKIP for positions that
 * are never copy (types, imports, keys, developer messages, tagged templates).
 */
const placeOf = node => {
  let child = node;
  let parent = node.parent;
  while (parent) {
    if (passesValueOn(parent, child)) {
      child = parent;
      parent = parent.parent;
    } else if (ts.isJsxExpression(parent) && ts.isJsxAttribute(parent.parent)) {
      child = parent;
      parent = parent.parent;
    } else break;
  }
  if (!parent) return { kind: 'value' };

  if (ts.isJsxExpression(parent))
    return ts.isJsxElement(parent.parent) || ts.isJsxFragment(parent.parent)
      ? { kind: 'text' }
      : { kind: 'value' };
  if (ts.isJsxAttribute(parent))
    return { kind: 'attr', name: parent.name.getText() };
  if (ts.isPropertyAssignment(parent) || ts.isPropertyDeclaration(parent))
    return parent.initializer === child
      ? { kind: 'prop', name: propertyName(parent.name) }
      : SKIP;
  if (
    ts.isVariableDeclaration(parent) ||
    ts.isBindingElement(parent) ||
    ts.isParameter(parent)
  )
    return parent.initializer === child
      ? {
          kind: 'var',
          name: ts.isIdentifier(parent.name) ? parent.name.text : undefined,
        }
      : SKIP;
  if (ts.isReturnStatement(parent))
    return { kind: 'return', name: functionName(parent) };
  if (ts.isArrowFunction(parent))
    return parent.body === child
      ? { kind: 'return', name: functionName(parent) }
      : SKIP;
  if (ts.isCallExpression(parent) || ts.isNewExpression(parent)) {
    const callee = parent.expression;
    if (callee === child || callee.kind === ts.SyntaxKind.ImportKeyword)
      return SKIP;
    const method = ts.isPropertyAccessExpression(callee)
      ? callee.name.text
      : ts.isIdentifier(callee)
      ? callee.text
      : undefined;
    if (method && COMPARE_METHODS.has(method)) return { kind: 'compare' };
    if (DEVELOPER_CALL.test(callee.getText())) return SKIP;
    return { kind: 'arg', name: method };
  }
  if (ts.isBinaryExpression(parent)) {
    const operator = parent.operatorToken.kind;
    if (COMPARE_OPERATORS.has(operator)) return { kind: 'compare' };
    if (operator === ts.SyntaxKind.EqualsToken && parent.right === child) {
      const target = parent.left;
      if (ts.isPropertyAccessExpression(target))
        return { kind: 'prop', name: target.name.text };
      if (ts.isIdentifier(target)) return { kind: 'var', name: target.text };
    }
    return SKIP;
  }
  if (ts.isCaseClause(parent)) return { kind: 'compare' };
  if (
    ts.isElementAccessExpression(parent) ||
    ts.isPropertyAccessExpression(parent) ||
    ts.isLiteralTypeNode(parent) ||
    ts.isImportDeclaration(parent) ||
    ts.isExportDeclaration(parent) ||
    ts.isExternalModuleReference(parent) ||
    ts.isModuleDeclaration(parent) ||
    ts.isEnumMember(parent) ||
    ts.isExpressionStatement(parent) ||
    ts.isTaggedTemplateExpression(parent) ||
    (ts.isImportAttribute && ts.isImportAttribute(parent))
  )
    return SKIP;
  return { kind: 'value' };
};

/** `proseText` is the static text: a template's parts outside `${…}`. */
const isCandidate = (place, proseText) => {
  if (place === SKIP || !hasLetters(proseText)) return false;
  if (place.kind === 'text') return true;
  // A function's name says what it takes, not what it returns (`formatType`
  // returns labels), so a returned value is judged on its text.
  if (place.kind !== 'return' && place.name && TECHNICAL_NAME.test(place.name))
    return false;
  // A callee's name says nothing about its arguments (`getDescription('input')`).
  if (place.kind !== 'arg' && place.name && COPY_NAME.test(place.name))
    return true;
  return looksLikeProse(proseText);
};

/**
 * Candidates in one file's source, sorted by position, plus the number of
 * references to existing copy (`<NAME>_COPY.…`).
 */
const scanSource = (text, file) => {
  const sourceFile = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const candidates = [];
  let copyReferences = 0;

  const add = (start, place, value) => {
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(start);
    candidates.push({
      file,
      line: line + 1,
      col: character + 1,
      kind: place.kind,
      name: place.name,
      value,
    });
  };

  const visit = (node, inTemplate) => {
    if (ts.isJsxText(node)) {
      const value = cleanJsxText(node.text);
      if (hasLetters(value)) {
        const start = node.getStart(sourceFile);
        const offset = sourceFile.text.slice(start, node.end).search(/\S/);
        add(start + offset, { kind: 'text' }, value);
      }
      return;
    }
    if (
      ts.isIdentifier(node) &&
      COPY_REFERENCE.test(node.text) &&
      node.parent &&
      (ts.isPropertyAccessExpression(node.parent) ||
        ts.isElementAccessExpression(node.parent)) &&
      node.parent.expression === node
    )
      copyReferences += 1;

    const isLiteral =
      ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node);
    const isTemplate = ts.isTemplateExpression(node);
    if ((isLiteral || isTemplate) && !inTemplate) {
      const place = placeOf(node);
      const value = isTemplate
        ? node.getText(sourceFile).slice(1, -1)
        : node.text;
      const proseText = isTemplate
        ? [node.head.text, ...node.templateSpans.map(s => s.literal.text)].join(
            ' ',
          )
        : value;
      if (isCandidate(place, proseText))
        add(node.getStart(sourceFile), place, value);
    }
    ts.forEachChild(node, child => visit(child, inTemplate || isTemplate));
  };
  visit(sourceFile, false);

  candidates.sort((a, b) => a.line - b.line || a.col - b.col);
  return { candidates, copyReferences };
};

const toPosix = p => p.split(path.sep).join('/');

const isScanned = relativePath =>
  SOURCE.test(relativePath) &&
  !SKIP_FILE.test(relativePath) &&
  !relativePath.split('/').some(segment => SKIP_DIRS.has(segment));

/** Source files under the targets (paths relative to `root`), sorted. */
const listFiles = (targets, root) => {
  const out = new Set();
  const visit = (relative, explicit) => {
    const full = path.join(root, relative);
    if (!fs.existsSync(full)) return;
    if (fs.statSync(full).isDirectory()) {
      if (!explicit && SKIP_DIRS.has(path.basename(full))) return;
      for (const entry of fs.readdirSync(full).sort())
        visit(toPosix(path.join(relative, entry)), false);
    } else if (explicit ? SOURCE.test(relative) : isScanned(relative))
      out.add(relative);
  };
  targets.forEach(target => visit(target, true));
  return [...out].sort();
};

const git = (args, cwd) =>
  execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'ignore'],
  });

/** Source files under the targets at a git ref, as `listFiles` would pick them. */
const listFilesAt = (ref, targets, root) => {
  const listed = git(
    ['ls-tree', '-r', '--name-only', '--full-name', ref, '--', ...targets],
    root,
  )
    .split('\n')
    .filter(Boolean);
  return listed
    .filter(file =>
      targets.includes(file) ? SOURCE.test(file) : isScanned(file),
    )
    .sort();
};

const identity = c => [c.file, c.kind, c.name ?? '', c.value].join('\0');

/**
 * Marks candidates not present at the base. They match by file, place and
 * value, never by line or column, so edits that shift lines or reorder strings
 * within a file change nothing. Duplicates are counted one by one: when a file
 * has more copies of a string than the base had, the extra ones (the last in
 * the file) are new.
 */
const compare = (baseCandidates, candidates) => {
  const remaining = new Map();
  for (const c of baseCandidates)
    remaining.set(identity(c), (remaining.get(identity(c)) ?? 0) + 1);
  const marked = candidates.map(c => {
    const count = remaining.get(identity(c)) ?? 0;
    if (count) remaining.set(identity(c), count - 1);
    return { ...c, isNew: count === 0 };
  });
  let gone = 0;
  remaining.forEach(count => (gone += count));
  return { candidates: marked, gone };
};

const format = (candidates, summary) => {
  const lines = [];
  let file;
  for (const c of candidates) {
    if (c.file !== file) lines.push((file = c.file));
    const place = c.name ? `${c.kind}:${c.name}` : c.kind;
    lines.push(
      `${c.isNew ? '+' : ' '} ${c.line}:${c.col} ${place} ${JSON.stringify(
        c.value,
      )}`,
    );
  }
  lines.push(summary);
  return lines.join('\n');
};

const scanFiles = (files, read) => {
  const candidates = [];
  let copyReferences = 0;
  for (const file of files) {
    const result = scanSource(read(file), file);
    candidates.push(...result.candidates);
    copyReferences += result.copyReferences;
  }
  return { candidates, copyReferences };
};

const USAGE =
  'Usage: inventory.cjs [--base <git-ref>] <file|dir>...  (read-only; see the header comment)';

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

  const files = listFiles(targets, root);
  const current = scanFiles(files, file =>
    fs.readFileSync(path.join(root, file), 'utf8'),
  );

  if (!base) {
    const fileCount = new Set(current.candidates.map(c => c.file)).size;
    console.log(
      format(
        current.candidates,
        `${current.candidates.length} candidates in ${fileCount} of ${files.length} files; ${current.copyReferences} copy references`,
      ),
    );
    return 0;
  }

  let baseFiles;
  try {
    baseFiles = listFilesAt(base, targets, root);
  } catch {
    console.error(`Can't read ${base}: not a git ref?`);
    return 2;
  }
  const before = scanFiles(baseFiles, file =>
    git(['show', `${base}:${file}`], root),
  );
  const { candidates, gone } = compare(before.candidates, current.candidates);
  const added = candidates.filter(c => c.isNew).length;
  console.log(
    format(
      candidates,
      `${candidates.length} candidates (${added} new since ${base}, ${gone} gone) in ${files.length} files; copy references ${before.copyReferences} → ${current.copyReferences}`,
    ),
  );
  return 0;
};

if (require.main === module) process.exitCode = main(process.argv.slice(2));

module.exports = {
  cleanJsxText,
  compare,
  format,
  git,
  isScanned,
  listFiles,
  listFilesAt,
  looksLikeProse,
  scanSource,
  toPosix,
};
