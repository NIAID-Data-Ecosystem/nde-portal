import {
  Alert,
  Box,
  Flex,
  HStack,
  Spinner,
  StackSeparator,
  VisuallyHidden,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import GLOBAL_COPY from 'configs/content/global.json';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import { useRouter } from 'next/router';
import React, { useCallback, useMemo, useState } from 'react';
import { useLocalStorage } from 'usehooks-ts';

import { ONTOLOGY_STALE_TIME, useNodeCounts } from '../hooks/useNodeCounts';
import {
  OntologyLineageItemWithCounts,
  OntologyLineageRequestParams,
} from '../types';
import { fetchLineageFromBioThingsAPI } from '../utils/api-helpers';
import { mergePreviousLineageWithChildrenData } from '../utils/ontology-helpers';
import {
  COUNT_COLUMN_WIDTH,
  getTooltipContentByCountType,
} from './ontology-browser-count-tag';
import { OntologyBrowserHeader } from './ontology-browser-header';
import {
  DEFAULT_ONTOLOGY_BROWSER_SETTINGS,
  OntologyBrowserSettings,
} from './settings';
import { transformSettingsToLocalStorageConfig } from './settings/helpers';
import { Tree, TreeProps } from './tree';
import { OntologyTreeBreadcrumbs } from './tree/components/breadcrumbs';
import {
  OntologyTreeHeaderItem,
  OntologyTreeHeaders,
} from './tree/components/tree-headers';

// Lineages longer than this start condensed, when that setting is on.
const MAX_VISIBLE_NODES = 5;

export const OntologyBrowser = ({
  searchList,
  setSearchList,
}: {
  searchList: Pick<
    OntologyLineageItemWithCounts,
    'ontologyName' | 'taxonId' | 'label' | 'counts'
  >[];
  setSearchList: React.Dispatch<
    React.SetStateAction<
      Pick<
        OntologyLineageItemWithCounts,
        'ontologyName' | 'taxonId' | 'label' | 'counts'
      >[]
    >
  >;
}) => {
  // Retrieve view settings from local storage
  const [viewSettings] = useLocalStorage('ontology-browser-view', () =>
    transformSettingsToLocalStorageConfig(DEFAULT_ONTOLOGY_BROWSER_SETTINGS),
  );

  // Extract the query ID from the router, defaulting to the root taxon ID
  const router = useRouter();
  const id = router.query.id || '1';
  const ontology = router.query.ontology || 'ncbitaxon';

  // Memoize query parameters to avoid recalculating on each render
  const queryParams = useMemo(() => {
    return {
      q: (router.query.q || '__all__') as string,
      id: Array.isArray(id) ? id[0] : id,
      ontology: ontology as OntologyLineageRequestParams['ontology'],
    };
  }, [id, router.query.q, ontology]);

  // Identifies what the tree shows. Loaded children and expanded rows belong to
  // one scope, so a new term or query never shows the previous one's counts.
  const scope = JSON.stringify(queryParams);

  // --- 1. Fetch lineage structure (no counts yet) ---
  const {
    data: ontologyLineageData,
    error,
    isLoading,
  } = useQuery({
    // Without `q`: it only affects counts.
    queryKey: [
      'ontology-browser-structure',
      queryParams.id,
      queryParams.ontology,
    ],
    queryFn: ({ signal }) =>
      fetchLineageFromBioThingsAPI(
        { id: queryParams.id, ontology: queryParams.ontology },
        signal,
      ),
    enabled: router.isReady && !!queryParams.id,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: ONTOLOGY_STALE_TIME,
  });

  // --- 2. Split visible vs hidden nodes ---
  const isCondensed = !!viewSettings?.isCondensed;
  const lineageLength = ontologyLineageData?.lineage.length ?? 0;
  const condensedStartIndex =
    isCondensed && lineageLength > MAX_VISIBLE_NODES ? lineageLength - 3 : 0;

  const [visibleLineage, hiddenLineage] = useMemo(() => {
    const nodes = ontologyLineageData?.lineage ?? [];
    return [
      nodes.slice(condensedStartIndex),
      nodes.slice(0, condensedStartIndex),
    ];
  }, [ontologyLineageData, condensedStartIndex]);

  // --- 3. Fetch counts (visible first, hidden after) ---
  const visibleNodes = useNodeCounts(visibleLineage, queryParams.q);
  const hiddenNodes = useNodeCounts(hiddenLineage, queryParams.q, {
    enabled: visibleNodes.every(node => node.countsStatus !== 'loading'),
    isBackground: true,
  });

  // --- 4. Children loaded by expanding nodes ---
  const [loadedChildren, setLoadedChildren] = useState<{
    scope: string;
    nodes: OntologyLineageItemWithCounts[];
  }>({ scope, nodes: [] });

  const updateLineageWithChildren = useCallback(
    (children: OntologyLineageItemWithCounts[]) => {
      setLoadedChildren(prev => {
        const prevNodes = prev.scope === scope ? prev.nodes : [];
        const nodes = mergePreviousLineageWithChildrenData(prevNodes, children);
        return nodes === prev.nodes ? prev : { scope, nodes };
      });
    },
    [scope],
  );

  // --- 5. Combine into the lineage shown ---
  // Derived rather than stored, so results can arrive in any order without
  // overwriting each other.
  const lineage = useMemo(
    () =>
      mergePreviousLineageWithChildrenData(
        [...hiddenNodes, ...visibleNodes],
        loadedChildren.scope === scope ? loadedChildren.nodes : [],
      ),
    [hiddenNodes, visibleNodes, loadedChildren, scope],
  );

  // --- 6. Handle condensed/expanded view ---
  // The breadcrumb the user expanded the tree from. Only applies to the view it
  // was picked in.
  const view = `${scope}|${isCondensed}`;
  const [expandedFrom, setExpandedFrom] = useState<{
    view: string;
    index: number;
  } | null>(null);
  const showFromIndex =
    expandedFrom?.view === view ? expandedFrom.index : condensedStartIndex;

  // Stable, so tree rows only re-render when their own data changes.
  const toggleInSearchList: TreeProps['addToSearch'] = useCallback(
    ({ ontologyName, taxonId, label, counts }) => {
      setSearchList(prev =>
        prev.some(item => item.taxonId === taxonId)
          ? prev.filter(item => item.taxonId !== taxonId)
          : [...prev, { ontologyName, taxonId, label, counts }],
      );
    },
    [setSearchList],
  );

  // The selected term is the deepest one of the fetched lineage. `lineage` can't
  // tell: loaded children come after it.
  const selectedOntologyNode = ontologyLineageData?.lineage.at(-1) ?? null;

  if (error) {
    return (
      <Alert.Root status='error' role='alert'>
        <Alert.Indicator />
        <Box>
          <Alert.Title>{ONTOLOGY_BROWSER_COPY.tree.error.title}</Alert.Title>
          <Alert.Description>
            {ONTOLOGY_BROWSER_COPY.tree.error.description}{' '}
          </Alert.Description>
        </Box>
      </Alert.Root>
    );
  }

  return (
    <Flex
      className='onto-table'
      w='100%'
      alignItems='flex-start'
      flexWrap='wrap'
      flex={1}
    >
      {/* `minWidth: 0` at base lets the tree shrink to the viewport; `auto`
          would size it to its min-content and push it off-screen. */}
      <Box flex={2} minWidth={{ base: 0, md: '500px' }}>
        <Flex
          w='100%'
          alignItems={{ base: 'flex-start', md: 'flex-end' }}
          flexDirection={{ base: 'column', md: 'row' }}
          flexWrap='wrap'
          gap={2}
          justifyContent='space-between'
          mb={1}
        >
          <OntologyBrowserHeader selectedNode={selectedOntologyNode} />
          <OntologyBrowserSettings
            label={ONTOLOGY_BROWSER_COPY.viewSettings.label}
            buttonProps={{ size: 'sm' }}
          />
        </Flex>
        {/* Tree Browser */}
        <Box
          w='100%'
          bg='white'
          border='1px solid'
          borderRadius='semi'
          borderColor='gray.600'
          overflow='hidden'
        >
          {isLoading || !router.isReady ? (
            // v3's Spinner has no `label`; v2 rendered this text visually hidden.
            <Spinner size='md' color='primary.500' m={4}>
              <VisuallyHidden>{GLOBAL_COPY.status.loading}</VisuallyHidden>
            </Spinner>
          ) : (
            lineage.length > 0 && (
              <>
                {showFromIndex > 0 && (
                  <OntologyTreeBreadcrumbs
                    lineageNodes={lineage.slice(0, showFromIndex)}
                    showFromIndex={showFromIndex}
                    updateShowFromIndex={index =>
                      setExpandedFrom({ view, index })
                    }
                  />
                )}

                <OntologyTreeHeaders>
                  <OntologyTreeHeaderItem
                    label={ONTOLOGY_BROWSER_COPY.tree.columns.term.label}
                  />
                  <HStack
                    justifyContent='flex-end'
                    flex={1}
                    gap={3}
                    separator={<StackSeparator borderColor='gray.100' />}
                  >
                    <OntologyTreeHeaderItem
                      label={ONTOLOGY_BROWSER_COPY.tree.columns.termCount.label}
                      tooltipContent={getTooltipContentByCountType('termCount')}
                      w={COUNT_COLUMN_WIDTH}
                      maxW={{ md: 130 }}
                    />
                    <OntologyTreeHeaderItem
                      label={
                        ONTOLOGY_BROWSER_COPY.tree.columns.termAndChildrenCount
                          .label
                      }
                      w={COUNT_COLUMN_WIDTH}
                      maxW={{ md: 130 }}
                      tooltipContent={getTooltipContentByCountType(
                        'termAndChildrenCount',
                      )}
                    />
                  </HStack>
                </OntologyTreeHeaders>

                <Tree
                  key={scope}
                  params={queryParams}
                  showFromIndex={showFromIndex}
                  lineage={lineage}
                  updateLineage={updateLineageWithChildren}
                  isIncludedInSearch={id => {
                    return searchList.some(item => item.taxonId === id);
                  }}
                  addToSearch={toggleInSearchList}
                />
              </>
            )
          )}
        </Box>
      </Box>
    </Flex>
  );
};
