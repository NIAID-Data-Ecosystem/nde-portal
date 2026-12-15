import {
  Box,
  Button,
  Flex,
  Grid,
  HStack,
  List,
  Separator,
  Skeleton,
  Tag,
  Text,
} from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import NextLink from 'next/link';
import React from 'react';
import { FaArrowRight, FaMagnifyingGlass } from 'react-icons/fa6';
import { InfoLabel } from 'src/components/info-label';
import { Link } from 'src/components/link';
import { formatText } from 'src/components/rich-text';
import { SourceLogo } from 'src/components/source-logo';
import { getSourceLogoLinkOut } from 'src/components/source-logo/helpers';
import Tooltip from 'src/components/tooltip';
import { formatDate } from 'src/utils/api/helpers';
import { FormattedResource } from 'src/utils/api/types';
import { SHOW_PROGRAM_RESOURCE_UI } from 'src/utils/feature-flags';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';
import { queryFilterObject2String } from 'src/views/search/components/filters';

const COPY = RESOURCES_COPY.provenance;

interface Provenance {
  loading: boolean;
  includedInDataCatalog?: FormattedResource['includedInDataCatalog'];
  sdPublisher?: FormattedResource['sdPublisher'];
  sourceOrganization?: FormattedResource['sourceOrganization'];
  type?: FormattedResource['@type'];
}

// Builds the anchor slug used to link a sourceOrganization's name to its
// matching section on the Program Collections page (e.g. "NIAID ACTG Network"
// -> "niaid-actg-network").
const generateProgramCollectionSlug = (name: string) =>
  name.trim().toLowerCase().replace(/\s+/g, '-');

interface ProvenanceSectionProps {
  children: React.ReactNode;
  label: string;
  tooltip?: string;
}

// Heading + card grid shared by "Source information" and "Collection
// information", so cards in both sections line up on the same columns.
const ProvenanceSection = ({
  children,
  label,
  tooltip,
}: ProvenanceSectionProps) => (
  <Box mt={4}>
    <InfoLabel
      as='h3'
      label={label}
      fontWeight='semibold'
      lineHeight='tall'
      tooltipProps={{ content: tooltip }}
    />
    <Grid
      templateColumns='repeat(auto-fill, minmax(min(100%, 400px), 1fr))'
      gap={4}
      py={2}
    >
      {children}
    </Grid>
  </Box>
);

interface ProvenanceCardProps {
  children: React.ReactNode;
  label: string;
  // The element for an unlinked label: the cards under "Source information"
  // title their own subsection.
  labelAs?: 'h4';
  // Renders the label as a link (e.g. the sourceOrganization name). A linked
  // label has no tooltip, since the label text itself is the hover target.
  href?: string;
  tooltip?: string;
  // Actions pinned to the bottom of the card.
  footer?: React.ReactNode;
}

const ProvenanceCard = ({
  children,
  footer,
  href,
  label,
  labelAs,
  tooltip,
}: ProvenanceCardProps) => (
  <Flex
    border='1px solid'
    borderColor='gray.200'
    borderRadius='semi'
    flexDirection='column'
    p={4}
  >
    {href ? (
      <Text fontSize='sm' color='text.body'>
        <Link as={NextLink} href={href}>
          {label}
        </Link>
      </Text>
    ) : (
      <>
        <InfoLabel
          as={labelAs}
          label={label}
          tooltipProps={{ content: tooltip }}
        />
        <Separator />
      </>
    )}
    <Box flex={1}>{children}</Box>
    {footer && (
      <Flex justifyContent='space-between' flexWrap='wrap' gap={2} mt={4}>
        {footer}
      </Flex>
    )}
  </Flex>
);

const Field = ({
  label,
  children,
}: {
  label: string;
  children?: React.ReactNode;
}) => (
  <>
    <Text
      as='dt'
      fontSize='sm'
      color='text.body'
      fontWeight='medium'
      lineHeight='tall'
      mt={2}
    >
      {label}
    </Text>

    <Text
      as='dd'
      fontSize='sm'
      lineHeight='moderate'
      whiteSpace='pre-wrap'
      wordBreak='break-word'
      fontWeight='normal'
    >
      {children ? (
        children
      ) : (
        <Text as='span' fontStyle='italic' color='gray.600'>
          {COPY.noData}
        </Text>
      )}
    </Text>
  </>
);

