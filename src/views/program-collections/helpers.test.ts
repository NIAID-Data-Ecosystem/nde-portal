import {
  getProgramCollectionResourceId,
  isProgramCollectionCard,
  matchesProgramQuery,
  ProgramCollection,
  transformTermToId,
} from './helpers';

describe('transformTermToId', () => {
  it('lowercases the term and replaces whitespace with hyphens', () => {
    expect(transformTermToId('Centers for  Research\tCREID')).toBe(
      'centers-for-research-creid',
    );
  });
});

const makeCollection = (
  sourceOrganization: Record<string, unknown> | null = {},
): ProgramCollection =>
  ({
    id: 'a-program',
    term: 'A Program',
    count: 1,
    sourceOrganization: sourceOrganization && {
      name: 'A Program',
      ...sourceOrganization,
    },
  } as ProgramCollection);

describe('getProgramCollectionResourceId', () => {
  it('returns the dde_ id from a sameAs string', () => {
    expect(
      getProgramCollectionResourceId(
        makeCollection({
          sameAs:
            'https://data.niaid.nih.gov/resources?id=dde_20d2077cd3bb4503',
        }),
      ),
    ).toBe('dde_20d2077cd3bb4503');
  });

  it('returns the dde_ id from the first matching url in a sameAs list', () => {
    expect(
      getProgramCollectionResourceId(
        makeCollection({
          sameAs: ['https://example.org/a', '/resources?id=dde_abc'],
        }),
      ),
    ).toBe('dde_abc');
  });

  it('returns undefined when there is no dde_ url', () => {
    expect(getProgramCollectionResourceId(makeCollection(null))).toBe(
      undefined,
    );
    expect(getProgramCollectionResourceId(makeCollection())).toBe(undefined);
    expect(
      getProgramCollectionResourceId(makeCollection({ sameAs: null })),
    ).toBe(undefined);
    expect(
      getProgramCollectionResourceId(
        makeCollection({ sameAs: ['https://example.org/program'] }),
      ),
    ).toBe(undefined);
  });
});

describe('isProgramCollectionCard', () => {
  it('returns true when sourceOrganization is null', () => {
    expect(isProgramCollectionCard(makeCollection(null))).toBe(true);
  });

  it('returns true when sameAs does not exist', () => {
    expect(isProgramCollectionCard(makeCollection())).toBe(true);
    expect(isProgramCollectionCard(makeCollection({ sameAs: null }))).toBe(
      true,
    );
    expect(isProgramCollectionCard(makeCollection({ sameAs: [] }))).toBe(true);
  });

  it('returns true when sameAs has no dde_ url', () => {
    expect(
      isProgramCollectionCard(
        makeCollection({ sameAs: 'https://example.org/program' }),
      ),
    ).toBe(true);
    expect(
      isProgramCollectionCard(
        makeCollection({
          sameAs: ['https://example.org/a', 'https://example.org/b'],
        }),
      ),
    ).toBe(true);
  });

  it('returns false when sameAs contains a dde_ url', () => {
    expect(
      isProgramCollectionCard(
        makeCollection({
          sameAs: 'https://data.niaid.nih.gov/resources?id=dde_abc',
        }),
      ),
    ).toBe(false);
    expect(
      isProgramCollectionCard(
        makeCollection({
          sameAs: ['https://example.org/a', '/resources?id=dde_abc'],
        }),
      ),
    ).toBe(false);
  });
});

describe('matchesProgramQuery', () => {
  const collection = makeCollection({
    name: 'Centers for Research in Emerging Infectious Diseases',
    alternateName: ['CREID'],
    abstract: 'A global network studying viral outbreaks.',
    description: 'Research centers located in regions with emerging threats.',
  });

  it('returns false for an empty or default query', () => {
    expect(matchesProgramQuery(collection, '')).toBe(false);
    expect(matchesProgramQuery(collection, undefined)).toBe(false);
    expect(matchesProgramQuery(collection, '__all__')).toBe(false);
  });

  it('matches the name, abstract and description', () => {
    expect(matchesProgramQuery(collection, 'emerging')).toBe(true);
    expect(matchesProgramQuery(collection, 'outbreaks')).toBe(true);
    expect(matchesProgramQuery(collection, 'regions')).toBe(true);
  });

  it('does not match alternate names', () => {
    expect(matchesProgramQuery(collection, 'creid')).toBe(false);
  });

  it('does not match a term absent from name, abstract and description', () => {
    expect(matchesProgramQuery(collection, 'CRSTAL')).toBe(false);
  });

  it('requires every term to match', () => {
    expect(matchesProgramQuery(collection, 'viral outbreaks')).toBe(true);
    expect(matchesProgramQuery(collection, 'viral malaria')).toBe(false);
  });

  it('ignores operators, quotes and field syntax', () => {
    expect(matchesProgramQuery(collection, '"viral" AND (outbreaks)')).toBe(
      true,
    );
    expect(
      matchesProgramQuery(collection, 'sourceOrganization.name:"Emerging"'),
    ).toBe(true);
  });
});
