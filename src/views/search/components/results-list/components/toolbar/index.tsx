import { createListCollection, Flex, Stack } from '@chakra-ui/react';
import SEARCH_COPY from 'configs/content/search.json';
import { useRouter } from 'next/router';
import React from 'react';
import {
  CustomViewExport,
  DownloadMetadata,
} from 'src/components/download-metadata';
import { Params } from 'src/utils/api';
import {
  PAGE_SIZE_OPTIONS,
  SORT_OPTIONS,
} from 'src/views/search/config/defaultQuery';
import { usePaginationContext } from 'src/views/search/context/pagination-context';
import { TabType } from 'src/views/search/types';
import { updateRoute } from 'src/views/search/utils/update-route';

import { SelectWithLabel } from './components/select-input';

/*
[COMPONENT INFO]:
 Search results toolbar displays sort/size controls, an optional extra-actions
 slot, and the Download Metadata button.

 `extraActions` is an optional render prop for inserting additional controls
 (e.g. "Customize Columns") to the left of the Download Metadata button.

 `viewModeControl` is an optional slot rendered on its own row above the other
 controls, so that the sort/size/actions line is left intact.
*/

export const SearchResultsToolbar = ({
  id,
  params,
  extraActions,
  viewModeControl,
  customViewExport,
}: {
  id: TabType['id'];
  params: Params;
  /** Optional content rendered to the left of the Download Metadata button. */
  extraActions?: React.ReactNode;
  /** Optional content rendered on its own row above the other controls. */
  viewModeControl?: React.ReactNode;
  /**
   * The table view currently shown, enabling the "XLSX Format (Custom Result
   * View)" download option. Omit for card views.
   */
  customViewExport?: CustomViewExport;
}) => {
  const router = useRouter();

  const { getPagination, setPagination } = usePaginationContext();
  const { size, sort } = getPagination(id);

  return (
    <>
      <Flex
        borderBottom={{ base: '1px solid' }}
        borderColor={{ base: 'bg.alt' }}
        flexDirection={{ base: 'column-reverse', md: 'row' }}
        alignItems={{ base: 'unset', md: 'center' }}
        justifyContent={'space-between'}
        flexWrap={{ base: 'nowrap', md: 'wrap' }}
        rowGap={2}
        pb={2}
        w='100%'
      >
        <Stack
          flexDirection={{ base: 'column', sm: 'row' }}
          flexWrap='wrap'
          gap={[1, 4]}
        >
          {/* View mode (optional), on its own row above the other controls */}
          {viewModeControl}
          {/* Sort menu */}
          <SelectWithLabel
            label={SEARCH_COPY.toolbar.sortBy}
            collection={createListCollection({ items: SORT_OPTIONS })}
            value={[sort]}
            onValueChange={({ value }) => {
              const update = { sort: value[0], from: 1 };
              setPagination(id, update);
              updateRoute(router, update);
            }}
            width='250px'
          />

          {/* Size menu */}
          <SelectWithLabel
            label={SEARCH_COPY.toolbar.rowsPerPage}
            collection={createListCollection({ items: PAGE_SIZE_OPTIONS })}
            value={[`${size}`]}
            onValueChange={({ value }) => {
              const update = { size: +value[0], from: 1 };
              // Update pagination state for the current tab.
              setPagination(id, update);
              updateRoute(router, update);
            }}
            width='100px'
          />
        </Stack>

        {/* Right-side actions: optional extra slot + Download Metadata */}
        <Flex
          flexWrap='wrap'
          columnGap={2}
          rowGap={2}
          alignItems='center'
          alignSelf='flex-end'
        >
          {extraActions && (
            <Flex pb={{ base: 2, md: 0 }} alignItems='flex-end'>
              {extraActions}
            </Flex>
          )}
          <DownloadMetadata
            pb={{ base: 2, md: 0 }}
            exportFileName={`nde-results-${(params.q ?? '').replaceAll(
              ' ',
              '_',
            )}`}
            params={params}
            customViewExport={customViewExport}
            buttonProps={{ variant: 'outline' }}
          >
            {SEARCH_COPY.toolbar.downloadMetadata}
          </DownloadMetadata>
        </Flex>
      </Flex>
    </>
  );
};
