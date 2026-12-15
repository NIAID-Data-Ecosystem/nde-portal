import { getFilterCriteria } from '../../../components/tag/criteria';
import { SelectedFilterType } from '../../../types';
import { queryFilterObject2String } from '../../../utils/query-string';

const configMap = {
  date: { id: 'date', name: 'Date', property: 'date' },
  'infectiousAgent.displayName.raw': {
    id: 'infectiousAgent.displayName.raw',
    name: 'Pathogen Species',
    property: 'infectiousAgent.displayName.raw',
  },
  'includedInDataCatalog.name': {
    id: 'includedInDataCatalog',
    name: 'Sources',
    property: 'includedInDataCatalog.name',
  },
  'species.displayName.raw': {
    id: 'species.displayName.raw',
    name: 'Host Species',
    property: 'species.displayName.raw',
  },
  conditionsOfAccess: {
    id: 'conditionsOfAccess',
    name: 'Conditions of Access',
    property: 'conditionsOfAccess',
    transformData: ({ term, count }: any) => ({
      term,
      count,
      label: `coa-${term}`,
    }),
  },
} as any;

const PATHOGEN = 'infectiousAgent.displayName.raw';
const SOURCES = 'includedInDataCatalog.name';

describe('tag/criteria', () => {
  it('gives each filter one criterion, its values OR-ed in a sentence', () => {
    expect(
      getFilterCriteria(
        {
          [PATHOGEN]: [
            'Enterovirus',
            { '-_exists_': [PATHOGEN] },
            'Klebsiella',
          ],
          [SOURCES]: ['Zenodo', 'ImmPort'],
          'species.displayName.raw': ['human | Homo sapiens'],
        },
        configMap,
      ),
    ).toEqual([
      {
        key: PATHOGEN,
        name: 'Pathogen Species',
        // Unspecified reads last, whatever order it was picked in.
        description:
          'Enterovirus, Klebsiella, or no specified pathogen species.',
      },
      { key: SOURCES, name: 'Sources', description: 'Zenodo or ImmPort.' },
      {
        key: 'species.displayName.raw',
        name: 'Host Species',
        // Values read as their tags do.
        description: 'Homo sapiens (Human).',
      },
    ]);
  });

  it('describes Specified and Unspecified from the filter name', () => {
    const [specified, unspecified, coa] = getFilterCriteria(
      {
        [PATHOGEN]: [{ _exists_: [PATHOGEN] }],
        [SOURCES]: [{ '-_exists_': [SOURCES] }],
        conditionsOfAccess: ['Open'],
      },
      configMap,
    );
    expect(specified.description).toBe('Any specified pathogen species.');
    expect(unspecified.description).toBe('No specified sources.');
    expect(coa.description).toBe('coa-Open.');
  });

  it('keeps acronyms in names outside the filter list', () => {
    expect(
      getFilterCriteria({ _id: [{ '-_exists_': ['_id'] }] }, configMap),
    ).toEqual([{ key: '_id', name: 'ID', description: 'No specified ID.' }]);
  });

  it("OR-s a date range with its 'no date' option", () => {
    expect(
      getFilterCriteria(
        { date: ['2000-01-01', '2026-12-31', { '-_exists_': ['date'] }] },
        configMap,
      ),
    ).toEqual([
      {
        key: 'date',
        name: 'Date',
        description: 'From 2000-01-01 to 2026-12-31 or no specified date.',
      },
    ]);
    expect(
      getFilterCriteria({ date: [{ _exists_: ['date'] }] }, configMap)[0]
        .description,
    ).toBe('Any specified date.');
  });

  it('skips filters with nothing selected', () => {
    expect(
      getFilterCriteria({ [SOURCES]: [], [PATHOGEN]: [''] }, configMap),
    ).toEqual([]);
  });

  describe('cross-field OR groups', () => {
    it("lists a source link's alternatives under one criterion", () => {
      expect(
        getFilterCriteria(
          {
            _or: [{ [SOURCES]: ['ImmPort'] }, { _id: ['dde_123'] }],
            [PATHOGEN]: ['Enterovirus'],
          },
          configMap,
        ),
      ).toEqual([
        {
          key: '_or',
          name: 'Sources or ID',
          alternatives: ['Sources: ImmPort', 'ID: dde_123'],
        },
        {
          key: PATHOGEN,
          name: 'Pathogen Species',
          description: 'Enterovirus.',
        },
      ]);
    });

    it('merges entries for one field and keeps AND-ed fields together', () => {
      expect(
        getFilterCriteria(
          {
            _or: [
              { [SOURCES]: ['acd@NIAID'] },
              {
                [SOURCES]: ['Data Discovery Engine (DDE)'],
                _id: ['dde_123'],
              },
              { [SOURCES]: ['Zenodo'] },
            ],
          },
          configMap,
        )[0].alternatives,
      ).toEqual([
        'Sources: acd@NIAID or Zenodo',
        'Sources: Data Discovery Engine (DDE) and ID: dde_123',
      ]);
    });

    it('reads a group over one field like a plain filter', () => {
      expect(
        getFilterCriteria(
          { _or: [{ [SOURCES]: ['ImmPort'] }, { [SOURCES]: ['Zenodo'] }] },
          configMap,
        ),
      ).toEqual([
        { key: '_or', name: 'Sources', description: 'ImmPort or Zenodo.' },
      ]);
    });
  });

  // Top-level clauses of a filter string: ` AND ` outside parentheses and
  // quotes.
  const countTopLevelClauses = (query: string) => {
    let depth = 0;
    let inQuote = false;
    let clauses = 1;
    for (let i = 0; i < query.length; i++) {
      const char = query[i];
      if (char === '"') inQuote = !inQuote;
      else if (!inQuote && char === '(') depth++;
      else if (!inQuote && char === ')') depth--;
      else if (!inQuote && depth === 0 && query.startsWith(' AND ', i)) {
        clauses++;
      }
    }
    return clauses;
  };

  it('has one criterion per clause the query AND-s', () => {
    const filters: SelectedFilterType = {
      date: ['2000-01-01', '2026-12-31', { '-_exists_': ['date'] }],
      _or: [
        { [SOURCES]: ['acd@NIAID'] },
        { [SOURCES]: ['Data Discovery Engine (DDE)'], _id: ['dde_123'] },
      ],
      [PATHOGEN]: ['Enterovirus', { '-_exists_': [PATHOGEN] }],
      conditionsOfAccess: [{ _exists_: ['conditionsOfAccess'] }],
    };

    expect(getFilterCriteria(filters, configMap)).toHaveLength(
      countTopLevelClauses(queryFilterObject2String(filters)!),
    );
  });
});
