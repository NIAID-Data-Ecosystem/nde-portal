import { useQueries, UseQueryResult } from '@tanstack/react-query';
import { useCallback } from 'react';

import { OntologyLineageItem, OntologyLineageItemWithCounts } from '../types';
import { fetchPortalCounts } from '../utils/api-helpers';

// How long taxonomy data and counts are reused before they're requested again.
export const ONTOLOGY_STALE_TIME = 5 * 60 * 1000;

type NodeCounts = Pick<OntologyLineageItemWithCounts, 'counts' | 'hasChildren'>;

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
  // Must change along with `nodes` and `q`: React Query reuses the last combined
  // result while this is the same function, so it would pair the new nodes, or
  // the same ones under a new query, with the previous counts.
  const combine = useCallback(
    (
      results: UseQueryResult<NodeCounts>[],
    ): OntologyLineageItemWithCounts[] => {
      const isWaiting = waitForAll && results.some(result => result.isPending);
      return nodes.map((node, index) => {
        const { data, isError } = results[index];
        if (data && !isWaiting) {
          return {
            ...node,
            counts: data.counts,
            hasChildren: node.hasChildren || data.hasChildren,
          };
        }
        return {
          ...node,
          countsStatus: isError && !isWaiting ? 'error' : 'loading',
        };
      });
    },
    // `q` isn't read above, but a new query needs a new function.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [nodes, q, waitForAll],
  );

  return useQueries({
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
    combine,
  });
};
