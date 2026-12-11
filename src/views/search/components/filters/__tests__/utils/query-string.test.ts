jest.mock('src/utils/formatting/formatResourceType', () => ({
  formatResourceTypeForAPI: jest.fn((value: string) => `api-${value}`),
}));

let mockAnyNoExclusivity = true;
let mockMetadataAvailability = true;
jest.mock('src/utils/feature-flags', () => ({
  ...jest.requireActual('src/utils/feature-flags'),
  get SHOW_FILTER_ANY_NO_EXCLUSIVITY() {
    return mockAnyNoExclusivity;
  },
  get SHOW_FILTER_METADATA_AVAILABILITY() {
    return mockMetadataAvailability;
  },
}));

import { SelectedFilterType } from '../../types';
import {
  getFacetSelection,
  getSelectedFilterDisplay,
  normalizeFilterValues,
  OR_FILTER_KEY,
  queryFilterObject2String,
  queryFilterString2Object,
  sanitizeExistsFilterValues,
  updateFacetSelection,
} from '../../utils/query-string';

describe('filters/utils/query-string', () => {
  it('builds query strings for standard values, date ranges, @type, and exists objects', () => {
    const result = queryFilterObject2String({
      topic: ['alpha', 'beta'],
      date: ['2020-01-01', '2021-12-31'],
      '@type': ['Dataset'],
      source: [{ _exists_: ['source'] }, { '-_exists_': ['source'] }],
      empty: [''],
    });

    expect(result).toContain('(topic:("alpha" OR "beta"))');
    expect(result).toContain('(date:["2020-01-01" TO "2021-12-31"])');
    expect(result).toContain('(@type:("api-Dataset"))');
    expect(result).toContain(
      '(source:(_exists_:("source")) OR (-_exists_:("source")))',
    );
  });

  it('returns null for no selected filter values', () => {
    expect(queryFilterObject2String({ topic: [], date: [] })).toBeNull();
  });

  it('never serializes the reserved _applyDefaultDate marker', () => {
    const result = queryFilterObject2String({
      topic: ['alpha'],
      _applyDefaultDate: false,
    } as unknown as Parameters<typeof queryFilterObject2String>[0]);

    expect(result).toBe('(topic:("alpha"))');
    expect(result).not.toContain('_applyDefaultDate');
  });

  it('returns null when only the reserved _applyDefaultDate marker is present', () => {
    expect(
      queryFilterObject2String({
        _applyDefaultDate: false,
      } as unknown as Parameters<typeof queryFilterObject2String>[0]),
    ).toBeNull();
  });

  it('handles a selected filter value that is unexpectedly a string', () => {
    const result = queryFilterObject2String({
      topic: 'alpha',
    } as unknown as Parameters<typeof queryFilterObject2String>[0]);

    expect(result).toBe('(topic:("alpha"))');
  });

  it('parses query strings back to filter objects', () => {
    const parsed = queryFilterString2Object(
      '(topic:("alpha" OR "beta")) AND (date:["2020-01-01" TO "2021-12-31"])',
    );
    expect(parsed).toEqual({
      topic: ['alpha', 'beta'],
      date: ['2020-01-01', '2021-12-31'],
    });
  });

  it('serializes and round-trips a cross-field OR (`_or`) group', () => {
    const filters: SelectedFilterType = {
      [OR_FILTER_KEY]: [
        { 'includedInDataCatalog.name': ['acd@NIAID'] },
        { _id: ['dde_123'] },
      ],
    };
    const str = queryFilterObject2String(filters);

    expect(str).toBe(
      '(includedInDataCatalog.name:("acd@NIAID") OR _id:("dde_123"))',
    );
    expect(queryFilterString2Object(str!)).toEqual(filters);
  });

  it('serializes and round-trips an `_or` group with an AND-ed multi-field entry', () => {
    const filters: SelectedFilterType = {
      [OR_FILTER_KEY]: [
        { 'includedInDataCatalog.name': ['acd@NIAID'] },
        {
          'includedInDataCatalog.name': ['Data Discovery Engine (DDE)'],
          _id: ['dde_123'],
        },
      ],
    };
    const str = queryFilterObject2String(filters);

    expect(str).toBe(
      '(includedInDataCatalog.name:("acd@NIAID") OR ((includedInDataCatalog.name:("Data Discovery Engine (DDE)")) AND (_id:("dde_123"))))',
    );
    expect(queryFilterString2Object(str!)).toEqual(filters);
    // Still round-trips when AND-combined with other filters.
    const withTopic = { ...filters, topic: ['alpha'] };
    expect(
      queryFilterString2Object(queryFilterObject2String(withTopic)!),
    ).toEqual(withTopic);
  });

  it('keeps a single field multi-value OR distinct from an `_or` group', () => {
    // The inner OR sits inside the parens -> a single field, not an `_or` group.
    expect(queryFilterString2Object('(topic:("alpha" OR "beta"))')).toEqual({
      topic: ['alpha', 'beta'],
    });
  });

  it('AND-combines an `_or` group with other filters without disturbing them', () => {
    const filters: SelectedFilterType = {
      [OR_FILTER_KEY]: [
        { 'includedInDataCatalog.name': ['acd@NIAID'] },
        { _id: ['dde_123'] },
      ],
      topic: ['alpha'],
    };
    const str = queryFilterObject2String(filters);
    expect(str).toContain(
      '(includedInDataCatalog.name:("acd@NIAID") OR _id:("dde_123"))',
    );
    expect(str).toContain('(topic:("alpha"))');
    expect(str).toContain(' AND ');
    expect(queryFilterString2Object(str!)).toEqual(filters);
  });

  it('does not misparse an _exists_ OR group as a cross-field `_or`', () => {
    // Later segments start with `(` (no `field:` prefix), so this stays a
    // single-field parse and never produces an `_or` key.
    const parsed = queryFilterString2Object(
      '(source:(_exists_:("source")) OR (-_exists_:("source")))',
    );
    expect(parsed).not.toBeNull();
    expect(parsed).not.toHaveProperty(OR_FILTER_KEY);
  });

  it('handles invalid and array queryString input safely', () => {
    expect(queryFilterString2Object(undefined)).toBeNull();
    expect(queryFilterString2Object(['a', 'b'])).toBeNull();
    expect(queryFilterString2Object('(invalid)')).toEqual({});
  });

  it('normalizes exists values and selected display values', () => {
    expect(
      normalizeFilterValues(['_exists_', '-_exists_', 'x'], 'facet'),
    ).toEqual([{ _exists_: ['facet'] }, { '-_exists_': ['facet'] }, 'x']);

    expect(
      getSelectedFilterDisplay([
        { _exists_: ['f'] },
        { '-_exists_': ['f'] },
        'x',
      ]),
    ).toEqual(['_exists_', '-_exists_', 'x']);
  });

  it('supports date exact-match formatting and wrapper converters', () => {
    const q = queryFilterObject2String({ date: ['2020-01-01'] });
    expect(q).toBe('(date:2020-01-01)');
    expect(queryFilterString2Object(q!)).toEqual({ date: ['2020-01-01'] });
    expect(queryFilterString2Object('')).toBeNull();
  });

  // The Content Type filter maps to two API fields: about.name and
  // exampleOfWork.about.name. The generated query must apply the selected
  // values to both fields with OR, and parsing that query back must preserve
  // the original filter so the selection is not lost after a page reload.
  describe('merged multi-field filters', () => {
    const ABOUT = 'about.name';
    const EXAMPLE_OF_WORK = 'exampleOfWork.about.name';

    it('emits one OR-joined clause per field', () => {
      expect(queryFilterObject2String({ [ABOUT]: ['Genome'] })).toBe(
        `((${ABOUT}:("Genome")) OR (${EXAMPLE_OF_WORK}:("Genome")))`,
      );
    });

    it('repeats every selected value across both fields', () => {
      expect(
        queryFilterObject2String({ [ABOUT]: ['Genome', 'Tomogram'] }),
      ).toBe(
        `((${ABOUT}:("Genome" OR "Tomogram")) OR ` +
          `(${EXAMPLE_OF_WORK}:("Genome" OR "Tomogram")))`,
      );
    });

    it('retargets _exists_ values at the field of their own clause', () => {
      expect(
        queryFilterObject2String({ [ABOUT]: [{ _exists_: [ABOUT] }] }),
      ).toBe(
        `((${ABOUT}:(_exists_:("${ABOUT}"))) OR ` +
          `(${EXAMPLE_OF_WORK}:(_exists_:("${EXAMPLE_OF_WORK}"))))`,
      );
    });

    it.each([
      ['a single value', { [ABOUT]: ['Genome'] }],
      ['several values', { [ABOUT]: ['Genome', 'Tomogram'] }],
      ['an _exists_ value', { [ABOUT]: [{ _exists_: [ABOUT] }] }],
    ])('round-trips %s back to the filter object', (_label, filters) => {
      const built = queryFilterObject2String(filters);
      expect(queryFilterString2Object(built!)).toEqual(filters);
    });

    it('round-trips alongside other filters joined by AND', () => {
      const filters = {
        'topicCategory.name.raw': ['Genomics'],
        [ABOUT]: ['Genome'],
      };
      const built = queryFilterObject2String(filters);

      expect(built).toBe(
        '(topicCategory.name.raw:("Genomics")) AND ' +
          `((${ABOUT}:("Genome")) OR (${EXAMPLE_OF_WORK}:("Genome")))`,
      );
      expect(queryFilterString2Object(built!)).toEqual(filters);
    });

    it('still parses the pre-merge single-field form, so old URLs keep working', () => {
      expect(queryFilterString2Object(`(${ABOUT}:("Genome"))`)).toEqual({
        [ABOUT]: ['Genome'],
      });
    });

    // Content Type values that name a resource type also match records of
    // that type, so the filter returns the same results as the Content Types
    // pills on cards and resource pages.
    describe('resource type widening', () => {
      it.each([
        ['Dataset', 'Dataset'],
        ['Sample', 'Sample'],
        ['Software', 'ComputationalTool'],
      ])('widens %s with @type:%s', (value, resourceType) => {
        expect(queryFilterObject2String({ [ABOUT]: [value] })).toBe(
          `((${ABOUT}:("${value}")) OR ` +
            `(${EXAMPLE_OF_WORK}:("${value}")) OR ` +
            `(@type:("${resourceType}")))`,
        );
      });

      it('matches the value case-insensitively', () => {
        expect(queryFilterObject2String({ [ABOUT]: ['dataset'] })).toContain(
          '(@type:("Dataset"))',
        );
      });

      it('leaves values that name no resource type alone', () => {
        expect(queryFilterObject2String({ [ABOUT]: ['Genome'] })).toBe(
          `((${ABOUT}:("Genome")) OR (${EXAMPLE_OF_WORK}:("Genome")))`,
        );
      });

      it('lists only the mapped values when the selection is mixed', () => {
        expect(
          queryFilterObject2String({ [ABOUT]: ['Genome', 'Dataset'] }),
        ).toBe(
          `((${ABOUT}:("Genome" OR "Dataset")) OR ` +
            `(${EXAMPLE_OF_WORK}:("Genome" OR "Dataset")) OR ` +
            '(@type:("Dataset")))',
        );
      });

      it('emits each resource type once when several values map to it', () => {
        expect(
          queryFilterObject2String({ [ABOUT]: ['Dataset', 'dataset'] }),
        ).toContain('(@type:("Dataset")))');
      });

      // @type is on every record, so widening "Any" would match everything.
      it('never widens an _exists_ selection', () => {
        expect(
          queryFilterObject2String({ [ABOUT]: [{ _exists_: [ABOUT] }] }),
        ).not.toContain('@type');
      });

      it.each([
        ['a widened value', { [ABOUT]: ['Dataset'] }],
        ['a mixed selection', { [ABOUT]: ['Genome', 'Dataset'] }],
      ])('round-trips %s back to the filter object', (_label, filters) => {
        const built = queryFilterObject2String(filters);
        expect(queryFilterString2Object(built!)).toEqual(filters);
      });
    });
  });
});

