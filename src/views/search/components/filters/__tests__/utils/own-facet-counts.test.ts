import { FilterConfig, SelectedFilterType } from '../../types';
import {
  getFiltersExcludingFacet,
  hasFacetSelection,
  hasOwnFacetCounts,
} from '../../utils/own-facet-counts';
import { queryFilterObject2String } from '../../utils/query-string';

const SOURCE = 'includedInDataCatalog.name';
const PATHOGEN = 'infectiousAgent.displayName.raw';

describe('getFiltersExcludingFacet', () => {
  it("drops the facet's own selections and keeps every other filter", () => {
    expect(
      getFiltersExcludingFacet(
        {
          [SOURCE]: ['Zenodo', 'Figshare'],
          [PATHOGEN]: ['Enterovirus'],
          date: ['2020-01-01', '2021-12-31'],
          _id: ['dde_123'],
        },
        SOURCE,
      ),
    ).toEqual({
      [PATHOGEN]: ['Enterovirus'],
      date: ['2020-01-01', '2021-12-31'],
      _id: ['dde_123'],
    });
  });

  it('drops an "Any"/"No" selection stored under the facet', () => {
    expect(
      getFiltersExcludingFacet(
        { [PATHOGEN]: [{ _exists_: [PATHOGEN] }], topic: ['x'] },
        PATHOGEN,
      ),
    ).toEqual({ topic: ['x'] });
  });

  it("drops Unspecified with the values it's combined with, and keeps other facets' Specified", () => {
    expect(
      getFiltersExcludingFacet(
        {
          [PATHOGEN]: ['Enterovirus', { '-_exists_': [PATHOGEN] }],
          [SOURCE]: [{ _exists_: [SOURCE] }],
        },
        PATHOGEN,
      ),
    ).toEqual({ [SOURCE]: [{ _exists_: [SOURCE] }] });
  });

  it('serializes to the same extra_filter when the facet has no selection', () => {
    const filters = { [PATHOGEN]: ['Enterovirus'], [SOURCE]: [] };

    expect(
      queryFilterObject2String(getFiltersExcludingFacet(filters, SOURCE)),
    ).toBe(queryFilterObject2String(filters));
  });

  // A source link ORs the source name with its catalog record. Ignoring the
  // name makes the OR match everything, so the whole group goes.
  it('drops an `_or` group that holds a selection for the facet', () => {
    expect(
      getFiltersExcludingFacet(
        {
          _or: [{ [SOURCE]: ['ImmPort'] }, { _id: ['dde_123'] }],
          [PATHOGEN]: ['Enterovirus'],
        },
        SOURCE,
      ),
    ).toEqual({ [PATHOGEN]: ['Enterovirus'] });
  });

  it('keeps an `_or` group that holds no selection for the facet', () => {
    const filters: SelectedFilterType = {
      _or: [{ [SOURCE]: ['ImmPort'] }, { _id: ['dde_123'] }],
      [PATHOGEN]: ['Enterovirus'],
    };

    expect(getFiltersExcludingFacet(filters, PATHOGEN)).toEqual({
      _or: filters._or,
    });
  });
});

describe('hasFacetSelection', () => {
  it('finds selections stored under the facet or inside an `_or` group', () => {
    expect(hasFacetSelection({ [SOURCE]: ['Zenodo'] }, SOURCE)).toBe(true);
    expect(
      hasFacetSelection(
        { _or: [{ [SOURCE]: ['ImmPort'] }, { _id: ['dde_123'] }] },
        SOURCE,
      ),
    ).toBe(true);
    expect(hasFacetSelection({ [SOURCE]: [] }, SOURCE)).toBe(false);
    expect(hasFacetSelection({ [PATHOGEN]: ['x'] }, SOURCE)).toBe(false);
  });
});

describe('hasOwnFacetCounts', () => {
  it('applies to term filters but not the date histogram', () => {
    expect(hasOwnFacetCounts({ queryType: 'facet' } as FilterConfig)).toBe(
      true,
    );
    expect(hasOwnFacetCounts({ queryType: 'source' } as FilterConfig)).toBe(
      true,
    );
    expect(hasOwnFacetCounts({ queryType: 'histogram' } as FilterConfig)).toBe(
      false,
    );
  });
});
