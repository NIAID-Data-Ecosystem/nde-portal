import {
  Box,
  Flex,
  HStack,
  Icon,
  IconButton,
  List,
  StackSeparator,
  Text,
} from '@chakra-ui/react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import React, { useCallback, useEffect, useMemo } from 'react';
import {
  FaAngleRight,
  FaMagnifyingGlass,
  FaMinus,
  FaPlus,
} from 'react-icons/fa6';
import { Link } from 'src/components/link';
import { formatText } from 'src/components/rich-text';
import Tooltip from 'src/components/tooltip';
import { useLocalStorage } from 'usehooks-ts';

import {
  ONTOLOGY_STALE_TIME,
  useNodeCounts,
} from '../../../hooks/useNodeCounts';
import {
  OntologyLineageItem,
  OntologyLineageItemWithCounts,
} from '../../../types';
import {
  fetchChildrenCounts,
  fetchChildrenFromBioThingsAPI,
} from '../../../utils/api-helpers';
import { getChildren, sortChildrenList } from '../../../utils/ontology-helpers';
import { ErrorMessage } from '../../error-message';
import {
  getTooltipContentByCountType,
  OntologyBrowserCountTag,
} from '../../ontology-browser-count-tag';
import { DEFAULT_ONTOLOGY_BROWSER_SETTINGS } from '../../settings';
import { transformSettingsToLocalStorageConfig } from '../../settings/helpers';
import { getIndent, NodeExpansion, SIZE, TreeProps } from '..';
import { Pagination } from '../components/pagination';
import { Warning } from '../components/warning';

const hasZeroCounts = (node: OntologyLineageItemWithCounts) =>
  node?.counts?.termCount === 0 && node?.counts?.termAndChildrenCount === 0;

// Stable reference for nodes whose children aren't loaded.
const NO_CHILDREN: OntologyLineageItem[] = [];

interface TreeNodeRowProps {
  addToSearch: TreeProps['addToSearch'];
  depth: number;
  hasChildren: boolean;
  isIncludedInSearch: boolean;
  isLoading: boolean;
  isToggled: boolean;
  node: OntologyLineageItemWithCounts;
  searchQuery: string;
  toggleNode: () => void;
}

/**
 * TreeNodeRow Component
 *
 * A node's own row: toggle, term link, counts and the add-to-search button.
 * Memoized because a tree can hold hundreds of rows with several tooltips each,
 * and most updates (adding a term, loading children) affect one of them.
 *
 * Below `md` the row stacks: term on one line, counts right-aligned on the
 * next, in line with the header's columns.
 */
