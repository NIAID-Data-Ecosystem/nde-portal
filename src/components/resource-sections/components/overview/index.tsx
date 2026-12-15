import {
  Box,
  Flex,
  SimpleGrid,
  Skeleton,
  StackSeparator,
  Text,
  VStack,
} from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import React from 'react';
import {
  generateMetadataContentforCompToolCard,
  SORT_ORDER,
  SORT_ORDER_COMPTOOL,
} from 'src/components/metadata';
import {
  generateMetadataContent,
  MetadataBlock,
  MetadataContent,
  MetadataList,
  MetadataListItem,
  sortMetadataArray,
} from 'src/components/metadata';
import { formatText } from 'src/components/rich-text';
import { ScrollContainer } from 'src/components/scroll-container';
import { FormattedResource } from 'src/utils/api/types';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

const COPY = RESOURCES_COPY.overview.spatiotemporalCoverage;

export interface OverviewProps extends Partial<FormattedResource> {
  loading: boolean;
}

const DATASET_SORT_ORDER = [...SORT_ORDER, 'spatialCoverage'];

const Overview: React.FC<OverviewProps> = ({
  healthCondition,
  id,
  infectiousAgent,
  inLanguage,
  loading,
  locationNames,
  measurementTechnique,
  spatialCoverage,
  species,
  topicCategory,
  temporalCoverage,
  variableMeasured,
  availableOnDevice,
  featureList,
  input,
  license,
  output,
  softwareHelp,
  softwareRequirements,
  softwareVersion,
  ...data
}) => {
  const type = data?.['@type'] || 'Dataset';
  const content =
    type == 'ComputationalTool'
      ? generateMetadataContentforCompToolCard({
          id,
          availableOnDevice,
          featureList,
          input,
          license,
          output,
          softwareHelp,
          softwareRequirements,
          softwareVersion,
          topicCategory,
        })
      : generateMetadataContent({
          id,
          healthCondition,
          infectiousAgent,
          measurementTechnique,
          species,
          topicCategory,
          variableMeasured,
        });

  const sortedMetadataContent =
    type == 'ComputationalTool'
      ? sortMetadataArray(content, SORT_ORDER_COMPTOOL)
      : sortMetadataArray(
          [
            ...content,
            {
              id: `${id}-spatialCoverage`,
              label: COPY.label,
              property: 'spatialCoverage',
              disabled: !(
                spatialCoverage ||
                temporalCoverage ||
                inLanguage?.name ||
                inLanguage?.alternateName
              ),
            },
          ],
          DATASET_SORT_ORDER,
        );

  return (
    <Flex
      w='100%'
      flexWrap='wrap'
      flexDirection={['column', 'row']}
      alignItems='center'
    >
      <SimpleGrid
        minChildWidth={{ base: 'unset', sm: '280px', xl: '300px' }}
        rowGap={14}
        columnGap={10}
        p={4}
        border='1px solid'
        borderColor='gray.100'
        borderRadius='semi'
        w='100%'
      >
        {sortedMetadataContent.map(({ img, items, glyph, url, ...props }) => {
          if (props.property === 'spatialCoverage') {
            return (
              <SpatiotemporalCoverage
                key={`block-${props.id}`}
                id={props.id}
                disabled={props.disabled}
                loading={loading}
                inLanguage={inLanguage}
                spatialCoverage={spatialCoverage}
                temporalCoverage={temporalCoverage}
                type={data['@type']}
              />
            );
          }

          return (
            <Skeleton
              key={`block-${props.id}-${props.property}`}
              loading={loading}
            >
              <MetadataBlock
                tooltipProps={{
                  content: getSchemaDefinition(props.property, {
                    type: data['@type'],
                  }),
                }}
                {...props}
              >
                {items && items.length > 0 && (
                  <ScrollContainer maxHeight='150px'>
                    <MetadataList px={4}>
                      {items.map(({ key, ...item }) => {
                        return (
                          <MetadataListItem key={key} property={props.property}>
                            <MetadataContent
                              includeOntology
                              includeSearch
                              {...item}
                            />
                          </MetadataListItem>
                        );
                      })}
                    </MetadataList>
                  </ScrollContainer>
                )}
              </MetadataBlock>
            </Skeleton>
          );
        })}
      </SimpleGrid>
    </Flex>
  );
};

