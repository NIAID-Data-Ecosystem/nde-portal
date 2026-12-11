import { FILTER_CONFIGS } from 'src/views/search/components/filters/config';

import { FILTER_KEY_ALIASES, normalizeFilterAliases } from '../filter-aliases';

const LINK_KEY = 'sourceOrganization.name';
const PANEL_KEY = 'sourceOrganization.name.raw';

describe('FILTER_KEY_ALIASES', () => {
  it('maps every alias to a filter property', () => {
    const properties = FILTER_CONFIGS.map(config => config.property);
    Object.values(FILTER_KEY_ALIASES).forEach(property =>
      expect(properties).toContain(property),
    );
  });
});

describe('normalizeFilterAliases', () => {
  it("moves a program collection link's filter onto the Program Collection filter", () => {
    expect(
      normalizeFilterAliases({
        date: ['2000-01-01', '2026-12-31'],
        [LINK_KEY]: ['NIAID CFAR Program'],
      }),
    ).toEqual({
      date: ['2000-01-01', '2026-12-31'],
      [PANEL_KEY]: ['NIAID CFAR Program'],
    });
  });

  it('merges with values already selected in the panel, without duplicates', () => {
    expect(
      normalizeFilterAliases({
        [PANEL_KEY]: ['NIAID HVTN Network', 'NIAID CFAR Program'],
        [LINK_KEY]: ['NIAID CFAR Program', 'NIAID DAIDS'],
      }),
    ).toEqual({
      [PANEL_KEY]: ['NIAID HVTN Network', 'NIAID CFAR Program', 'NIAID DAIDS'],
    });
  });

  it('renames the field an "Any"/"No" value checks', () => {
    expect(
      normalizeFilterAliases({ [LINK_KEY]: [{ _exists_: [LINK_KEY] }] }),
    ).toEqual({ [PANEL_KEY]: [{ _exists_: [PANEL_KEY] }] });
  });

  // Callers memoize on the result, so it must not change identity needlessly.
  it('returns the same object when there is no alias key', () => {
    const filters = { [PANEL_KEY]: ['NIAID DAIDS'], _id: ['x'] };
    expect(normalizeFilterAliases(filters)).toBe(filters);
  });
});