const Provenance: React.FC<Provenance> = ({
  includedInDataCatalog,
  loading,
  sourceOrganization,
  sdPublisher,
  type,
}) => {
  const sources =
    !loading && includedInDataCatalog
      ? Array.isArray(includedInDataCatalog)
        ? includedInDataCatalog
        : [includedInDataCatalog]
      : [];

  const publishers = sdPublisher
    ? Array.isArray(sdPublisher)
      ? sdPublisher
      : [sdPublisher]
    : [];

  const { viewCollection, viewProgramSite } = COPY.collectionInformation;

  // Headings and field labels from the schema.
  const label = (property: string) =>
    getSchemaLabel(property, { type, casing: 'title' }) as string;

  return (
    <Skeleton loading={!!loading}>
      {/* Without sources or publishers there is nothing to show under the
          label (the skeleton keeps it while loading). */}
      {(loading || sources.length > 0 || publishers.length > 0) && (
        <ProvenanceSection label={COPY.sourceInformation}>
          {sources.map(source => (
            <ProvenanceCard
              key={source.name}
              label={label('includedInDataCatalog')}
              labelAs='h4'
              tooltip={getSchemaDefinition('includedInDataCatalog', { type })}
            >
              <Flex minW='100px' mt={2} bg='#fff'>
                <SourceLogo.Component
                  imageProps={{
                    width: 'auto',
                    height: 'unset',
                    maxWidth: '100%',
                    maxHeight: '80px',
                    mb: 1,
                  }}
                  source={source}
                  url={getSourceLogoLinkOut(source)}
                />
              </Flex>
              <dl>
                <Field label={label('includedInDataCatalog.name')}>
                  {source.name}
                </Field>
                <Field label={label('includedInDataCatalog.versionDate')}>
                  {source.versionDate
                    ? formatDate(source.versionDate)
                    : undefined}
                </Field>
              </dl>
            </ProvenanceCard>
          ))}

          {publishers.length > 0 && (
            <ProvenanceCard
              label={label('sdPublisher')}
              labelAs='h4'
              tooltip={getSchemaDefinition('sdPublisher', { type })}
            >
              <dl>
                <Field label={label('sdPublisher.name')}>
                  {/* Only bullet (and indent for) multiple publishers, so a
                    single one sits flush like the other cards' values. */}
                  <List.Root
                    as='ul'
                    {...(publishers.length > 1
                      ? { variant: 'marker' }
                      : { variant: 'plain', ps: 0 })}
                  >
                    {publishers.map(publisher => (
                      <List.Item key={publisher.identifier || publisher.name}>
                        <HStack alignItems='center' flexWrap='wrap' gap={2}>
                          {publisher.url ? (
                            <Link href={publisher.url} isExternal>
                              {publisher.name}
                            </Link>
                          ) : (
                            publisher.name
                          )}
                          {publisher.identifier && (
                            <Tag.Root
                              variant='subtle'
                              size='xs'
                              colorPalette='primary'
                            >
                              <Tag.Label>
                                {RESOURCES_COPY.common.identifierTags.id}{' '}
                                {publisher.identifier}
                              </Tag.Label>
                            </Tag.Root>
                          )}
                        </HStack>
                      </List.Item>
                    ))}
                  </List.Root>
                </Field>
              </dl>
            </ProvenanceCard>
          )}
        </ProvenanceSection>
      )}

      {sourceOrganization && (
        <ProvenanceSection
          label={label('sourceOrganization')}
          tooltip={getSchemaDefinition('sourceOrganization', { type })}
        >
          {sourceOrganization.map(organization => {
            // Anchor slug linking this organization's name to its
            // matching section on the Program Collections page.
            const programCollectionSlug = generateProgramCollectionSlug(
              organization.name,
            );

            const filters = {
              'sourceOrganization.name.raw': [organization.name],
            };

            return (
              <ProvenanceCard
                key={organization.name}
                label={organization.name}
                href={
                  SHOW_PROGRAM_RESOURCE_UI
                    ? `/program-collections#${programCollectionSlug}`
                    : undefined
                }
                footer={
                  <>
                    <Tooltip content={viewCollection.tooltip}>
                      <Button
                        variant='solid'
                        size='sm'
                        w={{ base: '100%', sm: 'auto' }}
                        asChild
                      >
                        <NextLink
                          href={{
                            pathname: '/search',
                            query: {
                              q: '',
                              filters: queryFilterObject2String(filters),
                            },
                          }}
                          aria-label={
                            organization.name
                              ? formatText(viewCollection.ariaLabel, {
                                  name: organization.name,
                                })
                              : undefined
                          }
                        >
                          <FaMagnifyingGlass />
                          <Text truncate color='inherit'>
                            {viewCollection.label}
                          </Text>
                        </NextLink>
                      </Button>
                    </Tooltip>
                    {organization.url && (
                      <Button variant='outline' size='sm' asChild>
                        <NextLink
                          href={organization.url}
                          target='_blank'
                          aria-label={
                            organization.name
                              ? formatText(viewProgramSite.ariaLabel, {
                                  name: organization.name,
                                })
                              : undefined
                          }
                        >
                          {viewProgramSite.label}
                          <FaArrowRight />
                        </NextLink>
                      </Button>
                    )}
                  </>
                }
              >
                <dl>
                  <Field label={label('sourceOrganization.parentOrganization')}>
                    {organization.parentOrganization}
                  </Field>
                  {organization.description && (
                    <Field label={COPY.fields.about}>
                      <Text lineClamp={10}>{organization.description}</Text>
                    </Field>
                  )}
                </dl>
              </ProvenanceCard>
            );
          })}
        </ProvenanceSection>
      )}
    </Skeleton>
  );
};

export default Provenance;
