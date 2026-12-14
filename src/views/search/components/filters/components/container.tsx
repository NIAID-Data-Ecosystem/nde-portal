import type { ColorPalette, ConditionalValue } from '@chakra-ui/react';
import {
  Box,
  Button,
  CloseButton,
  Drawer,
  Flex,
  Portal,
  Stack,
  Text,
  useBreakpointValue,
  useDisclosure,
} from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import React, { useEffect, useState } from 'react';
import { FaFilter } from 'react-icons/fa6';
import { Alert } from 'src/components/alert';
import { ScrollContainer } from 'src/components/scroll-container';

import FILTERS_COPY from '../filters-copy.json';
import { FilterConfig } from '../types';
import { CustomizeFiltersPopover } from './customize-filters-popover';

export interface FiltersContainerProps {
  colorPalette?: ConditionalValue<ColorPalette>;
  title?: string;
  disabled?: boolean;
  removeAllFilters: () => void;
  error: Error | null;
  filtersList: FilterConfig[];
  onVisibleFiltersChange?: (visibleFilterIds: string[]) => void;
  /** Extra controls shown at the start of the Clear All row. */
  controls?: React.ReactNode;
  children: React.ReactNode;
}

const DrawerContentMemo: React.FC<{
  content: React.ReactNode;
  onClose: () => void;
  innerHeight: number;
  title: string;
  colorPalette: ConditionalValue<ColorPalette>;
}> = React.memo(({ content, onClose, innerHeight, title, colorPalette }) => (
  <Drawer.Positioner>
    {/*
      Named explicitly: v2's DrawerHeader labelled the drawer, but v3's
      Drawer.Header is a plain div; only Drawer.Title would.
    */}
    <Drawer.Content height={`${innerHeight}px`} aria-label={title}>
      <Drawer.Header borderBottomWidth='1px' py={3} px={4}>
        <Text>{title}</Text>
      </Drawer.Header>

      <Drawer.Body p={[0, 4]}>
        <ScrollContainer>{content}</ScrollContainer>
      </Drawer.Body>

      <Drawer.Footer borderTopWidth='1px' py={3}>
        <Button
          onClick={onClose}
          colorPalette={colorPalette}
          size='md'
          w='full'
        >
          {FILTERS_COPY.sidebar.done}
        </Button>
      </Drawer.Footer>
      <Drawer.CloseTrigger asChild>
        <CloseButton size='2xs' colorPalette={colorPalette} />
      </Drawer.CloseTrigger>
    </Drawer.Content>
  </Drawer.Positioner>
));

export const FiltersContainer: React.FC<FiltersContainerProps> = ({
  title,
  error,
  colorPalette = 'secondary',
  children,
  filtersList,
  disabled = false,
  removeAllFilters,
  onVisibleFiltersChange,
  controls,
}) => {
  const { open, onClose, onToggle } = useDisclosure();
  const screenSize = useBreakpointValue(
    {
      base: 'mobile',
      sm: 'tablet',
      md: 'tablet',
      lg: 'desktop',
    },
    { fallback: 'lg' },
  );

  const [innerHeight, setInnerHeight] = useState<number>(
    typeof window !== 'undefined' ? window.innerHeight : 100,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => setInnerHeight(window.innerHeight);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const content = (
    <>
      {/* Popover for customizing visible filters */}
      <Stack gap={2} p={2}>
        <Flex>
          <CustomizeFiltersPopover
            filtersList={filtersList}
            onVisibleFiltersChange={onVisibleFiltersChange}
          />
        </Flex>
        <Flex
          justifyContent={controls ? 'space-between' : 'flex-end'}
          alignItems='center'
          gap={2}
        >
          {controls}
          <Button
            colorPalette={colorPalette}
            variant='unstyled'
            underline
            size='xs'
            onClick={removeAllFilters}
            disabled={disabled}
            _disabled={{ opacity: 1, color: 'gray.500' }}
          >
            {GLOBAL_COPY.actions.clearAll}
          </Button>
        </Flex>
      </Stack>
      {error ? (
        <Alert
          title={FILTERS_COPY.sidebar.error.title}
          status='error'
          role='alert'
          collapsible={false}
        >
          <Flex justifyContent='center' mt={2}>
            <Button
              colorPalette='red'
              size='xs'
              onClick={e => {
                e.preventDefault();
                window.location.reload();
              }}
            >
              {FILTERS_COPY.sidebar.error.reload}
            </Button>
          </Flex>
        </Alert>
      ) : (
        <Box bg='white'>{children}</Box>
      )}
    </>
  );

  return screenSize && screenSize !== 'desktop' ? (
    <>
      <Drawer.Root
        placement='start'
        size={screenSize === 'mobile' ? 'full' : 'md'}
        open={open}
        onOpenChange={onToggle}
      >
        <Drawer.Trigger asChild>
          <Button
            variant='solid'
            size='lg'
            colorPalette={colorPalette}
            aria-label={title || FILTERS_COPY.sidebar.defaultTitle}
            position='fixed'
            zIndex='docked'
            left={4}
            bottom={50}
            p={0}
            width={11}
            height={11}
            borderRadius='semi'
            justifyContent='flex-start'
            color='white'
            /*
            The label is revealed by widening the button and clipping the
            overflow 
            */
            overflow='hidden'
            transitionProperty='width'
            transitionDuration='slow'
            transitionTimingFunction='ease-in-out'
            _hover={{ width: '10rem' }}
          >
            <Flex
              width={10}
              minWidth={10}
              height={10}
              alignItems='center'
              justifyContent='center'
            >
              <FaFilter />
            </Flex>
            <Text
              fontSize='sm'
              fontWeight='normal'
              whiteSpace='nowrap'
              color='inherit'
            >
              {title || FILTERS_COPY.sidebar.defaultTitle}
            </Text>
          </Button>
        </Drawer.Trigger>
        <Portal>
          <Drawer.Backdrop />
          <DrawerContentMemo
            content={content}
            onClose={onClose}
            innerHeight={innerHeight}
            title={title || FILTERS_COPY.sidebar.defaultTitle}
            colorPalette={colorPalette}
          />
        </Portal>
      </Drawer.Root>
    </>
  ) : (
    <Box width='100%'>{content}</Box>
  );
};
