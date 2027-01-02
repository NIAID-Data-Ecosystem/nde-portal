import {
  Flex,
  FlexProps,
  HStack,
  Stack,
  StackProps,
  Tag,
  Text,
  VStack,
} from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import React from 'react';
import { Link } from 'src/components/link';
import { formatText } from 'src/components/rich-text';
import {
  HasPart,
  IsBasisFor,
  IsPartOf,
  IsRelatedTo,
} from 'src/utils/api/types';
import { formatAPIResourceTypeForDisplay } from 'src/utils/formatting/formatResourceType';
import { getSchemaLabel } from 'src/utils/schema-definitions';

const COPY = RESOURCES_COPY.relatedResources.block;

/*
Field labels from the schema, read where the schema has the field: author,
dates, journal and PubMed ID under `isBasisFor`, the rest under `isRelatedTo`.
Each label is the same under every related-resource property that has the
field. The heading above names the parent, so the field's own label is enough.
The encoding format and the citation's PubMed ID have no label here: they take
the same property's label from where it has one. The DOI stays copy.
*/
const schemaLabel = (property: string) =>
  getSchemaLabel(property, { type: 'Dataset', casing: 'title' }) as string;

const LABELS = {
  datePublished: schemaLabel('isBasisFor.datePublished'),
  journalName: schemaLabel('isBasisFor.journalName'),
  author: schemaLabel('isBasisFor.author'),
  pmid: formatText(RESOURCES_COPY.common.fieldLabel, {
    label: schemaLabel('isBasisFor.pmid'),
  }),
  relationship: schemaLabel('isRelatedTo.relationship'),
  citation: schemaLabel('isRelatedTo.citation'),
  citationPmid: formatText(RESOURCES_COPY.common.fieldLabel, {
    label: schemaLabel('citation.pmid'),
  }),
  encodingFormat: schemaLabel('distribution.encodingFormat'),
  includedInDataCatalog: schemaLabel('isRelatedTo.includedInDataCatalog'),
  hasPart: schemaLabel('isRelatedTo.hasPart'),
};

interface RelatedResourceBlockProps extends StackProps {
  data: IsBasisFor | IsRelatedTo | IsPartOf | HasPart;
}

// Related works can be of types the portal doesn't hold: those without a label
// show as sent.
const formatType = (type: string) =>
  formatAPIResourceTypeForDisplay(type, { fallback: 'type' });

/**
 * A block component for displaying related resources.
 * It includes various properties such as label, DOI, PMID, etc.
 */
