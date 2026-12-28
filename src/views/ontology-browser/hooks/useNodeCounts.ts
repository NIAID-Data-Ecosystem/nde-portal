import { useQueries, UseQueryResult } from '@tanstack/react-query';
import { useMemo } from 'react';

import { OntologyLineageItem, OntologyLineageItemWithCounts } from '../types';
import { fetchPortalCounts } from '../utils/api-helpers';

// How long taxonomy data and counts are reused before they're requested again.
export const ONTOLOGY_STALE_TIME = 5 * 60 * 1000;

type NodeCounts = Pick<OntologyLineageItemWithCounts, 'counts' | 'hasChildren'>;
type NodeCountsResult = { data?: NodeCounts; isError: boolean };

const combineAsTheyArrive = (
  results: UseQueryResult<NodeCounts>[],
): NodeCountsResult[] =>
  results.map(({ data, isError }) => ({ data, isError }));

// `null` until every request has settled, so arrivals don't cause re-renders.
const combineOnceSettled = (
  results: UseQueryResult<NodeCounts>[],
): NodeCountsResult[] | null =>
  results.some(result => result.isPending)
    ? null
    : combineAsTheyArrive(results);

/**
 * Adds portal counts to nodes. Each taxon is its own query, so one failed
 * request only affects its own node, which gets `countsStatus: 'error'`.
 *
 * @param options.isBackground - Let other count requests go first.
 * @param options.waitForAll - Report every node as loading until all of them
 * have settled. For lists that sort or filter by count, so that they rearrange
 * once instead of on every response.
 */
export const useNodeCounts = (
  nodes: OntologyLineageItem[],
  q: string,
  {
    enabled = true,
    isBackground = false,
    waitForAll = false,
  }: { enabled?: boolean; isBackground?: boolean; waitForAll?: boolean } = {},
): OntologyLineageItemWithCounts[] => {
  const results = useQueries({
    queries: nodes.map(node => ({
      queryKey: ['ontology-browser-counts', q, node.taxonId],
      queryFn: async ({ signal }): Promise<NodeCounts> => {
        const response = await fetchPortalCounts(
          [node],
          { q },
          { isBackground, signal },
        );
        const match = response.find(({ taxonId }) => taxonId === node.taxonId);
        if (!match) {
          throw new Error(`No counts returned for taxon ${node.taxonId}`);
        }
        return { counts: match.counts, hasChildren: match.hasChildren };
      },
      enabled,
      refetchOnWindowFocus: false,
      staleTime: ONTOLOGY_STALE_TIME,
    })),
    combine: waitForAll ? combineOnceSettled : combineAsTheyArrive,
  });

  return useMemo(
    () =>
      nodes.map((node, index) => {
        const result = results?.[index];
        if (result?.data) {
          return {
            ...node,
            counts: result.data.counts,
            hasChildren: node.hasChildren || result.data.hasChildren,
          };
        }
        return {
          ...node,
          countsStatus: result?.isError
            ? ('error' as const)
            : ('loading' as const),
        };
      }),
    [nodes, results],
  );
};
