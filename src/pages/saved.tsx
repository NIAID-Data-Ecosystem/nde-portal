/**
 * User Favorites Page - Protected route requiring authentication
 */

import { Box, Flex, Heading, Separator, Text } from '@chakra-ui/react';
import SAVED_COPY from 'configs/content/saved.json';
import { useEffect, useMemo, useRef, useState } from 'react';
import { withAuth } from 'src/components/auth/withAuth';
import {
  BookmarkInlineIcon,
  SaveButtonLabel,
} from 'src/components/bookmark-buttons/inline-icons';
import { getPageSeoConfig, PageContainer } from 'src/components/page-container';
import { RichText } from 'src/components/rich-text';
import { useAuth } from 'src/hooks/useAuth';
import { useUserData } from 'src/hooks/useUserData';
import { SavedQuery } from 'src/hooks/useUserData/types';
import { ENABLE_AUTH } from 'src/utils/feature-flags';
import { SavedDataErrorAlert } from 'src/views/saved/components/saved-data-error-banner';
import { SavedEmptyState } from 'src/views/saved/components/saved-empty-state';
import { SavedTableSection } from 'src/views/saved/components/saved-table-section';
import { useBatchResourcesData } from 'src/views/saved/hooks/useBatchResourcesData';
import {
  SAVED_QUERY_COLUMNS,
  SAVED_QUERY_INITIAL_SORT,
  SAVED_RESOURCE_COLUMNS,
  SAVED_RESOURCE_INITIAL_SORT,
} from 'src/views/saved/table-config';
import { SavedResourceItem } from 'src/views/saved/types';

// Module-level so their identities are stable: each table rebuilds all of its
// rows whenever `getRowId` changes, which an inline function would do on every
// render (e.g. every bookmark toggle).
const getSavedQueryRowId = (item: SavedQuery, idx: number) =>
  item.query + JSON.stringify(item.filters) || `__no-id-${idx}`;
const getSavedResourceRowId = (item: SavedResourceItem, idx: number) =>
  item.dataset_id || `__no-id-${idx}`;

const SavedPage = () => {
  const { user } = useAuth();
  const { savedDatasets, savedQueries, isDevMode } = useUserData();

  // Snapshot the saved items once, the first time they load, and render the
  // tables from that snapshot rather than from the live (shrinking) lists. This
  // keeps an un-bookmarked row visible — its bookmark icon flips to empty but the
  // row stays so the user can re-bookmark it — and rows only reconcile on refresh.
  // The live lists still drive each row's favorited state and the delete itself.
  const [displayQueries, setDisplayQueries] = useState<typeof savedQueries>([]);
  const [displayDatasets, setDisplayDatasets] = useState<typeof savedDatasets>(
    [],
  );
  const capturedQueries = useRef(false);
  const capturedDatasets = useRef(false);
  useEffect(() => {
    if (!capturedQueries.current && savedQueries.length > 0) {
      capturedQueries.current = true;
      setDisplayQueries(savedQueries);
    }
  }, [savedQueries]);
  useEffect(() => {
    if (!capturedDatasets.current && savedDatasets.length > 0) {
      capturedDatasets.current = true;
      setDisplayDatasets(savedDatasets);
    }
  }, [savedDatasets]);

  // Hydrate each saved resource with type / source / dateModified fetched by id.
  const datasetIds = useMemo(
    () => displayDatasets.map(dataset => dataset.dataset_id),
    [displayDatasets],
  );
  const { data: resourceData } = useBatchResourcesData(datasetIds);
  const enrichedDatasets = useMemo<SavedResourceItem[]>(
    () =>
      displayDatasets.map(dataset => ({
        ...dataset,
        ...resourceData?.[dataset.dataset_id],
      })),
    [displayDatasets, resourceData],
  );

  if (!user || !ENABLE_AUTH) return null;
  return (
    <PageContainer meta={getPageSeoConfig('/saved')} px={0} py={0}>
      <Flex direction='column' gap={4} px={{ base: 4, lg: 40 }} py={8}>
        <Heading as='h1' size='lg'>
          {SAVED_COPY.header.heading}
        </Heading>
        <Text fontSize='md' lineHeight='moderate'>
          {SAVED_COPY.header.description}
        </Text>
        {isDevMode && (
          <Box
            bg='orange.50'
            borderWidth='1px'
            borderColor='orange.200'
            borderRadius='md'
            px={3}
            py={2}
            mb={3}
          >
            <Text fontSize='sm' color='orange.800' fontWeight='semibold'>
              {SAVED_COPY.devModeWarning.title}
            </Text>
            <Text fontSize='sm' color='orange.800' lineHeight='moderate'>
              {SAVED_COPY.devModeWarning.description}
            </Text>
          </Box>
        )}
        <SavedDataErrorAlert />
      </Flex>
      <Separator />
      <SavedTableSection
        title={SAVED_COPY.savedQueries.title}
        description={SAVED_COPY.savedQueries.description}
        columns={SAVED_QUERY_COLUMNS}
        initialSort={SAVED_QUERY_INITIAL_SORT}
        data={displayQueries}
        getRowId={getSavedQueryRowId}
        searchPlaceholder={SAVED_COPY.savedQueries.search.placeholder}
        searchAriaLabel={SAVED_COPY.savedQueries.search.ariaLabel}
        label={SAVED_COPY.savedQueries.table.label}
        noItemsState={
          <SavedEmptyState title={SAVED_COPY.common.noItems.title}>
            <RichText
              text={SAVED_COPY.savedQueries.noItems.body}
              components={{ bookmark: <BookmarkInlineIcon /> }}
            />
          </SavedEmptyState>
        }
      />
      <SavedTableSection
        title={SAVED_COPY.savedResources.title}
        description={SAVED_COPY.savedResources.description}
        columns={SAVED_RESOURCE_COLUMNS}
        initialSort={SAVED_RESOURCE_INITIAL_SORT}
        data={enrichedDatasets}
        getRowId={getSavedResourceRowId}
        searchPlaceholder={SAVED_COPY.savedResources.search.placeholder}
        searchAriaLabel={SAVED_COPY.savedResources.search.ariaLabel}
        label={SAVED_COPY.savedResources.table.label}
        noItemsState={
          <SavedEmptyState title={SAVED_COPY.common.noItems.title}>
            <RichText
              text={SAVED_COPY.savedResources.noItems.body}
              components={{
                saveButton: chunks => (
                  <SaveButtonLabel>{chunks}</SaveButtonLabel>
                ),
              }}
            />
          </SavedEmptyState>
        }
      />
    </PageContainer>
  );
};

// Wrap with auth protection - shows login prompt if not authenticated
export default withAuth(SavedPage);