export default Overview;

interface SpatiotemporalCoverageProps
  extends Pick<
    OverviewProps,
    'loading' | 'id' | 'inLanguage' | 'spatialCoverage' | 'temporalCoverage'
  > {
  type?: FormattedResource['@type'];
  disabled: boolean;
}
const SpatiotemporalCoverage: React.FC<SpatiotemporalCoverageProps> = ({
  id,
  disabled,
  loading,
  inLanguage,
  spatialCoverage,
  temporalCoverage,
  type,
}) => {
  const getLanguageDisplayName = (languageCode: string) => {
    const language = new Intl.DisplayNames(['en'], {
      type: 'language',
    }).of(languageCode);
    if (!language) return languageCode;
    return language.charAt(0).toUpperCase() + language.slice(1);
  };

  // Labels and definitions from the schema, placed by the copy templates.
  const label = (property: string) =>
    getSchemaLabel(property, { type, casing: 'title' }) as string;
  const tooltipLine = (property: string) =>
    formatText(COPY.tooltipLine, {
      label: label(property),
      description: getSchemaDefinition(property, { type }) ?? '',
    });
  const fieldLabel = (property: string) =>
    formatText(COPY.fieldLabel, { label: label(property) });

  const spatialInformation = spatialCoverage
    ?.filter(s => s.name)
    .map(s => s.name);

  return (
    <Skeleton key={`block-${id}-spatioTemporal`} loading={!!loading}>
      <MetadataBlock
        label={COPY.label}
        property='spatialCoverage'
        disabled={disabled}
        bg='gray.700'
        tooltipProps={{
          content: (
            <>
              <Box>{tooltipLine('spatialCoverage')}</Box>
              <Box>{tooltipLine('temporalCoverage')}</Box>
              <Box>{tooltipLine('inLanguage')}</Box>
            </>
          ),
        }}
      >
        <VStack alignItems='flex-start' separator={<StackSeparator />}>
          {/* Geographic information of dataset */}
          {spatialInformation && (
            <>
              <Text fontWeight='medium' color='gray.600'>
                {label('spatialCoverage')}
              </Text>
              <MetadataContent name={spatialInformation.join(', ')} />
            </>
          )}
          {/* Period information of dataset */}
          {temporalCoverage &&
            temporalCoverage.map((coverage, idx) => {
              // Nothing for an empty entry: even a blank fragment would be a
              // stack child and get a separator.
              if (!coverage) return null;
              return (
                <React.Fragment key={'temporal' + idx}>
                  <Text fontWeight='medium' color='gray.600'>
                    {label('temporalCoverage')}
                  </Text>
                  {/* Start */}
                  {coverage?.name && (
                    <Text fontSize='inherit'>{coverage?.name}</Text>
                  )}
                  {coverage?.startDate && (
                    <Text>
                      <Text as='span' fontWeight='medium'>
                        {fieldLabel('temporalCoverage.startDate')}
                      </Text>{' '}
                      {coverage.startDate}
                    </Text>
                  )}
                  {/* End */}
                  {coverage?.endDate && (
                    <Text>
                      <Text as='span' fontWeight='medium'>
                        {fieldLabel('temporalCoverage.endDate')}
                      </Text>{' '}
                      {coverage.endDate}
                    </Text>
                  )}
                  {/* Duration */}
                  {coverage.duration && (
                    <Text>
                      <Text as='span' fontWeight='medium'>
                        {fieldLabel('temporalCoverage.duration')}
                      </Text>{' '}
                      {coverage.duration}
                    </Text>
                  )}
                </React.Fragment>
              );
            })}
          {/* Language of dataset */}
          {inLanguage?.name && (
            <>
              <Text fontWeight='medium' color='gray.600'>
                {label('inLanguage')}
              </Text>
              <MetadataContent name={getLanguageDisplayName(inLanguage.name)} />
            </>
          )}
        </VStack>
      </MetadataBlock>
    </Skeleton>
  );
};
