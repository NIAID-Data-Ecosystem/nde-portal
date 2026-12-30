import {
  Box,
  Button,
  Card,
  Flex,
  Highlight,
  HStack,
  Icon,
  Separator,
  Skeleton,
  Stack,
  Text,
  Wrap,
} from '@chakra-ui/react';
import { useInView } from '@react-spring/web';
import SEARCH_COPY from 'configs/content/search.json';
import NextLink from 'next/link';
import React, { useMemo } from 'react';
import { FaAngleRight, FaCircleArrowRight, FaRegClock } from 'react-icons/fa6';
import { AccessibleForFree, ConditionsOfAccess } from 'src/components/badges';
import { BookmarkButton } from 'src/components/bookmark-buttons/button';
import { CollapsibleText } from 'src/components/collapsible-text';
import { DisplayHTMLContent } from 'src/components/html-content';
import { InfoLabel } from 'src/components/info-label';
import { CompletenessBadgeCircle } from 'src/components/metadata-completeness-badge/Circular';
import { formatText } from 'src/components/rich-text';
import {
  SearchableItem,
  SearchableItems,
} from 'src/components/searchable-items';
import { SourceLogo } from 'src/components/source-logo';
import {
  formatSourcesWithLogos,
  getAccessResourceURL,
} from 'src/components/source-logo/helpers';
import { ToggleContainer } from 'src/components/toggle-container';
import Tooltip from 'src/components/tooltip';
import TypeBanner from 'src/components/type-banner';
import { useBookmarkDataset } from 'src/hooks/useBookmarkDataset';
import { FormattedResource } from 'src/utils/api/types';
import { ENABLE_AUTH } from 'src/utils/feature-flags';
import { formatAPIResourceTypeForDisplay } from 'src/utils/formatting/formatResourceType';
import {
  formatAuthorsList2String,
  getDisplayAuthors,
} from 'src/utils/helpers/authors';
import { isSourceFundedByNiaid } from 'src/utils/helpers/sources';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

import {
  filterWords,
  formatCollectionSize,
  getContentTypeItems,
} from './helpers';
import MetadataAccordion from './metadata-accordion';
import OperatingSystems from './operating-systems';
interface SearchResultCardProps {
  loading?: boolean;
  data?: FormattedResource | null;
  referrerPath?: string;
  querystring: string;
}

// Height of the description peek shown while the card's description is collapsed.
const COLLAPSED_DESCRIPTION_HEIGHT = 100;

/* One pill list in the card's searchable metadata strip. */
interface SearchableSection {
  /** Stable React key (the section's key in search.json → `resultCard.sections`). */
  id: string;
  /** Heading shown beside the pills. */
  label: string;
  /** Plural noun used in the show more/fewer button, e.g. "topics". */
  itemLabel: string;
  tooltip?: string;
  items: SearchableItem[];
}