const TreeNodeRow = React.memo(function TreeNodeRow({
  addToSearch,
  depth,
  hasChildren,
  isIncludedInSearch,
  isLoading,
  isToggled,
  node,
  searchQuery,
  toggleNode,
}: TreeNodeRowProps) {
  return (
    <Flex
      flexDirection={{ base: 'column', md: 'row' }}
      alignItems={{ base: 'stretch', md: 'center' }}
      borderTop={depth !== 0 ? '0.25px solid' : 'none'}
      borderColor='gray.200'
      pl={getIndent(depth + 1)}
      _hover={{
        bg: 'blackAlpha.50',
      }}
    >
      <Flex alignItems='center' flex={1} px={{ base: 2, md: 4 }} py={2}>
        {hasChildren ? (
          // The chevron is the real toggle control. Keeping the toggle as a
          // dedicated <button> (rather than wrapping the whole row, term link
          // included, in `as='button'`) avoids nesting the term <a> inside a
          // button — axe's serious `nested-interactive` violation.
          <IconButton
            aria-label={formatText(
              ONTOLOGY_BROWSER_COPY.tree.node.expandAriaLabel,
              { label: node.label },
            )}
            aria-expanded={isToggled}
            variant='ghost'
            colorPalette='gray'
            // v3's `xs` is v2's `sm` (32px).
            size='xs'
            cursor='pointer'
            transform={isToggled ? 'rotate(90deg)' : ''}
            color='currentColor'
            // v3's ghost variant fills `[aria-expanded=true]`; v2 didn't.
            _expanded={{
              bg: 'transparent',
              _hover: { bg: 'colorPalette.subtle' },
            }}
            onClick={toggleNode}
          >
            <FaAngleRight />
          </IconButton>
        ) : (
          <Box mx={4}></Box>
        )}
        <Box
          alignItems='flex-start'
          flex={1}
          fontWeight='normal'
          lineHeight='moderate'
          ml={2}
          textAlign='left'
          wordBreak='break-word'
        >
          <Text color='gray.600' fontSize='12px'>
            {node.ontologyName} | {node.taxonId}
          </Text>
          <Tooltip
            content={getTooltipContentByCountType('termCount')}
            positioning={{ placement: 'bottom' }}
          >
            <Link
              href={`/search?q=${
                searchQuery && searchQuery !== '__all__'
                  ? `(${searchQuery}) AND `
                  : ''
              }(species.identifier:${
                node.taxonId
              } OR infectiousAgent.identifier:${node.taxonId})`}
              fontSize='xs'
            >
              <Icon as={FaMagnifyingGlass} mr={1.5} boxSize={3} />
              {/* A span, not the default <p>: the link is inline, so a block
                    child would drop the label onto its own line. */}
              <Text
                as='span'
                color='currentColor'
                fontWeight={node.state.selected ? 'semibold' : 'medium'}
                lineHeight='inherit'
                textAlign='left'
                fontSize='xs'
              >
                {node.label}
              </Text>
            </Link>
          </Tooltip>
        </Box>
      </Flex>
      <Flex
        alignItems='center'
        px={{ base: 2, md: 4 }}
        pt={{ base: 0, md: 2 }}
        pb={2}
      >
        <HStack
          flex={1}
          alignItems='unset'
          justifyContent='flex-end'
          gap={3}
          separator={<StackSeparator borderColor='gray.100' />}
        >
          <OntologyBrowserCountTag
            loading={isLoading || node.countsStatus === 'loading'}
            hasError={node.countsStatus === 'error'}
            tooltipLabel={getTooltipContentByCountType('termCount')}
          >
            {node?.counts?.termCount?.toLocaleString() || 0}
          </OntologyBrowserCountTag>
          <OntologyBrowserCountTag
            loading={isLoading || node.countsStatus === 'loading'}
            hasError={node.countsStatus === 'error'}
            tooltipLabel={getTooltipContentByCountType('termAndChildrenCount')}
          >
            {node?.counts?.termAndChildrenCount?.toLocaleString() || 0}
          </OntologyBrowserCountTag>
        </HStack>

        <IconButton
          ml={2}
          aria-label={formatText(
            isIncludedInSearch
              ? ONTOLOGY_BROWSER_COPY.common.removeFromSearchListAriaLabel
              : ONTOLOGY_BROWSER_COPY.tree.node.addToSearchListAriaLabel,
            { label: node.label },
          )}
          // v3's `2xs` is v2's `xs` (24px).
          size='2xs'
          variant='outline'
          onClick={e => {
            e.stopPropagation();
            addToSearch({
              counts: node.counts,
              label: node.label,
              ontologyName: node.ontologyName,
              taxonId: node.taxonId,
            });
          }}
        >
          {isIncludedInSearch ? <FaMinus /> : <FaPlus />}
        </IconButton>
      </Flex>
    </Flex>
  );
});

/**
 * TreeNode Component
 *
 * Represents a single node in the ontology tree.
 * - Handles toggling open/closed state to show or hide children.
 * - Fetches child nodes when toggled open if they haven't been loaded.
 * - Renders node details, including links, counts, and actions.
 */

