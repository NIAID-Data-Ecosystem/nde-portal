import { renderHook } from '@testing-library/react';
import {
  defaultSearchValue,
  isRepoMatcherApproved,
  removeUnnamedDefinedTerms,
  useRepositoryMatcherData,
} from '../useRepositoryMatcherData';
import { useSourcesList } from 'src/hooks/api/useSourcesList';

// The hook now delegates fetching/merging to `useSourcesList` (which merges
// resource catalogs into the metadata sources, de-duplicates them, and filters
// out feature-flagged repository types). Its own job is to filter by
// `isRepoMatcherApproved` and build the per-column table rows + search blob.
jest.mock('src/hooks/api/useSourcesList');

const mockUseSourcesList = useSourcesList as jest.Mock;

const setSources = ({
  sources = [] as any[],
  isLoading = false,
  error = null as Error | null,
}: {
  sources?: any[];
  isLoading?: boolean;
  error?: Error | null;
} = {}) => {
  mockUseSourcesList.mockReturnValue({ data: sources, isLoading, error });
};

describe('defaultSearchValue', () => {
  it('returns null for nullish values', () => {
    expect(defaultSearchValue(null)).toBeNull();
    expect(defaultSearchValue(undefined)).toBeNull();
  });

  it('passes strings through and stringifies numbers', () => {
    expect(defaultSearchValue('hello')).toBe('hello');
    expect(defaultSearchValue(42)).toBe('42');
  });

  it('maps arrays of strings/numbers to string arrays', () => {
    expect(defaultSearchValue(['a', 1, 'b'])).toEqual(['a', '1', 'b']);
  });

  it('returns null for objects and mixed arrays', () => {
    expect(defaultSearchValue({ name: 'x' })).toBeNull();
    expect(defaultSearchValue([{ a: 1 }])).toBeNull();
  });
});

describe('removeUnnamedDefinedTerms', () => {
  it('drops DefinedTerm objects without a name', () => {
    expect(
      removeUnnamedDefinedTerms([
        { '@type': 'DefinedTerm', name: 'Malaria' },
        { '@type': 'DefinedTerm', identifier: '123' },
        { '@type': 'DefinedTerm', name: '' },
      ]),
    ).toEqual([{ '@type': 'DefinedTerm', name: 'Malaria' }]);
  });

  it('keeps unnamed objects of other types and non-object entries', () => {
    const value = [{ '@type': 'QuantitativeValue', minValue: 1 }, 'a', null];
    expect(removeUnnamedDefinedTerms(value)).toEqual(value);
  });

  it('returns non-array values unchanged', () => {
    const obj = { '@type': 'DefinedTerm' };
    expect(removeUnnamedDefinedTerms(obj)).toBe(obj);
    expect(removeUnnamedDefinedTerms('x')).toBe('x');
  });
});

describe('isRepoMatcherApproved', () => {
  it('uses `_RepoMatcherApproved` when present, regardless of status', () => {
    expect(
      isRepoMatcherApproved({
        _RepoMatcherApproved: true,
        creativeWorkStatus: 'Not Accepting Data',
      }),
    ).toBe(true);
    expect(
      isRepoMatcherApproved({
        _RepoMatcherApproved: false,
        creativeWorkStatus: 'Accepting Data',
      }),
    ).toBe(false);
  });

  it('falls back to `creativeWorkStatus` when the flag is missing', () => {
    expect(
      isRepoMatcherApproved({ creativeWorkStatus: 'Accepting Data' }),
    ).toBe(true);
    expect(isRepoMatcherApproved({ creativeWorkStatus: 'Retired' })).toBe(
      false,
    );
    expect(isRepoMatcherApproved({})).toBe(false);
    expect(isRepoMatcherApproved(undefined)).toBe(false);
  });

  it('treats a null flag as missing', () => {
    expect(
      isRepoMatcherApproved({
        _RepoMatcherApproved: null as unknown as boolean,
        creativeWorkStatus: 'Accepting Data',
      }),
    ).toBe(true);
  });
});

