import { FilterConfig, FilterResults } from '../../types';
import {
  addBaselineTerms,
  getBaselineFilters,
} from '../../utils/baseline-terms';
import { queryFilterObject2String } from '../../utils/query-string';

const result = (
  id: string,
  terms: FilterResults[string]['terms'],
  state: Partial<FilterResults[string]> = {},
): FilterResults[string] => ({
  id,
  terms,
  data: terms,
  loading: false,
  isUpdating: false,
  error: null,
  ...state,
});

const SOURCES = {
  id: 'includedInDataCatalog',
  queryType: 'source',
} as FilterConfig;
const DATE = { id: 'date', queryType: 'histogram' } as FilterConfig;

describe('getBaselineFilters', () => {
  const date = ['2000-01-01', '2026-12-31', { '-_exists_': ['date'] }];

  it('removes the selections made in the filter panel', () => {
    expect(
      getBaselineFilters({
        date,
        'includedInDataCatalog.name': ['ImmuneSpace'],
        'healthCondition.name.raw': ['influenza'],
      }),
    ).toEqual({ date });
  });

  it('removes a source selection held in an `_or` group', () => {
    expect(
      getBaselineFilters({
        _or: [
          { 'includedInDataCatalog.name': ['ImmPort'] },
          { _id: ['dde_123'] },
        ],
      }),
    ).toEqual({});
  });

  it('keeps filters that cannot be changed in the panel', () => {
    expect(
      getBaselineFilters({
        _id: ['dde_123'],
        'sourceOrganization.name': ['x'],
      }),
    ).toEqual({ _id: ['dde_123'], 'sourceOrganization.name': ['x'] });
  });

  it('serializes like the selected filters when only the date is set, so both share a query key', () => {
    const filters = {
      date,
      'includedInDataCatalog.name': [],
      'healthCondition.name.raw': [],
    };
    expect(queryFilterObject2String(getBaselineFilters(filters))).toBe(
      queryFilterObject2String(filters),
    );
  });
});

describe('addBaselineTerms', () => {
  const baseline: FilterResults = {
    includedInDataCatalog: result('includedInDataCatalog', [
      { term: 'Zenodo', label: 'Zenodo', count: 900, groupBy: 'Generalist' },
      { term: 'ImmuneSpace', label: 'ImmuneSpace', count: 220, groupBy: 'IID' },
      { term: 'AccessClinicalData@NIAID', label: 'ACD', count: 5 },
    ]),
    date: result('date', [{ term: '2001', label: '2001', count: 3 }]),
  };

  it('lists baseline terms missing from the results with a count of 0', () => {
    const results: FilterResults = {
      includedInDataCatalog: result('includedInDataCatalog', [
        { term: 'ImmuneSpace', label: 'ImmuneSpace', count: 220 },
      ]),
    };

    const merged = addBaselineTerms([SOURCES], results, baseline);

    expect(merged?.includedInDataCatalog.terms).toEqual([
      { term: 'ImmuneSpace', label: 'ImmuneSpace', count: 220 },
      { term: 'Zenodo', label: 'Zenodo', count: 0, groupBy: 'Generalist' },
      { term: 'AccessClinicalData@NIAID', label: 'ACD', count: 0 },
    ]);
    expect(merged?.includedInDataCatalog.data).toBe(
      merged?.includedInDataCatalog.terms,
    );
  });

  it('lists every baseline term at 0 when nothing matches the selection', () => {
    const results: FilterResults = {
      includedInDataCatalog: result('includedInDataCatalog', []),
    };

    const merged = addBaselineTerms([SOURCES], results, baseline);

    expect(merged?.includedInDataCatalog.terms.map(t => t.count)).toEqual([
      0, 0, 0,
    ]);
  });

  it('waits for the filter’s own counts before adding terms', () => {
    const results: FilterResults = {
      includedInDataCatalog: result('includedInDataCatalog', [], {
        loading: true,
      }),
    };

    expect(addBaselineTerms([SOURCES], results, baseline)).toEqual(results);
  });

  it('leaves the date histogram as it is', () => {
    const results: FilterResults = { date: result('date', []) };

    expect(addBaselineTerms([DATE], results, baseline)).toEqual(results);
  });

  it('returns the results unchanged without a baseline', () => {
    const results: FilterResults = {
      includedInDataCatalog: result('includedInDataCatalog', []),
    };

    expect(addBaselineTerms([SOURCES], results, undefined)).toBe(results);
  });
});
