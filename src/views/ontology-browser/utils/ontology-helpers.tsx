import { OntologyLineageItemWithCounts } from '../types';
/**
 * Retrieves the child nodes of a given parent node from the ontology lineage data.
 *
 * @param parentId - The taxon ID of the parent node whose children need to be retrieved.
 * @param data - The array of ontology lineage items to search within.
 * @returns - An array of child nodes for the specified parent node.
 *
 */
export const getChildren = (
  parentId: OntologyLineageItemWithCounts['taxonId'],
  lineage: OntologyLineageItemWithCounts[],
): OntologyLineageItemWithCounts[] => {
  return lineage.filter(
    item => item.parentTaxonId !== undefined && item.parentTaxonId === parentId,
  );
};

/**
 * Sorts the children list by term count and term+children count in descending order.
 *
 * @param childrenList - The list of children nodes to sort.
 * @returns - The sorted list of children nodes.
 */
export const sortChildrenList = (
  childrenList: OntologyLineageItemWithCounts[],
) => {
  const sorted = childrenList.sort((a, b) => {
    const aCount = a?.counts?.termCount;
    const bCount = b?.counts?.termCount;

    // Nodes without counts (loading or failed) go last.
    if (aCount === undefined || bCount === undefined) {
      return Number(aCount === undefined) - Number(bCount === undefined);
    }

    // First, sort by `counts.term` in descending order
    if (aCount !== bCount) {
      return bCount - aCount;
    }

    // // Then, sort by `term+children` in descending order
    // if (a.counts.termAndChildrenCount !== b.counts.termAndChildrenCount) {
    //   return b.counts.termAndChildrenCount - a.counts.termAndChildrenCount;
    // }

    return 0;
  });
  return sorted;
};

// Takes the counts (or their status) from `incoming`. Returns `node` itself when
// nothing changed, so that memoized rows don't re-render.
const updateCounts = (
  node: OntologyLineageItemWithCounts,
  incoming?: OntologyLineageItemWithCounts,
): OntologyLineageItemWithCounts => {
  if (incoming?.counts) {
    const isUnchanged =
      node.counts?.termCount === incoming.counts.termCount &&
      node.counts?.termAndChildrenCount ===
        incoming.counts.termAndChildrenCount;
    return isUnchanged
      ? node
      : {
          ...node,
          counts: incoming.counts,
          countsStatus: undefined,
          hasChildren: node.hasChildren || incoming.hasChildren,
        };
  }
  // Counts already shown stay until there are new ones.
  if (
    !node.counts &&
    incoming?.countsStatus &&
    incoming.countsStatus !== node.countsStatus
  ) {
    return { ...node, countsStatus: incoming.countsStatus };
  }
  return node;
};

/**
 * Adds children to a lineage. Nodes already in it keep their place and their
 * open/selected state, and only take the children data's counts.
 *
 * @returns - The previous lineage itself when nothing changed.
 */
export const mergePreviousLineageWithChildrenData = (
  previousLineage: OntologyLineageItemWithCounts[] | null,
  childrenData: OntologyLineageItemWithCounts[],
) => {
  if (!previousLineage) return [];

  // If no children, return previous lineage as it is
  if (childrenData.length === 0) return previousLineage;

  const childrenById = new Map(childrenData.map(node => [node.taxonId, node]));
  const updatedLineage = previousLineage.map(node =>
    updateCounts(node, childrenById.get(node.taxonId)),
  );

  const existingTaxonIds = new Set(previousLineage.map(node => node.taxonId));
  const newChildren = childrenData.filter(
    child => !existingTaxonIds.has(child.taxonId),
  );

  const isUnchanged =
    newChildren.length === 0 &&
    updatedLineage.every((node, index) => node === previousLineage[index]);
  return isUnchanged ? previousLineage : [...updatedLineage, ...newChildren];
};