describe('useRepositoryMatcherData', () => {
  afterEach(() => jest.clearAllMocks());

  it('reports loading and returns no rows while sources load', () => {
    setSources({ isLoading: true });
    const { result } = renderHook(() => useRepositoryMatcherData());
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toEqual([]);
  });

  it('builds rows from sources accepting data, with transformed columns and a search blob', () => {
    setSources({
      sources: [
        {
          _id: 'c1',
          name: 'Catalog One',
          type: ['Resource Catalog'],
          creativeWorkStatus: 'Accepting Data',
          genre: 'IID',
        },
        // excluded: not accepting data.
        {
          _id: 'retired',
          name: 'Retired Repo',
          type: ['Dataset Repository'],
          creativeWorkStatus: 'Retired',
        },
        {
          _id: 'r1',
          name: 'Repo One',
          type: ['Dataset Repository'],
          creativeWorkStatus: 'Accepting Data',
          conditionsOfAccess: 'Open',
        },
      ],
    });

    const { result } = renderHook(() => useRepositoryMatcherData());
    const { data } = result.current;

    // Only the two "Accepting Data" sources become rows, in source order.
    expect(data.map(r => r._id)).toEqual(['c1', 'r1']);
    // Per-column transformed values are present and the search blob is built.
    expect((data[0].name as { label: string }).label).toBe('Catalog One');
    expect(data[0]._search).toContain('catalog one');
    expect(data[0]._search).toContain('iid');
  });

  it('keeps approved sources and drops unapproved ones, falling back to status for sources without the flag', () => {
    setSources({
      sources: [
        // approved: the flag wins over status.
        {
          _id: 'approved',
          name: 'Approved Repo',
          type: ['Dataset Repository'],
          _RepoMatcherApproved: true,
          creativeWorkStatus: 'Not Accepting Data',
        },
        // excluded: not approved, even though it is accepting data.
        {
          _id: 'unapproved',
          name: 'Unapproved Repo',
          type: ['Dataset Repository'],
          _RepoMatcherApproved: false,
          creativeWorkStatus: 'Accepting Data',
        },
        // no flag (e.g. a standalone resource catalog): status decides.
        {
          _id: 'catalog',
          name: 'Catalog',
          type: ['Resource Catalog'],
          creativeWorkStatus: 'Accepting Data',
        },
      ],
    });

    const { result } = renderHook(() => useRepositoryMatcherData());
    expect(result.current.data.map(r => r._id)).toEqual([
      'approved',
      'catalog',
    ]);
  });

  it('removes unnamed DefinedTerms from column values', () => {
    setSources({
      sources: [
        {
          _id: 'r1',
          name: 'Repo One',
          type: ['Dataset Repository'],
          creativeWorkStatus: 'Accepting Data',
          healthCondition: [
            { '@type': 'DefinedTerm', name: 'Malaria' },
            { '@type': 'DefinedTerm', identifier: 'MONDO_123' },
          ],
        },
      ],
    });
    const { result } = renderHook(() => useRepositoryMatcherData());
    expect(result.current.data[0].healthCondition).toEqual([
      { '@type': 'DefinedTerm', name: 'Malaria' },
    ]);
  });

  it('falls back to an empty id for items without an _id', () => {
    setSources({
      sources: [
        {
          name: 'No Id Repo',
          type: ['Dataset Repository'],
          creativeWorkStatus: 'Accepting Data',
        },
      ],
    });
    const { result } = renderHook(() => useRepositoryMatcherData());
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data[0]._id).toBe('');
  });

  it('handles undefined source data', () => {
    mockUseSourcesList.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null,
    });
    const { result } = renderHook(() => useRepositoryMatcherData());
    expect(result.current.data).toEqual([]);
  });

  it('surfaces the sources error', () => {
    const err = new Error('boom');
    setSources({ error: err });
    const { result } = renderHook(() => useRepositoryMatcherData());
    expect(result.current.error).toBe(err);
  });
});
