import axios from 'axios';
import { fetchSearchResults } from 'src/utils/api';

import { OntologyChildrenRequestParams, OntologyLineageItem } from '../types';
import {
  fetchChildrenCounts,
  fetchChildrenFromBioThingsAPI,
  fetchPortalCounts,
  getLineageCountsParams,
} from './api-helpers';

jest.mock('axios');
jest.mock('src/utils/api', () => ({ fetchSearchResults: jest.fn() }));

const mockedAxios = axios as jest.Mocked<typeof axios>;
const mockedFetchSearchResults = fetchSearchResults as jest.Mock;

const record = (taxid: number, children: number[] = []) => ({
  _id: `${taxid}`,
  _version: 1,
  children,
  parent_taxid: 10239,
  rank: 'realm',
  scientific_name: `Taxon ${taxid}`,
  taxid,
});

const params = {
  // Small enough to always use the portal's counts of its children.
  node: { id: '10239', counts: { termCount: 1, termAndChildrenCount: 1000 } },
  q: '',
  id: '10239',
  ontology: 'ncbitaxon',
  from: 0,
  size: 50,
} as OntologyChildrenRequestParams;

describe('fetchChildrenFromBioThingsAPI', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // Portal counts reference 3403061, a taxon that is no longer in NCBI /
  // BioThings (real case: expanding "Viruses").
  beforeEach(() => {
    mockedFetchSearchResults.mockResolvedValue({
      facets: {
        lineage: {
          children: {
            childTaxonCounts: [
              { taxonId: 2559587, count: 119928 },
              { taxonId: 3403061, count: 1252 },
            ],
          },
        },
      },
    });
    mockedAxios.get.mockResolvedValue({
      data: { children: [10472, 2559587] },
    });
  });

  it('only paginates over ids BioThings lists as children', async () => {
    mockedAxios.post.mockResolvedValue({
      data: [record(2559587), record(10472)],
    });

    const { pagination } = await fetchChildrenFromBioThingsAPI(params);

    // Portal-counted children first, stale id never requested or counted.
    expect(mockedAxios.post.mock.calls[0][1]).toMatchObject({
      ids: '2559587,10472',
    });
    expect(pagination).toMatchObject({ hasMore: false, totalElements: 2 });
  });

  it('skips records BioThings reports as notfound instead of throwing', async () => {
    mockedAxios.post.mockResolvedValue({
      data: [
        { query: '2559587', ...record(2559587, [1]) },
        { query: '3403061', notfound: true },
        { query: '10472', ...record(10472) },
      ],
    });

    const { children } = await fetchChildrenFromBioThingsAPI(params);

    expect(children.map(c => c.taxonId).sort()).toEqual(['10472', '2559587']);
    expect(children.find(c => c.taxonId === '2559587')?.hasChildren).toBe(true);
  });
});

// Ids of the taxa whose `lineage` facet was requested.
const facetRequests = () =>
  mockedFetchSearchResults.mock.calls
    .map(([request]) => request.lineage)
    .filter(Boolean);