const SearchResultCard: React.FC<SearchResultCardProps> = ({
  loading,
  data,
  referrerPath,
  querystring,
}) => {
  const {
    ['@type']: type,
    id,
    name,
    date,
    description,
    conditionsOfAccess,
    includedInDataCatalog,
    isAccessibleForFree,
    operatingSystem,
  } = data || {};

  const authors = data ? getDisplayAuthors(data) : null;

  const { isFavorited, toggleBookmark, isDisabled } = useBookmarkDataset({
    id,
    name: name || '',
  });

  // lazy load large portion of cards on scroll.
  const [cardRef, inView] = useInView({ once: true });

  const sources =
    loading || !includedInDataCatalog
      ? []
      : formatSourcesWithLogos(includedInDataCatalog) || [];

  // `about` and `exampleOfWork.about` values, merged into one unlabeled pill
  // list. Data Collections only.
  const contentTypeItems = useMemo(() => getContentTypeItems(data), [data]);

  // Sections without values are dropped so the strip has no empty rows or
  // stray separators.
  const searchableSections = useMemo<SearchableSection[]>(() => {
    if (!data) return [];

    // Labels and tooltips from the schema, for the record's type. Content Type
    // is `about`, read for ResourceCatalog as the Content Type filter does.
    const type = data['@type'];
    const label = (field: string, fieldType = type) =>
      getSchemaLabel(field, { type: fieldType, casing: 'title' }) as string;
    const describe = (field: string, fieldType = type) =>
      getSchemaDefinition(field, { type: fieldType });

    const sections: SearchableSection[] = [
      {
        id: 'topicCategory',
        label: label('topicCategory'),
        itemLabel: SEARCH_COPY.resultCard.sections.topicCategory.itemLabel,
        tooltip: describe('topicCategory'),
        items: (data.topicCategory ?? []).flatMap(({ name }) =>
          name ? [{ name, value: name, field: 'topicCategory.name' }] : [],
        ),
      },
      {
        id: 'contentType',
        label: label('about', 'ResourceCatalog'),
        itemLabel: SEARCH_COPY.resultCard.sections.contentType.itemLabel,
        tooltip: describe('about', 'ResourceCatalog'),
        items: contentTypeItems,
      },
      {
        id: 'applicationCategory',
        label: label('applicationCategory'),
        itemLabel:
          SEARCH_COPY.resultCard.sections.applicationCategory.itemLabel,
        tooltip: describe('applicationCategory'),
        items: (data.applicationCategory ?? []).map(value => ({
          name: value,
          value,
          field: 'applicationCategory',
        })),
      },
      {
        id: 'programmingLanguage',
        label: label('programmingLanguage'),
        itemLabel:
          SEARCH_COPY.resultCard.sections.programmingLanguage.itemLabel,
        tooltip: describe('programmingLanguage'),
        items: (data.programmingLanguage ?? []).map(value => ({
          name: value,
          value,
          field: 'programmingLanguage',
        })),
      },
    ];

    return sections.filter(section => section.items.length > 0);
  }, [data, contentTypeItems]);

  // Count and unitText for the DataCollection card's collection-size
  // rectangle.
  const collectionSize = useMemo(
    () => formatCollectionSize(data?.collectionSize),
    [data],
  );

  const highlightProps = useMemo(
    () =>
      querystring === '__all__'
        ? { query: '' }
        : {
            query: filterWords(querystring),
          },
    [querystring],
  );

  // Shared by the header title link and the footer's "View resource" button.
  // referrerPath is the current path of the page - used for breadcrumbs in resources page
  const resourcePageLinkProps = {
    href: { pathname: '/resources/', query: { id, referrerPath } },
    as: `/resources?id=${id}`,
    prefetch: false,
  };

  return (
    // {/* Banner with resource type + date of publication */}
    <Card.Root
      ref={cardRef}
      boxShadow='none'
      border='1px solid'
      borderColor='gray.100'
      size='md'
    >
      <TypeBanner
        label={formatAPIResourceTypeForDisplay(type)}
        type={type}
        p={0}
        pl={[2, 4, 6]}
        flexDirection={['column', 'row']}
        isNiaidFunded={isSourceFundedByNiaid(includedInDataCatalog)}
      />
      {/* Card header where name of resource is a link to resource page */}
      <Card.Header
        bg='transparent'
        position='relative'
        py={4}
        color='link'
        _hover={{
          '& p': { textDecoration: 'none' },
          '& svg': {
            transform: 'translate(0px)',
            opacity: 0.9,
            transition: '0.2s ease-in-out',
          },
        }}
        _visited={{
          color: 'link',
          '& svg': { color: 'link' },
        }}
        w='100%'
      >
        <Skeleton
          loading={loading}
          minHeight={loading ? '81px' : 'unset'}
          flex={1}
        >
          <NextLink
            {...resourcePageLinkProps}
            passHref
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
            }}
          >
            <DisplayHTMLContent
              lineClamp={3}
              content={name || SEARCH_COPY.resultCard.nameFallback}
              fontWeight='semibold'
              color='inherit'
              fontSize='lg'
              lineHeight='moderate'
              w='100%'
              textDecoration='underline'
              _hover={{
                textDecoration: 'none',
              }}
              reactMarkdownProps={{
                linkTarget: '_blank',
                disallowedElements: ['a'],
              }}
              highlightProps={highlightProps}
            />
            <Icon
              as={FaAngleRight}
              boxSize={4}
              ml={4}
              opacity={0.6}
              transform='translate(-5px)'
              transition='0.2s ease-in-out'
            />
          </NextLink>
        </Skeleton>
      </Card.Header>
      <>
        {(authors ||
          isAccessibleForFree != null ||
          conditionsOfAccess != null) && (
          <Flex
            flexDirection={['column-reverse', 'row']}
            flexWrap={['wrap-reverse', 'wrap']}
            w='100%'
            px='calc(var(--card-padding)/2)' // divided by 2 because of toggle inner padding
            pb={0.5}
          >
            {authors && (
              <ToggleContainer
                ariaLabel={SEARCH_COPY.resultCard.authorsToggleAriaLabel}
                noOfLines={1}
                px='calc(var(--card-padding)/2)'
                flex={1}
                py={1}
                fontSize='sm'
                colorPalette='gray'
                variant='ghost'
              >
                <Highlight query={highlightProps.query}>
                  {formatAuthorsList2String(authors, ',', 10) || ''}
                </Highlight>
              </ToggleContainer>
            )}

            {(isAccessibleForFree != null || conditionsOfAccess != null) && (
              <Flex
                justifyContent={['flex-end']}
                alignItems='center'
                w={['100%', 'unset']}
                px='calc(var(--card-padding)/2)'
              >
                <AccessibleForFree
                  type={data?.['@type']}
                  isAccessibleForFree={isAccessibleForFree}
                  mx={1}
                />
                <ConditionsOfAccess
                  type={data?.['@type']}
                  conditionsOfAccess={conditionsOfAccess}
                  mx={1}
                />
              </Flex>
            )}
          </Flex>
        )}
      </>

      <Skeleton
        loading={loading}
        p='0px!important'
        minHeight={
          loading
            ? { base: '580px', sm: '400px', md: '330px', lg: '300px' }
            : 'unset'
        }
      >
        {inView && (
          <>
            {(date || operatingSystem) && (
              <Flex
                px='calc(var(--card-padding))'
                py={1}
                bg='secondary.50'
                alignItems='center'
              >
                <HStack
                  whiteSpace='nowrap'
                  alignItems='center'
                  fontSize='sm'
                  fontWeight='semibold'
                  flex={1}
                >
                  {date && (
                    <Tooltip
                      content={getSchemaDefinition('date', {
                        type: data?.['@type'],
                      })}
                    >
                      {/* An element, not a Fragment: the tooltip trigger is
                      `asChild`, and a Fragment has no node to attach to. */}
                      <HStack gap={2}>
                        <FaRegClock />
                        <Text>{date}</Text>
                      </HStack>
                    </Tooltip>
                  )}
                </HStack>

                {operatingSystem && <OperatingSystems data={operatingSystem} />}
              </Flex>
            )}
            <Card.Body p={0} gap={1}>
              <Wrap
                justifyContent='center'
                px='calc(var(--card-padding))'
                py='calc(var(--card-padding)/2)'
              >
                {data && data['@type'] === 'DataCollection'
                  ? collectionSize && (
                      <Tooltip
                        content={getSchemaDefinition('collectionSize', {
                          type: 'DataCollection',
                        })}
                      >
                        <Flex
                          flexDirection='column'
                          alignItems='center'
                          justifyContent='center'
                          textAlign='center'
                          minWidth='176px'
                          px={3}
                          py={2}
                          border='1px solid'
                          borderColor='gray.200'
                          borderRadius='lg'
                          bg='blue.50'
                        >
                          <Text
                            fontSize='2xl'
                            fontWeight='bold'
                            color='blue.800'
                            lineHeight='shorter'
                          >
                            {collectionSize.count}
                          </Text>
                          <Text
                            fontSize='sm'
                            fontWeight='medium'
                            color='blue.800'
                            lineHeight='shorter'
                          >
                            {collectionSize.unitText}
                          </Text>
                          <Text
                            fontSize='sm'
                            color='blue.800'
                            fontWeight='medium'
                            lineHeight='shorter'
                          >
                            {SEARCH_COPY.resultCard.collectionSize.suffix}
                          </Text>
                        </Flex>
                      </Tooltip>
                    )
                  : data && (
                      <CompletenessBadgeCircle
                        type={data['@type']}
                        stats={data['_meta']}
                        animate={false}
                        size='md'
                        minWidth='176px'
                        p={0}
                      />
                    )}

                <CollapsibleText
                  flex={1}
                  px='calc(var(--card-padding)/2)'
                  collapsedHeight={COLLAPSED_DESCRIPTION_HEIGHT}
                  lineClamp={10}
                >
                  {description && (
                    <DisplayHTMLContent
                      content={description}
                      highlightProps={highlightProps}
                    />
                  )}
                </CollapsibleText>
              </Wrap>
              <MetadataAccordion data={data} />
              {searchableSections.length > 0 && (
                <Stack
                  gap={1}
                  separator={<Separator />}
                  py={1}
                  borderTop='1px solid'
                  borderColor='border'
                  css={{
                    '& > *': {
                      px: 'var(--card-padding)',
                    },
                  }}
                >
                  {searchableSections.map(
                    ({ id, label, itemLabel, tooltip, items }) => (
                      <SearchableItems
                        key={id}
                        itemLimit={3}
                        items={items}
                        itemLabel={itemLabel}
                        heading={
                          <InfoLabel tooltipProps={{ content: tooltip }}>
                            {label}
                          </InfoLabel>
                        }
                      />
                    ),
                  )}
                </Stack>
              )}
            </Card.Body>
            <Separator />
            <Card.Footer
              gap={4}
              flexWrap='wrap'
              pt='calc(var(--card-padding)/2)'
              justifyContent='space-between'
              alignItems='flex-end'
            >
              <SourceLogo.Wrapper flex={1}>
                {sources.map(source => (
                  <SourceLogo.Component
                    key={source.name}
                    source={source}
                    type={type}
                    url={getAccessResourceURL({ recordType: type, source })}
                  />
                ))}
              </SourceLogo.Wrapper>

              <HStack
                flex={{ base: 1, sm: 'unset' }}
                mt={{ base: 2, sm: 0 }}
                w={{ base: '100%', md: 'unset' }}
                flexWrap='wrap'
              >
                {ENABLE_AUTH && (
                  <BookmarkButton
                    size={{ base: 'md', sm: 'sm' }}
                    minWidth={{ base: '200px', sm: 'unset' }}
                    flex={1}
                    variant={{ base: 'outline', md: 'ghost' }}
                    isFavorited={isFavorited}
                    onClick={toggleBookmark}
                    disabled={isDisabled}
                  />
                )}
                {id && (
                  <Button
                    flex={1}
                    size={{ base: 'md', sm: 'sm' }}
                    // Starts with the visible label; without a name the
                    // visible label alone names the link.
                    aria-label={
                      name
                        ? formatText(
                            SEARCH_COPY.resultCard.viewResourceAriaLabel,
                            { name },
                          )
                        : undefined
                    }
                    asChild
                    minWidth={{ base: '200px', sm: '150px' }}
                  >
                    <NextLink {...resourcePageLinkProps} style={{ flex: 1 }}>
                      {SEARCH_COPY.resultCard.viewResource}
                      <FaCircleArrowRight />
                    </NextLink>
                  </Button>
                )}
              </HStack>
            </Card.Footer>
          </>
        )}
      </Skeleton>
    </Card.Root>
  );
};

export default SearchResultCard;