export const TreeNode = (props: {
  addToSearch: TreeProps['addToSearch'];
  depth: number; //Depth level in the tree for indentation
  expansions: Record<string, NodeExpansion>; // By taxon ID
  isIncludedInSearch: TreeProps['isIncludedInSearch'];
  lineage: TreeProps['lineage'];
  node: OntologyLineageItemWithCounts;
  params: TreeProps['params'];
  updateExpansion: (taxonId: string, expansion: NodeExpansion) => void;
  updateLineage: (children: OntologyLineageItemWithCounts[]) => void;
}) => {
  const {
    addToSearch,
    depth = 0,
    expansions,
    isIncludedInSearch,
    lineage,
    node,
    params,
    updateExpansion,
    updateLineage,
  } = props;

  // Retrieve view settings from local storage
  const [viewSettings, setViewSettings] = useLocalStorage(
    'ontology-browser-view',
    () =>
      transformSettingsToLocalStorageConfig(DEFAULT_ONTOLOGY_BROWSER_SETTINGS),
  );

  // Children load once the user opens the node. Ancestors of the selected term
  // start open without loading theirs.
  const {
    isToggled = node.state.opened,
    isRequested = false,
    pageFrom = 0,
  }: Partial<NodeExpansion> = expansions[node.taxonId] ?? {};
  const {
    data: childrenData,
    error,
    isFetching,
    isPending,
    isPlaceholderData,
  } = useQuery({
    // Only what the request depends on. The node itself changes when its counts
    // arrive.
    queryKey: [
      'fetch-descendants',
      node.ontologyName,
      node.taxonId,
      params.q,
      pageFrom,
      SIZE,
    ],
    queryFn: ({ signal }) =>
      //  Fetch children from the BioThings API for the NCBI Taxonomy
      fetchChildrenFromBioThingsAPI(
        {
          node,
          q: params.q,
          id: node.taxonId,
          ontology: node.ontologyName,
          size: SIZE,
          from: pageFrom,
        },
        signal,
      ),
    enabled: node.hasChildren && isRequested,
    // Keeps the pagination details while the next page loads.
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: false,
    staleTime: ONTOLOGY_STALE_TIME,
  });
  const isLoading = isFetching && (isPending || isPlaceholderData);
  const pagination = childrenData?.pagination;

  // The last page fetched.
  const children = childrenData?.children ?? NO_CHILDREN;

  // Their counts in one request, where possible.
  const { data: childrenCounts, isLoading: isLoadingCounts } = useQuery({
    queryKey: [
      'ontology-browser-children-counts',
      node.taxonId,
      children.map(child => child.taxonId),
    ],
    queryFn: ({ signal }) =>
      fetchChildrenCounts(node.taxonId, children, signal),
    enabled: !!childrenData?.canCountTogether && children.length > 0,
    refetchOnWindowFocus: false,
    // On failure, each child's counts are requested separately instead.
    retry: false,
    staleTime: ONTOLOGY_STALE_TIME,
  });
  const childrenWithHints = useMemo(
    () =>
      childrenCounts
        ? children.map(child => ({
            ...child,
            countsHint: childrenCounts[child.taxonId] ?? child.countsHint,
          }))
        : children,
    [children, childrenCounts],
  );

  // Names show right away, counts follow.
  const fetchedChildren = useNodeCounts(childrenWithHints, params.q, {
    enabled: !isLoadingCounts,
    waitForAll: true,
  });

  const isCounting = fetchedChildren.some(
    child => child.countsStatus === 'loading',
  );

  // Toggle the node's open/closed state and fetch children if opening.
  const toggleNode = useCallback(() => {
    updateExpansion(node.taxonId, {
      isToggled: !isToggled,
      isRequested: isRequested || !isToggled,
      pageFrom,
    });
  }, [isRequested, isToggled, node.taxonId, pageFrom, updateExpansion]);

  // Update the lineage when the children or their counts are fetched.
  useEffect(() => {
    if (isToggled && fetchedChildren.length > 0) {
      updateLineage(fetchedChildren);
    }
  }, [isToggled, fetchedChildren, updateLineage]);

  // List of children nodes sorted by term count and filtered by hideEmptyCounts configuration
  const sortedChildrenList = useMemo(() => {
    const filterChildrenItems = (node: OntologyLineageItemWithCounts) => {
      // Filter out items with 0 counts if configured to do so
      if (viewSettings?.hideEmptyCounts) {
        return !hasZeroCounts(node);
      }
      return true;
    };
    // Sort the children list by descending termCount and filter out items with 0 counts if configured to do so
    const sorted = sortChildrenList(
      getChildren(node.taxonId, lineage).filter(filterChildrenItems),
    );
    return sorted;
  }, [lineage, node.taxonId, viewSettings?.hideEmptyCounts]);

  // Show pagination if there are more children to fetch or if the loading state is active
  const showPagination = useMemo(() => {
    return pagination?.hasMore || (isLoading && pageFrom > 0);
  }, [isLoading, pageFrom, pagination?.hasMore]);

  // Show a warning when there are hidden elements due to the hideEmptyCounts configuration and the children list contains some items with 0 counts
  const showHiddenElementsWarning = useMemo(
    () =>
      Boolean(
        isToggled &&
          viewSettings?.hideEmptyCounts &&
          fetchedChildren.some(node => hasZeroCounts(node)),
      ),
    [fetchedChildren, viewSettings?.hideEmptyCounts, isToggled],
  );

  // Determine if a node should be hidden if the view config is set to hide empty counts and the node has no datasets AND children have no datasets
  const shouldHideNode = useMemo(() => {
    return (
      viewSettings?.hideEmptyCounts && hasZeroCounts(node) && !node.hasChildren
    );
  }, [node, viewSettings?.hideEmptyCounts]);

  if (error) {
    return (
      <ErrorMessage title={ONTOLOGY_BROWSER_COPY.tree.node.error.title}>
        {ONTOLOGY_BROWSER_COPY.tree.node.error.body}
      </ErrorMessage>
    );
  }

  // Hide nodes with no children that have 0 datasets if configured to do so
  if (shouldHideNode) {
    return <></>;
  }
  return (
    <List.Item>
      <TreeNodeRow
        addToSearch={addToSearch}
        depth={depth}
        hasChildren={sortedChildrenList.length > 0 || node.hasChildren}
        isIncludedInSearch={isIncludedInSearch(node.taxonId)}
        isLoading={isLoading}
        isToggled={isToggled}
        node={node}
        searchQuery={params.q}
        toggleNode={toggleNode}
      />
      {isToggled && sortedChildrenList.length > 0 ? (
        <List.Root id='children-list' ps={0}>
          {sortedChildrenList.map(child => (
            <TreeNode
              key={child.id}
              addToSearch={addToSearch}
              isIncludedInSearch={isIncludedInSearch}
              node={child}
              params={params}
              lineage={lineage}
              depth={depth + 1}
              expansions={expansions}
              updateExpansion={updateExpansion}
              updateLineage={updateLineage}
            />
          ))}
          {/* If there are only children with 0 counts and the conmfiguration hides them, show a note */}
          {showHiddenElementsWarning && (
            <List.Item
              className='hiddenElementsWarning'
              bg='warning.subtle'
              fontSize='xs'
              px={4}
              py={2}
              pl={getIndent(depth + 2)}
            >
              <Warning
                node={node}
                onClick={() => {
                  if (viewSettings?.hideEmptyCounts) {
                    setViewSettings({
                      ...viewSettings,
                      hideEmptyCounts: false,
                    });
                  }
                }}
              />
            </List.Item>
          )}

          {/* Handles pagination when children items exceed the SIZE value */}
          {showPagination && (
            <List.Item
              borderTop='0.25px solid'
              borderColor='gray.200'
              px={4}
              py={2}
              pl={getIndent(depth + 2)}
              bg='niaid.50'
            >
              <Pagination
                hasMore={showPagination}
                loading={isLoading}
                node={node}
                numChildrenDisplayed={sortedChildrenList.length}
                totalElements={pagination?.totalElements || 0}
                // Moving on before this page's counts are in would drop them.
                disabled={isLoading || isCounting}
                // Advance by page index, not by displayed count: children
                // hidden by `hideEmptyCounts` make the visible list shorter
                // than the pages fetched.
                onShowMore={() =>
                  updateExpansion(node.taxonId, {
                    isToggled,
                    isRequested,
                    pageFrom: pageFrom + 1,
                  })
                }
              />
            </List.Item>
          )}
        </List.Root>
      ) : (
        <></>
      )}
    </List.Item>
  );
};