export const RelatedResourceBlock = ({
  data,
  ...props
}: RelatedResourceBlockProps) => {
  // Type of the resource: @type, additionalType
  const type = data?.['@type'] ? formatType(data['@type']) : undefined;
  const additionalType =
    'additionalType' in data && data?.additionalType?.name
      ? formatType(data.additionalType.name)
      : undefined;

  // Label: name or identifier or url
  // If name is not available, we use identifier or url
  // If identifier is not available, we use url
  const label = data?.name || data?.identifier || data?.url || '';
  // URL: _id or url
  // If _id is available, we prioritize the use of it to link to a record within the portal
  // If _id is not available, we use url which is an external link
  const linkProps =
    '_id' in data && data._id
      ? { href: `/resources?id=${data._id}`, isExternal: false }
      : data?.url
      ? { href: data.url, isExternal: true }
      : undefined;

  const authors =
    'author' in data && data.author
      ? Array.isArray(data.author)
        ? data.author.map((author: any) => author.name).join(', ')
        : data.author.name
      : undefined;

  // Identifiers: doi, pmid
  const doi = 'doi' in data && data?.doi;
  const pmid = 'pmid' in data && data?.pmid;

  return (
    <Stack
      alignItems='flex-start'
      fontSize='sm'
      px={2}
      py={2}
      gap={1.5}
      w='100%'
      {...props}
    >
      {/* Label and URL if available */}
      {(label || type || additionalType) && (
        <RelatedResourceBlockItem label='' w='100%'>
          {(additionalType || label || type) && (
            // Tags sit beside the label, and wrap below it once the label
            // would shrink past its flex-basis.
            <Flex
              alignItems='flex-start'
              flexWrap='wrap'
              columnGap={2}
              rowGap={1}
            >
              <Text flex='1 1 12rem' lineHeight='moderate' fontWeight='medium'>
                {/* Label: name or identifier or url*/}
                {label && (
                  <>
                    {linkProps ? (
                      <Link {...linkProps}>{label}</Link>
                    ) : (
                      <Text as='span'>{label}</Text>
                    )}

                    {/* Alternate Name */}
                    {'alternateName' in data && data?.alternateName && (
                      <Text as='span' fontStyle='italic' ml={1.5}>
                        ({data?.alternateName})
                      </Text>
                    )}
                  </>
                )}
              </Text>

              {(type || additionalType) && (
                <HStack gap={1} flexWrap='wrap'>
                  {/* Type */}
                  {type && (
                    <Tag.Root
                      size='sm'
                      colorPalette='primary'
                      borderRadius='full'
                      variant='subtle'
                      whiteSpace='nowrap'
                    >
                      <Tag.Label>{type}</Tag.Label>
                    </Tag.Root>
                  )}

                  {/* Additional Type */}
                  {additionalType && (
                    <Tag.Root
                      size='sm'
                      colorPalette='primary'
                      borderRadius='full'
                      variant='subtle'
                      whiteSpace='nowrap'
                    >
                      <Tag.Label>{additionalType}</Tag.Label>
                    </Tag.Root>
                  )}
                </HStack>
              )}
            </Flex>
          )}
        </RelatedResourceBlockItem>
      )}
      {/* Show identifiers if available, otherwise we show more datailed information like datePublished, authors and journal */}
      {doi || pmid ? (
        <RelatedResourceBlockItem label={COPY.identifiers}>
          <VStack flexDirection='column' alignItems='flex-start' gap={0.5}>
            {/* DOI */}
            {doi && (
              <Text as='span'>
                {COPY.doiLabel}{' '}
                <Link
                  href={
                    doi.startsWith('http') || doi.includes('doi.org')
                      ? doi
                      : `https://doi.org/${doi}`
                  }
                  isExternal
                >
                  {doi}
                </Link>
              </Text>
            )}
            {/* PMID */}
            {pmid && (
              <Text as='span'>
                {LABELS.pmid}{' '}
                <Link
                  href={
                    pmid.startsWith('http') || pmid.includes('nih.gov')
                      ? pmid
                      : `https://pubmed.ncbi.nlm.nih.gov/${pmid}`
                  }
                  isExternal
                >
                  {pmid}
                </Link>
              </Text>
            )}
          </VStack>
        </RelatedResourceBlockItem>
      ) : (
        <>
          {/* Date Published */}
          {'datePublished' in data && data?.datePublished && (
            <RelatedResourceBlockItem label={LABELS.datePublished}>
              <Text>{data?.datePublished}</Text>
            </RelatedResourceBlockItem>
          )}

          {/* Journal Name */}
          {'journalName' in data && data?.journalName && (
            <RelatedResourceBlockItem label={LABELS.journalName}>
              <Text>{data?.journalName}</Text>
            </RelatedResourceBlockItem>
          )}

          {/* Authors */}
          {authors && (
            <RelatedResourceBlockItem label={LABELS.author}>
              <Text>{authors}</Text>
            </RelatedResourceBlockItem>
          )}
        </>
      )}
      {/* Relationship */}
      {'relationship' in data && data?.relationship && (
        <RelatedResourceBlockItem label={LABELS.relationship}>
          <Text>{data?.relationship}</Text>
        </RelatedResourceBlockItem>
      )}
      {/* Citation */}
      {'citation' in data && data?.citation && (
        <RelatedResourceBlockItem label={LABELS.citation}>
          {data?.citation?.pmid && (
            <Text ml={1}>
              {LABELS.citationPmid} {data.citation.pmid}
            </Text>
          )}
          {data?.citation?.url && (
            <Link href={data.citation.url} isExternal ml={1}>
              {data.citation.url}
            </Link>
          )}
        </RelatedResourceBlockItem>
      )}
      {/* Source */}
      {'includedInDataCatalog' in data &&
        data?.includedInDataCatalog &&
        (data.includedInDataCatalog?.name ||
          data.includedInDataCatalog?.url) && (
          <RelatedResourceBlockItem label={LABELS.includedInDataCatalog}>
            {data.includedInDataCatalog?.url ? (
              <Link href={data.includedInDataCatalog.url} isExternal>
                {data.includedInDataCatalog.name ||
                  data.includedInDataCatalog.url}
              </Link>
            ) : (
              <Text>{data.includedInDataCatalog.name || ''}</Text>
            )}
          </RelatedResourceBlockItem>
        )}
      {/* hasPart */}
      {'hasPart' in data && data?.hasPart && data.hasPart?.identifier && (
        <RelatedResourceBlockItem label={LABELS.hasPart}>
          <Text>{data.hasPart.identifier}</Text>
        </RelatedResourceBlockItem>
      )}
      {/* encodingFormat */}
      {'encodingFormat' in data && data?.encodingFormat && (
        <RelatedResourceBlockItem label={LABELS.encodingFormat}>
          {Array.isArray(data.encodingFormat) ? (
            data.encodingFormat.map((format: string, index: number) => (
              <Text key={index} as='span'>
                {format}
                {index < data.encodingFormat!.length - 1 && ', '}
              </Text>
            ))
          ) : (
            <Text>{data.encodingFormat}</Text>
          )}
        </RelatedResourceBlockItem>
      )}
    </Stack>
  );
};

interface RelatedResourceBlockItemProps extends FlexProps {
  label: string;
}
/**
 * A block item component for displaying related resources.
 * It includes a label and children.
 */
const RelatedResourceBlockItem = ({
  label,
  children,
  ...props
}: RelatedResourceBlockItemProps) => {
  return (
    <Flex
      fontSize='sm'
      flexDirection='column'
      lineHeight='shorter'
      wordBreak='break-word'
      gap={0.5}
      px={2}
      {...props}
    >
      {label && (
        <Text fontWeight='semibold' mb={0.5}>
          {label}
        </Text>
      )}
      {children}
    </Flex>
  );
};