describe('`_or` group facet selection', () => {
  const NAME = 'includedInDataCatalog.name';
  const DDE = 'Data Discovery Engine (DDE)';
  const group: SelectedFilterType = {
    [OR_FILTER_KEY]: [
      { [NAME]: ['acd@NIAID'] },
      { [NAME]: [DDE], _id: ['dde_123'] },
    ],
    topic: ['alpha'],
  };

  it('includes values held in the group in the facet selection', () => {
    expect(getFacetSelection(group, NAME)).toEqual(['acd@NIAID', DDE]);
    expect(getFacetSelection(group, 'topic')).toEqual(['alpha']);
    expect(getFacetSelection(group, '_id')).toEqual(['dde_123']);
    expect(getFacetSelection(undefined, NAME)).toEqual([]);
  });

  it('replaces facets that are not in a group', () => {
    expect(updateFacetSelection(group, 'topic', ['beta'])).toEqual({
      ...group,
      topic: ['beta'],
    });
  });

  it('deselecting DDE drops its entry (and `_id`) and flattens the group', () => {
    expect(updateFacetSelection(group, NAME, ['acd@NIAID'])).toEqual({
      topic: ['alpha'],
      [NAME]: ['acd@NIAID'],
    });
  });

  it('deselecting the source keeps the DDE record scoped by `_id`', () => {
    expect(updateFacetSelection(group, NAME, [DDE])).toEqual({
      topic: ['alpha'],
      [NAME]: [DDE],
      _id: ['dde_123'],
    });
  });

  it('OR-s a newly selected value into the group', () => {
    expect(
      updateFacetSelection(group, NAME, ['acd@NIAID', DDE, 'other']),
    ).toEqual({
      ...group,
      [NAME]: [],
      [OR_FILTER_KEY]: [...group[OR_FILTER_KEY], { [NAME]: ['other'] }],
    });
  });

  it('clearing the facet removes the whole group', () => {
    expect(updateFacetSelection(group, NAME, [])).toEqual({
      topic: ['alpha'],
      [NAME]: [],
    });
  });
});

