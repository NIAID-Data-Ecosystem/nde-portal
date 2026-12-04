import {
  Accordion,
  Box,
  Button,
  CloseButton,
  Drawer,
  Flex,
  Heading,
  Icon,
  Portal,
  Text,
  useBreakpointValue,
  useDisclosure,
} from '@chakra-ui/react';
import REPOSITORY_MATCHER_COPY from 'configs/content/repository-matcher.json';
import React from 'react';
import { FaFilter } from 'react-icons/fa6';
import { formatText } from 'src/components/rich-text';
import { SelectedRepositoryMatcherFilters } from 'src/views/repository-matcher/hooks/useRepositoryMatcherFilters';
import { FILTERABLE_REPOSITORY_MATCHER_COLUMNS } from 'src/views/repository-matcher/table-config';
import { FiltersList } from 'src/views/search/components/filters/components/list';
import { FiltersSection } from 'src/views/search/components/filters/components/section';
import {
  FilterConfig,
  FilterTermType,
} from 'src/views/search/components/filters/types';

import { RepositoryMatcherColumn } from '../types';

const COPY = REPOSITORY_MATCHER_COPY.filters;

interface FiltersProps {
  termsByColumnId: Record<string, FilterTermType[]>;
  selected: SelectedRepositoryMatcherFilters;
  onChange: (columnId: string, values: string[]) => void;
  onClearAll: () => void;
  loading?: boolean;
}

// FiltersList only reads `name` and (optionally) `groupBy` off its config; the
// rest of FilterConfig is search-page plumbing we stub out here.
const toFilterConfig = (col: RepositoryMatcherColumn): FilterConfig => ({
  id: col.id,
  name: col.header,
  property: col.id,
  category: 'dataset',
  description: col.description ?? '',
  queryType: 'facet',
  groupBy: col.filter?.groupBy,
});

const FiltersAccordion: React.FC<
  Pick<FiltersProps, 'termsByColumnId' | 'selected' | 'onChange' | 'loading'>
> = ({ termsByColumnId, selected, onChange, loading }) => (
  <Accordion.Root
    multiple
    // FiltersSection uses its `id` as the accordion item value.
    defaultValue={FILTERABLE_REPOSITORY_MATCHER_COLUMNS.map(({ id }) => id)}
  >
    {FILTERABLE_REPOSITORY_MATCHER_COLUMNS.map(col => {
      const config = toFilterConfig(col);
      const { description, name } = config;
      return (
        <FiltersSection
          key={col.id}
          id={col.id}
          name={name}
          description={description}
        >
          <FiltersList
            config={config}
            colorPalette='secondary'
            searchPlaceholder={formatText(COPY.searchPlaceholder, {
              name: name.toLowerCase(),
            })}
            terms={termsByColumnId[col.id] ?? []}
            selectedFilters={selected[col.id] ?? []}
            handleSelectedFilters={values => onChange(col.id, values)}
            loading={!!loading}
          />
        </FiltersSection>
      );
    })}
  </Accordion.Root>
);

export const Filters: React.FC<FiltersProps> = ({
  termsByColumnId,
  selected,
  onChange,
  onClearAll,
  loading,
}) => {
  const isMobile = useBreakpointValue(
    { base: true, md: false },
    { fallback: 'md' },
  );
  const { open, onOpen, onClose } = useDisclosure();

  if (isMobile) {
    return (
      <>
        <Button
          variant='outline'
          size='sm'
          onClick={onOpen}
          colorPalette='gray'
          fontWeight='medium'
        >
          <Icon as={FaFilter} boxSize={3} />
          {COPY.openLabel}
        </Button>
        <Drawer.Root
          open={open}
          placement='end'
          size='full'
          onOpenChange={e => {
            if (!e.open) {
              onClose();
            }
          }}
        >
          <Portal>
            <Drawer.Backdrop />
            <Drawer.Positioner>
              {/*
                Named explicitly: v2's DrawerHeader labelled the drawer, but
                v3's Drawer.Header is a plain div; only Drawer.Title would.
              */}
              <Drawer.Content aria-label={COPY.heading}>
                <Drawer.Header
                  borderBottomWidth='1px'
                  borderBottomColor='gray.100'
                  py={3}
                  px={4}
                >
                  <Flex align='center' justify='space-between'>
                    <Button
                      variant='plain'
                      size='sm'
                      colorPalette={
                        Object.values(selected).length > 0
                          ? 'secondary'
                          : 'gray'
                      }
                      fontWeight='medium'
                      onClick={onClearAll}
                    >
                      {COPY.resetLabel}
                    </Button>
                    <Text fontSize='md' fontWeight='semibold'>
                      {COPY.heading}
                    </Text>
                    <Box w='3.5rem' />
                  </Flex>
                </Drawer.Header>
                {/*
                  A bare v3 CloseTrigger renders an empty, unnamed button: it
                  supplies behaviour only. CloseButton provides the visible X
                  and its accessible name, matching v2's DrawerCloseButton.
                */}
                <Drawer.CloseTrigger asChild top={3}>
                  <CloseButton size='sm' />
                </Drawer.CloseTrigger>
                <Drawer.Body px={2} py={2} bg='blackAlpha.50'>
                  <FiltersAccordion
                    termsByColumnId={termsByColumnId}
                    selected={selected}
                    onChange={onChange}
                    loading={loading}
                  />
                </Drawer.Body>
                <Drawer.Footer borderTopWidth='1px' py={3}>
                  <Button
                    onClick={onClose}
                    colorPalette='secondary'
                    size='md'
                    w='full'
                  >
                    {COPY.doneLabel}
                  </Button>
                </Drawer.Footer>
              </Drawer.Content>
            </Drawer.Positioner>
          </Portal>
        </Drawer.Root>
      </>
    );
  }

  return (
    <Box
      bg='white'
      borderWidth='1px'
      borderColor='gray.100'
      borderTop='none'
      overflow='hidden'
    >
      <Heading
        as='h2'
        size='sm'
        px={4}
        py={3}
        borderBottom='1px solid'
        borderBottomColor='gray.100'
        fontWeight='semibold'
      >
        {COPY.heading}
      </Heading>
      <Box px={2} py={1} bg='blackAlpha.50'>
        <FiltersAccordion
          termsByColumnId={termsByColumnId}
          selected={selected}
          onChange={onChange}
          loading={loading}
        />
      </Box>
    </Box>
  );
};
