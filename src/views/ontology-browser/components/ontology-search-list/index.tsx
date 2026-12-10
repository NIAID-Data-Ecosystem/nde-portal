import {
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  IconButton,
  RadioGroup,
  Tag,
  Text,
  useDisclosure,
} from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';
import { FaAnglesRight, FaMagnifyingGlass, FaX } from 'react-icons/fa6';
import { formatText } from 'src/components/rich-text';
import { ScrollContainer } from 'src/components/scroll-container';
import { SearchListItem } from 'src/pages/ontology-browser';

import { ListToggle } from './toggle';

const WIDTH = 400;

const COPY = ONTOLOGY_BROWSER_COPY.searchList;

// Copy for each way of combining the terms, keyed by the query operator.
const MATCH_OPTIONS = {
  OR: COPY.matchOptions.or,
  AND: COPY.matchOptions.and,
};
type MatchOperator = keyof typeof MATCH_OPTIONS;

export const OntologySearchList = ({
  searchList,
  setSearchList,
}: {
  searchList: SearchListItem[];
  setSearchList: React.Dispatch<React.SetStateAction<SearchListItem[]>>;
}) => {
  const router = useRouter();
  const { open, onOpen, onClose } = useDisclosure({ defaultOpen: true });
  const [union, setUnion] = React.useState<MatchOperator>('OR');

  if (!searchList.length) {
    return <></>;
  }

  const queryString = router?.query?.q || '';
  const search_ids = searchList
    .map(item => item.taxonId)
    .join(` ${union} _meta.lineage.taxon:`);
  return (
    <>
      <Flex
        className='onto-search-list-sidebar'
        ml={4}
        justifyContent='flex-end'
        borderRadius='semi'
        overflow='hidden'
      >
        {/* Toggle for opening the list*/}
        <ListToggle
          isOpen={open}
          toggleOpen={open ? onClose : onOpen}
          label={COPY.expand.label}
        />
        {/* List of terms to search. Below `lg` it overlays the top of the
            viewport, so it is capped and scrolls rather than growing with
            every term until "Search resources" is pushed off-screen. */}
        <Box
          className='onto-search-list-content'
          minWidth={300}
          bg='white'
          w={open ? { base: '100%', lg: `${WIDTH}px` } : '0px'}
          h={open ? { base: 'auto', lg: 'auto' } : '0px'}
          transform={open ? 'translateX(0)' : 'translateX(100%)'}
          maxW={{ base: 'auto', lg: `${WIDTH}px` }}
          transitionDuration='fast'
          transitionProperty='width, transform'
          transitionTimingFunction='ease'
          position={{ base: 'fixed', lg: 'unset' }}
          top={0}
          left={0}
          right={0}
          zIndex='modal'
          maxH={{ base: '60vh', lg: 'none' }}
          overflowY={{ base: 'auto', lg: 'visible' }}
          boxShadow={{ base: 'lg', lg: 'none' }}
        >
          <Flex
            h='100%'
            flexDirection='column'
            overflow={open ? 'visible' : 'hidden'}
          >
            <Button
              aria-label={COPY.collapse.ariaLabel}
              onClick={onClose}
              colorPalette='gray'
              variant='ghost'
              borderRadius='none'
              alignItems='center'
              justifyContent='space-between'
              // Keeps the collapse control in reach while the capped list
              // scrolls beneath it.
              position={{ base: 'sticky', lg: 'static' }}
              top={0}
              zIndex={1}
              bg={{ base: 'white', lg: undefined }}
            >
              <Icon as={FaMagnifyingGlass} />

              <Text fontSize='sm' fontWeight='medium'>
                {COPY.collapse.label}
              </Text>
              <Icon as={FaAnglesRight} ml={4} fill='gray.600' />
            </Button>

            <ScrollContainer
              as='aside'
              overflowX='hidden'
              overflowY='auto'
              h='100%'
              borderTop='1px solid'
              borderColor='gray.200'
              pb={4}
              pr={0}
            >
              {/* Search Options */}
              <Flex justifyContent='space-between' w='100%' px={4} py={2}>
                <Flex fontSize='sm'>
                  {/* v2 defaulted radios to `colorScheme='blue'`; v3 has no
                      default palette, so a checked radio would be transparent. */}
                  <RadioGroup.Root
                    onValueChange={e =>
                      e.value && setUnion(e.value as MatchOperator)
                    }
                    value={union}
                    size='sm'
                    colorPalette='blue'
                    disabled={searchList.length <= 1}
                  >
                    <HStack fontSize='sm'>
                      <RadioGroup.Item value='OR'>
                        <RadioGroup.ItemHiddenInput />
                        <RadioGroup.ItemIndicator />
                        <RadioGroup.ItemText _disabled={{ opacity: 0.4 }}>
                          {MATCH_OPTIONS.OR.label}
                        </RadioGroup.ItemText>
                      </RadioGroup.Item>
                      <RadioGroup.Item value='AND'>
                        <RadioGroup.ItemHiddenInput />
                        <RadioGroup.ItemIndicator />
                        <RadioGroup.ItemText _disabled={{ opacity: 0.4 }}>
                          {MATCH_OPTIONS.AND.label}
                        </RadioGroup.ItemText>
                      </RadioGroup.Item>
                    </HStack>
                  </RadioGroup.Root>
                </Flex>
                {/* Clear search */}
                <Button
                  size='sm'
                  onClick={() => setSearchList([])}
                  variant='unstyled'
                  underline
                >
                  {GLOBAL_COPY.actions.clearAll}
                </Button>
              </Flex>

              {/* Search list */}
              <Box as='ul' flex={1} w='100%' flexDirection='column' bg='white'>
                {open &&
                  searchList.map(({ taxonId, ontologyName, label }, index) => (
                    <Flex
                      as='li'
                      key={`${ontologyName}-${taxonId}`}
                      px={2}
                      pl={8}
                      py={4}
                      bg={index % 2 ? 'niaid.50' : 'transparent'}
                      alignItems='center'
                      position='relative'
                    >
                      {index !== 0 && (
                        <Tag.Root
                          position='absolute'
                          top={0}
                          left={2}
                          transform={'translateY(-50%)'}
                          size='xs'
                          fontWeight='medium'
                          colorPalette='niaid'
                          variant='surface'
                        >
                          <Tag.Label>{MATCH_OPTIONS[union].tagLabel}</Tag.Label>
                        </Tag.Root>
                      )}
                      <Flex
                        flex={1}
                        fontWeight='normal'
                        lineHeight='shorter'
                        textAlign='left'
                        wordBreak='break-word'
                        justifyContent='space-between'
                        flexDirection='column'
                      >
                        <Text color='gray.600' fontSize='xs'>
                          {ontologyName} | {taxonId}
                        </Text>
                        <Text
                          color='text.body'
                          fontWeight='medium'
                          lineHeight='inherit'
                          fontSize='sm'
                        >
                          {label}
                        </Text>
                      </Flex>
                      <Flex alignItems='center'>
                        <IconButton
                          ml={4}
                          aria-label={formatText(
                            ONTOLOGY_BROWSER_COPY.common
                              .removeFromSearchListAriaLabel,
                            { label },
                          )}
                          variant='ghost'
                          colorPalette='gray'
                          size='sm'
                          p={1}
                          boxSize={6}
                          minWidth={6}
                          onClick={() => {
                            // By taxon id, as the browser adds them: two taxa
                            // can share a label.
                            setSearchList(prev =>
                              prev.filter(item => item.taxonId !== taxonId),
                            );
                          }}
                        >
                          <Icon as={FaX} boxSize={2.5} />
                        </IconButton>
                      </Flex>
                    </Flex>
                  ))}
              </Box>

              {/* Query summary */}
              {/* <Text mt={4} px={6} lineHeight='moderate' fontSize='sm'>
                Search for resources associated with: <br />
                {searchList.map((item, idx) => {
                  return (
                    <React.Fragment key={item.taxonId}>
                      <Text as='span' fontWeight='semibold'>
                        {item.label}
                      </Text>
                      <br />
                      <Text as='span'>
                        {idx < searchList.length - 1 ? ` ${union} ` : ''}
                      </Text>
                      <br />
                    </React.Fragment>
                  );
                })}
              </Text> */}

              {/* Search button */}
              <Flex justifyContent='flex-end' px={4}>
                <Button mt={2} size='sm' asChild>
                  <NextLink
                    href={{
                      pathname: `/search`,
                      query: {
                        q: `${
                          queryString ? `(${queryString}) AND ` : ''
                        }_meta.lineage.taxon:${search_ids}`,
                      },
                    }}
                  >
                    <FaMagnifyingGlass />
                    {COPY.submitLabel}
                  </NextLink>
                </Button>
              </Flex>
            </ScrollContainer>
          </Flex>
        </Box>
      </Flex>
    </>
  );
};