describe('fetchChildrenFromBioThingsAPI portal counts', () => {
  const fetchChildrenOf = (node: object, size = 50) =>
    fetchChildrenFromBioThingsAPI({
      ...params,
      node: { ...params.node, counts: undefined, ...node },
      size,
    });

  beforeEach(() => {
    mockedFetchSearchResults.mockReset().mockResolvedValue({
      facets: {
        lineage: { children: { childTaxonCounts: [{ taxonId: 2, count: 7 }] } },
      },
    });
    mockedAxios.get.mockResolvedValue({ data: { children: [1, 2] } });
    mockedAxios.post
      .mockReset()
      .mockResolvedValue({ data: [record(2), record(1)] });
  });

  const small = { counts: { termCount: 1, termAndChildrenCount: 1000 } };
  const large = { counts: { termCount: 1, termAndChildrenCount: 2_000_000 } };

  it('passes on the counts the portal returned for the children', async () => {
    const { children } = await fetchChildrenOf(small);

    expect(facetRequests()).toEqual([10239]);
    expect(children.map(c => [c.taxonId, c.countsHint])).toEqual([
      ['2', { termAndChildrenCount: 7 }],
      ['1', undefined],
    ]);
  });

  it.each([
    ['large', large],
    ['of unknown size', {}],
  ])(
    'skips the portal counts of a node %s whose children fit on one page',
    async (_, node) => {
      const { children, pagination } = await fetchChildrenOf(node);

      expect(facetRequests()).toEqual([]);
      expect(children.map(c => c.countsHint)).toEqual([
        'maybe-large',
        'maybe-large',
      ]);
      expect(pagination).toMatchObject({ hasMore: false, totalElements: 2 });
    },
  );

  describe('when the API sends direct counts', () => {
    beforeEach(() => {
      mockedFetchSearchResults.mockResolvedValue({
        facets: {
          lineage: {
            children: {
              childTaxonCounts: [{ taxonId: 2, count: 7, directCount: 5 }],
            },
          },
        },
      });
    });

    it('uses them as they are for a user query', async () => {
      const { children, canCountTogether } =
        await fetchChildrenFromBioThingsAPI({ ...params, q: 'malaria' });

      expect(children[0].countsHint).toEqual({
        termAndChildrenCount: 7,
        termCount: 5,
      });
      expect(canCountTogether).toBe(false);
    });

    // That request leaves out records without a lineage, so they're too low.
    it('does not use those of the narrowed request', async () => {
      const { children, canCountTogether } = await fetchChildrenOf(small);

      expect(children[0].countsHint).toEqual({ termAndChildrenCount: 7 });
      expect(canCountTogether).toBe(true);
    });

    it('does not count the children of a large node together', async () => {
      const { canCountTogether } = await fetchChildrenOf(large, 1);

      expect(canCountTogether).toBe(false);
    });
  });

  it('does not count children together without direct counts', async () => {
    const { canCountTogether } = await fetchChildrenOf(small);

    expect(canCountTogether).toBe(false);
  });

  it('orders all children with datasets across pages, not just the top 10', async () => {
    // Highest count first, as the API sends them. The taxonomy lists them in
    // the opposite order, along with a child without datasets.
    const withDatasets = Array.from({ length: 30 }, (_, i) => ({
      taxonId: 130 - i,
      count: 130 - i,
    }));
    const ids = withDatasets.map(({ taxonId }) => taxonId);
    mockedFetchSearchResults.mockResolvedValue({
      facets: { lineage: { children: { childTaxonCounts: withDatasets } } },
    });
    mockedAxios.get.mockResolvedValue({
      data: { children: [1, ...[...ids].reverse()] },
    });

    const fetchPage = (from: number) =>
      fetchChildrenFromBioThingsAPI({ ...params, from, size: 20 });
    await fetchPage(0);
    await fetchPage(1);

    expect(mockedFetchSearchResults.mock.calls[0][0]).toMatchObject({
      lineage: 10239,
      lineage_size: 50000,
    });
    expect(
      mockedAxios.post.mock.calls.map(
        ([, body]) => (body as { ids: string }).ids,
      ),
    ).toEqual([ids.slice(0, 20).join(), [...ids.slice(20), 1].join()]);
  });

  it('uses them to order the children of a large node over several pages', async () => {
    await fetchChildrenOf(large, 1);

    expect(facetRequests()).toEqual([10239]);
    expect(mockedAxios.post.mock.lastCall?.[1]).toMatchObject({ ids: '2' });
  });
});

describe('fetchChildrenCounts', () => {
  it('returns both counts of the requested children the API lists', async () => {
    mockedFetchSearchResults.mockReset().mockResolvedValue({
      facets: {
        lineage: {
          children: {
            childTaxonCounts: [
              { taxonId: 1, count: 7, directCount: 50 },
              // A sibling that shares records with the requested children.
              { taxonId: 9, count: 3, directCount: 3 },
            ],
          },
        },
      },
    });

    const counts = await fetchChildrenCounts('10239', [
      { taxonId: '1' },
      { taxonId: '2' },
    ] as OntologyLineageItem[]);

    expect(counts).toEqual({ 1: { termCount: 50, termAndChildrenCount: 7 } });
    expect(mockedFetchSearchResults).toHaveBeenCalledTimes(1);
    expect(mockedFetchSearchResults.mock.calls[0][0]).toEqual({
      q: '_meta.lineage.taxon:(1 OR 2) OR species.identifier:(1 OR 2) OR infectiousAgent.identifier:(1 OR 2)',
      size: 0,
      lineage: 10239,
      lineage_size: 50000,
    });
  });
});

