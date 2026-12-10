'use strict';
/* Run with: node --test .claude/skills/schema-copy/scripts/*.test.cjs */
const assert = require('node:assert/strict');
const { describe, it } = require('node:test');

const {
  buildIndex,
  findSchemaReads,
  jsonImports,
  propertySegment,
  scanCode,
  scanJson,
  scanScope,
} = require('./overlap.cjs');

const SCHEMA = {
  conditionsOfAccess: {
    name: 'Conditions Of Access',
    alternateName: { Dataset: 'Conditions Of Access' },
    abstract: { Dataset: 'How the resource can be accessed' },
  },
  species: {
    name: 'Species',
    alternateName: { Dataset: 'Host Species', Sample: 'Host Species' },
  },
  'sample.sex': { name: 'Sex', alternateName: { Sample: 'Sex' } },
  '@context': 'https://schema.org',
};
const index = buildIndex(SCHEMA);

describe('buildIndex', () => {
  it('indexes name, alternateName and abstract, case-insensitively, once each', () => {
    assert.deepEqual(index.values.get('conditions of access'), [
      'conditionsOfAccess.name',
      'conditionsOfAccess.alternateName',
    ]);
    assert.deepEqual(index.values.get('host species'), [
      'species.alternateName',
    ]);
    assert.deepEqual(index.values.get('how the resource can be accessed'), [
      'conditionsOfAccess.abstract',
    ]);
  });

  it('keeps only top-level properties for key matches and skips non-objects', () => {
    assert.deepEqual(
      [...index.properties.keys()],
      ['conditionsOfAccess', 'species'],
    );
    assert.ok(index.values.get('sex'));
  });
});

describe('propertySegment', () => {
  it('skips generic leaf keys', () => {
    assert.equal(propertySegment('table.columns.species.label'), 'species');
    assert.equal(
      propertySegment('names.measurementTechnique'),
      'measurementTechnique',
    );
    assert.equal(propertySegment('label'), undefined);
  });
});

describe('scanJson', () => {
  it('lists key matches and value matches, with the schema label', () => {
    const entries = scanJson(
      {
        columns: {
          species: { label: 'Species' },
          conditionsOfAccess: 'Conditions of Access',
          unrelated: 'Show more',
        },
        heading: 'Host  species',
      },
      'configs/content/x.json',
      index,
    );
    assert.deepEqual(
      entries.map(e => [e.name, e.keyMatch, e.valueMatches]),
      [
        [
          'columns.species.label',
          'species (alternateName "Host Species")',
          ['species.name'],
        ],
        [
          'columns.conditionsOfAccess',
          'conditionsOfAccess (alternateName "Conditions Of Access")',
          ['conditionsOfAccess.name', 'conditionsOfAccess.alternateName'],
        ],
        ['heading', null, ['species.alternateName']],
      ],
    );
  });

  it('names list items by id', () => {
    const [entry] = scanJson(
      { items: [{ id: 'host', label: 'Host Species' }] },
      'x-copy.json',
      index,
    );
    assert.equal(entry.name, 'items[host].label');
  });
});

describe('scanCode', () => {
  it('lists literals whose value matches a schema value', () => {
    const found = scanCode(
      `const c = [{ header: 'Conditions of Access' }, { header: 'Other' }];`,
      'x.tsx',
      index,
    );
    assert.deepEqual(
      found.map(c => c.value),
      ['Conditions of Access'],
    );
  });
});

describe('findSchemaReads', () => {
  it('finds old and new helpers and direct reads, with position', () => {
    const text = [
      `const a = getMetadataDescription(`,
      `  'species', type);`,
      `const b = SCHEMA_DEFINITIONS['type'].abstract['Dataset'].slice(0, 5);`,
      `const c = getSchemaLabel('species', { casing: 'title' });`,
    ].join('\n');
    assert.deepEqual(
      findSchemaReads(text, 'x.ts').map(r => `${r.line}:${r.col} ${r.value}`),
      [
        `1:11 getMetadataDescription( 'species', type)`,
        `3:11 SCHEMA_DEFINITIONS['type'].abstract['Dataset']`,
        `4:11 getSchemaLabel('species', { casing: 'title' })`,
      ],
    );
  });
});

describe('jsonImports', () => {
  it('resolves copy-JSON imports and ignores other JSON', () => {
    const text = [
      `import HOME_COPY from 'configs/content/home.json';`,
      `import FILTERS_COPY from './filters-copy.json';`,
      `import SCHEMA_DEFINITIONS from 'configs/schema-definitions.json';`,
      `import siteConfig from 'configs/site.config.json';`,
    ].join('\n');
    assert.deepEqual(
      jsonImports(text, 'src/views/search/components/filters/config.ts'),
      [
        'configs/content/home.json',
        'src/views/search/components/filters/filters-copy.json',
      ],
    );
  });
});

describe('scanScope', () => {
  it('scans source files and the copy JSON they import', () => {
    const files = {
      'src/a.tsx': `import COPY from 'configs/content/a.json';\nconst x = getMetadataName('species');`,
      'configs/content/a.json': JSON.stringify({ species: 'Species' }),
    };
    const result = scanScope({
      sourceFiles: ['src/a.tsx'],
      jsonFiles: [],
      read: f => files[f] ?? null,
      schema: SCHEMA,
    });
    assert.equal(result.entries.length, 1);
    assert.equal(result.reads.length, 1);
    assert.equal(result.fileCount, 2);
  });
});