describe('sanitizeExistsFilterValues', () => {
  const SPECIFIED = '_exists_';
  const UNSPECIFIED = '-_exists_';

  afterEach(() => {
    mockAnyNoExclusivity = true;
    mockMetadataAvailability = true;
  });

  describe('with SHOW_FILTER_METADATA_AVAILABILITY', () => {
    it.each([
      [
        'Specified deselects everything else',
        ['Enterovirus', UNSPECIFIED, SPECIFIED],
        ['Enterovirus', UNSPECIFIED],
        [SPECIFIED],
      ],
      [
        'a value deselects Specified',
        [SPECIFIED, 'Enterovirus'],
        [SPECIFIED],
        ['Enterovirus'],
      ],
      [
        'Unspecified keeps the selected values',
        ['Enterovirus', 'Zika virus', UNSPECIFIED],
        ['Enterovirus', 'Zika virus'],
        ['Enterovirus', 'Zika virus', UNSPECIFIED],
      ],
      [
        'a value keeps Unspecified',
        [UNSPECIFIED, 'Enterovirus'],
        [UNSPECIFIED],
        [UNSPECIFIED, 'Enterovirus'],
      ],
      [
        'Unspecified replaces Specified',
        [SPECIFIED, UNSPECIFIED],
        [SPECIFIED],
        [UNSPECIFIED],
      ],
      [
        'values are still OR-ed together',
        ['Enterovirus', 'Zika virus'],
        ['Enterovirus'],
        ['Enterovirus', 'Zika virus'],
      ],
      ['the last value can be deselected', [], [UNSPECIFIED], []],
      [
        'Unspecified can be deselected, keeping the values',
        ['Enterovirus'],
        ['Enterovirus', UNSPECIFIED],
        ['Enterovirus'],
      ],
    ])('%s', (_, values, prevValues, expected) => {
      expect(sanitizeExistsFilterValues(values, prevValues)).toEqual(expected);
    });

    it('applies the same rules to the object form used in the URL filters', () => {
      const specified = { _exists_: ['pathogen'] };
      const unspecified = { '-_exists_': ['pathogen'] };

      // A Visual Summary chart click arrives with the facet's stored values.
      expect(
        sanitizeExistsFilterValues([unspecified, 'Enterovirus'], [unspecified]),
      ).toEqual([unspecified, 'Enterovirus']);
      expect(
        sanitizeExistsFilterValues([specified, 'Enterovirus'], [specified]),
      ).toEqual(['Enterovirus']);
    });

    it('keeps the date range when resources with no date are added', () => {
      expect(
        sanitizeExistsFilterValues(
          ['2000-01-01', '2026-12-31', UNSPECIFIED],
          ['2000-01-01', '2026-12-31'],
        ),
      ).toEqual(['2000-01-01', '2026-12-31', UNSPECIFIED]);
    });
  });

  describe('without SHOW_FILTER_METADATA_AVAILABILITY', () => {
    beforeEach(() => {
      mockMetadataAvailability = false;
    });

    it('makes Unspecified exclusive too', () => {
      expect(
        sanitizeExistsFilterValues(
          ['Enterovirus', UNSPECIFIED],
          ['Enterovirus'],
        ),
      ).toEqual([UNSPECIFIED]);
      expect(
        sanitizeExistsFilterValues([UNSPECIFIED, 'Enterovirus'], [UNSPECIFIED]),
      ).toEqual(['Enterovirus']);
    });

    it('changes nothing when SHOW_FILTER_ANY_NO_EXCLUSIVITY is off as well', () => {
      mockAnyNoExclusivity = false;
      const values = [SPECIFIED, 'Enterovirus', UNSPECIFIED];
      expect(sanitizeExistsFilterValues(values, [SPECIFIED])).toBe(values);
    });
  });

  it('round-trips Unspecified combined with values through the URL string', () => {
    const facet = 'infectiousAgent.displayName.raw';
    const filters = {
      [facet]: ['Enterovirus', 'Zika virus', { '-_exists_': [facet] }],
      'includedInDataCatalog.name': ['Zenodo'],
    };
    const filterString = queryFilterObject2String(filters);

    // One OR group per facet, AND-ed with the other facets. The API returns
    // the union for it (checked against the live API).
    expect(filterString).toBe(
      `(${facet}:("Enterovirus" OR "Zika virus") OR (-_exists_:("${facet}"))) AND ` +
        '(includedInDataCatalog.name:("Zenodo"))',
    );
    expect(queryFilterString2Object(filterString!)).toEqual(filters);
  });
});