describe('getLineageCountsParams', () => {
  it.each([undefined, '', '__all__'])(
    'matches only records that mention the taxon when the query is %p',
    q => {
      expect(getLineageCountsParams(9606, q)).toEqual({
        q: '_meta.lineage.taxon:9606 OR species.identifier:9606 OR infectiousAgent.identifier:9606',
        size: 0,
        lineage: 9606,
      });
    },
  );

  it('does not narrow the root taxon', () => {
    expect(getLineageCountsParams(1, '__all__').q).toBe('__all__');
  });

  // Adding clauses to free text changes what the API matches.
  it("leaves the user's query unchanged", () => {
    expect(getLineageCountsParams(9606, 'malaria').q).toBe('malaria');
  });
});

describe('fetchPortalCounts', () => {
  const DIRECT = 'species.identifier:5 OR infectiousAgent.identifier:5';
  const LINEAGE = '_meta.lineage.taxon:5';
  const node = (countsHint?: OntologyLineageItem['countsHint']) =>
    ({ taxonId: '5', hasChildren: false, countsHint } as OntologyLineageItem);

  beforeEach(() => {
    mockedFetchSearchResults
      .mockReset()
      .mockImplementation(async ({ extra_filter }) => ({
        total: extra_filter === DIRECT ? 3 : 8,
        facets: { lineage: { totalRecords: 3, totalLineageRecords: 8 } },
      }));
  });

  it.each([
    ['one facet request by default', undefined, [undefined]],
    [
      'two totals for a taxon that may be large',
      'maybe-large',
      [DIRECT, LINEAGE],
    ],
    [
      'one total when the other count is known',
      { termAndChildrenCount: 8 },
      [DIRECT],
    ],
  ] as const)('makes %s', async (_, countsHint, filters) => {
    const [result] = await fetchPortalCounts([node(countsHint)], {
      q: 'malaria',
    });

    // The counts are the same however they were fetched.
    expect(result).toMatchObject({
      counts: { termCount: 3, termAndChildrenCount: 8 },
      hasChildren: true,
    });
    const requests = mockedFetchSearchResults.mock.calls.map(([r]) => r);
    expect(requests.map(r => r.extra_filter)).toEqual(filters);
    requests.forEach(r => expect(r.q).toBe('malaria'));
  });

  it('makes no request when both counts are known', async () => {
    const [result] = await fetchPortalCounts(
      [node({ termCount: 0, termAndChildrenCount: 8 })],
      {},
    );

    expect(result.counts).toEqual({ termCount: 0, termAndChildrenCount: 8 });
    expect(mockedFetchSearchResults).not.toHaveBeenCalled();
  });

  it('fails rather than showing 0 when a total is missing', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedFetchSearchResults.mockResolvedValue({});

    await expect(
      fetchPortalCounts([node({ termAndChildrenCount: 8 })], {}),
    ).rejects.toThrow('No total returned');
    log.mockRestore();
  });

  it('drops queued requests when aborted, without logging an error', async () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => {});
    const controller = new AbortController();
    const request = fetchPortalCounts(
      Array.from({ length: 10 }, () => node()),
      {},
      { signal: controller.signal },
    );
    controller.abort();

    await expect(request).rejects.toBe(controller.signal.reason);
    expect(mockedFetchSearchResults.mock.calls.length).toBeLessThan(10);
    expect(log).not.toHaveBeenCalled();
    log.mockRestore();
  });

  it('fetches on-screen counts before background ones already queued', async () => {
    mockedFetchSearchResults.mockReset().mockResolvedValue({
      facets: { lineage: { totalRecords: 1, totalLineageRecords: 2 } },
    });
    const nodes = (ids: number[]) =>
      ids.map(id => ({ taxonId: `${id}` } as OntologyLineageItem));

    const background = fetchPortalCounts(
      nodes([11, 12, 13, 14]),
      {},
      { isBackground: true },
    );
    const onScreen = fetchPortalCounts(nodes([21]), {});
    await Promise.all([background, onScreen]);

    const order = mockedFetchSearchResults.mock.calls.map(
      ([params]) => params.lineage,
    );
    expect(order).toHaveLength(5);
    expect(order.indexOf(21)).toBeLessThan(order.indexOf(14));
  });
});
