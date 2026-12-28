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
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from 'usehooks-ts';

import {
  OntologyLineageItemWithCounts,
  OntologyLineageRequestParams,
} from '../types';
import {
  fetchLineageFromBioThingsAPI,
  fetchPortalCounts,
} from '../utils/api-helpers';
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

  // State to manage the ontology tree lineage
  const [lineage, setLineage] = useState<
    OntologyLineageItemWithCounts[] | null
  >(null);

  // Index of the node used for the condensed view
  const [showFromIndex, setShowFromIndex] = useState(0);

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

  // --- 1. Fetch lineage structure (no counts yet) ---
  const {
    data: ontologyLineageData,
    error: biothingsError,
    isLoading: biothingsIsLoading,
  } = useQuery({
    queryKey: ['ontology-browser-structure', queryParams],
    queryFn: () =>
      fetchLineageFromBioThingsAPI({
        id: queryParams.id,
        ontology: queryParams.ontology,
      }),
    enabled: router.isReady && !!queryParams.id,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  // --- 2. Split visible vs hidden nodes ---
  const MAX_VISIBLE_NODES = 5;

  const visibleLineage = useMemo(() => {
    if (!ontologyLineageData) return [];
    const lineage = ontologyLineageData.lineage;
    const condensedStartIndex =
      viewSettings?.isCondensed && lineage.length > MAX_VISIBLE_NODES
        ? lineage.length - 3
        : 0;
    return lineage.slice(condensedStartIndex);
  }, [ontologyLineageData, viewSettings?.isCondensed]);

  const hiddenLineage = useMemo(() => {
    if (!ontologyLineageData) return [];
    const lineage = ontologyLineageData.lineage;
    return lineage.slice(0, lineage.length - visibleLineage.length);
  }, [ontologyLineageData, visibleLineage]);

  // --- 3. Query counts (visible first, hidden after) ---
  const visibleQuery = useQuery({
    queryKey: ['ontology-browser-visible', queryParams, visibleLineage],
    queryFn: () => fetchPortalCounts(visibleLineage, { q: queryParams.q }),
    enabled: visibleLineage.length > 0,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });

  const hiddenQuery = useQuery({
    queryKey: ['ontology-browser-hidden', queryParams, hiddenLineage],
    queryFn: () =>
      fetchPortalCounts(
        hiddenLineage,
        { q: queryParams.q },
        { isBackground: true },
      ),
    enabled: !!visibleQuery.data && hiddenLineage.length > 0,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
  });
  const loading = biothingsIsLoading || visibleQuery.isLoading;
  const error = biothingsError || visibleQuery.error;

  // --- 4. Merge results into lineage ---
  useEffect(() => {
    if (ontologyLineageData) {
      // Set base lineage (structure only)
      setLineage(ontologyLineageData.lineage);
    }
  }, [ontologyLineageData]);

  useEffect(() => {
    if (visibleQuery.data) {
      setLineage(prev => {
        if (!prev) return null;
        return [...(hiddenQuery.data ?? hiddenLineage), ...visibleQuery.data];
      });
    }
  }, [visibleQuery.data, hiddenQuery.data, hiddenLineage]);

  // --- 5. Handle condensed/expanded view ---
  useEffect(() => {
    const lineage = ontologyLineageData?.lineage || [];
    if (!loading && lineage) {
      const condensedStartIndex =
        viewSettings?.isCondensed && lineage.length > MAX_VISIBLE_NODES
          ? lineage.length - 3
          : 0;
      setShowFromIndex(condensedStartIndex);
    }
  }, [loading, ontologyLineageData, viewSettings?.isCondensed]);

  const updateLineageWithChildren = useCallback(
    (children: OntologyLineageItemWithCounts[]) => {
      setLineage(prev => mergePreviousLineageWithChildrenData(prev, children));
    },
    [],
  );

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

  // Selected node is the last in the lineage
  const selectedOntologyNode = useMemo(() => {
    return lineage?.at(-1) || null;
  }, [lineage]);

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
          {loading || !router.isReady ? (
            // v3's Spinner has no `label`; v2 rendered this text visually hidden.
            <Spinner size='md' color='primary.500' m={4}>
              <VisuallyHidden>{GLOBAL_COPY.status.loading}</VisuallyHidden>
            </Spinner>
          ) : (
            lineage && (
              <>
                {showFromIndex > 0 && (
                  <OntologyTreeBreadcrumbs
                    lineageNodes={lineage.slice(0, showFromIndex)}
                    showFromIndex={showFromIndex}
                    updateShowFromIndex={setShowFromIndex}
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
