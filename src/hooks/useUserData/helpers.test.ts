import { findSavedQueryIndex, parseSavedQueryFilters } from './helpers';

describe('saved searches from program collection links', () => {
  // Saved before search read `sourceOrganization.name` as the Program
  // Collection filter's key. The same search must still show as saved.
  it('still match the search they were saved from', () => {
    const saved = {
      total: 10,
      query: '__all__',
      name: 'CFAR',
      filters: parseSavedQueryFilters({
        'sourceOrganization.name': ['NIAID CFAR Program'],
      }),
    };

    expect(saved.filters).toEqual({
      'sourceOrganization.name.raw': ['NIAID CFAR Program'],
    });
    expect(
      findSavedQueryIndex([saved], {
        query: '__all__',
        filters: { 'sourceOrganization.name.raw': ['NIAID CFAR Program'] },
      }),
    ).toBe(0);
  });
});
