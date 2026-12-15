import { Box, Flex, HStack, RadioGroup, Stack } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import DISEASES_COPY from 'configs/content/diseases.json';
import React from 'react';
import { InfoLabel } from 'src/components/info-label';
import { getMetadataColorPalette } from 'src/components/metadata';
import { formatText } from 'src/components/rich-text';
import { palette, system } from 'src/theme';
import { fetchSearchResults } from 'src/utils/api';
import { FacetTerm, FetchSearchResultsResponse } from 'src/utils/api/types';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

import { getSearchResultsRoute, trackDiseasesEvent } from '../../helpers';
import { FacetProps, TopicQueryProps } from '../../types';
import { ChartWrapper } from '../layouts/chart-wrapper';
import {
  fillTemplatePlaceholders,
  MarkdownContent,
} from '../layouts/markdown-content';
import { headingStyles, SectionTitle } from '../layouts/section';
import { BrushableListChart } from '../visualizations/brushable-list-chart';
import { TreemapChart } from '../visualizations/treemap-chart';

const TREEMAP_LIST_COPY = DISEASES_COPY.charts.treemapList;

// Facet labels and tooltips from the schema. The page mixes resource types, and
// these are the same for each.
const facetLabel = (property: string) =>
  getSchemaLabel(property, { type: 'Dataset', casing: 'title' }) as string;
const facetTooltip = (property: string) =>
  getSchemaDefinition(property, { type: 'Dataset' });

type TreemapListFacet = FacetProps & {
  /** GTM category. A fixed value, so a schema label change doesn't rename it in analytics. */
  analyticsLabel: string;
};

const facets = [
  {
    analyticsLabel: 'Health Condition',
    label: facetLabel('healthCondition'),
    value: 'healthCondition.name',
    fill: system.token(
      `colors.${getMetadataColorPalette('healthCondition')}.300`,
    ) as string,
    colorPalette: palette(getMetadataColorPalette('healthCondition')),
    tooltip: facetTooltip('healthCondition'),
  },
  {
    analyticsLabel: 'Measurement Technique',
    label: facetLabel('measurementTechnique'),
    value: 'measurementTechnique.name',
    fill: system.token(
      `colors.${getMetadataColorPalette('measurementTechnique')}.300`,
    ) as string,
    colorPalette: palette(getMetadataColorPalette('measurementTechnique')),
    tooltip: facetTooltip('measurementTechnique'),
  },
  {
    analyticsLabel: 'Pathogen',
    label: facetLabel('infectiousAgent'),
    value: 'infectiousAgent.name',
    fill: system.token(
      `colors.${getMetadataColorPalette('infectiousAgent')}.300`,
    ) as string,
    colorPalette: palette(getMetadataColorPalette('infectiousAgent')),
    tooltip: facetTooltip('infectiousAgent'),
  },
] as TreemapListFacet[];

const { skeletonHeight, ...textProps } = headingStyles['h5'];

export const PropertyTreemapLists = ({ query, topic }: TopicQueryProps) => {
  const [listView, setListView] = React.useState(true);

  // Fetch data types for query.
  const params = {
    ...query,
    q: query.q,
    facet_size: 100,
    facets: facets.map(facet => facet.value).join(','),
    size: 0,
  };

  const { data, isLoading, error } = useQuery<
    FetchSearchResultsResponse | undefined,
    Error,
    Array<TreemapListFacet & { terms: FacetTerm[] }>
  >({
    queryKey: ['search-results', params],
    queryFn: async () => await fetchSearchResults(params),
    select: data => {
      if (!data)
        return [
          {
            analyticsLabel: '',
            colorPalette: {},
            fill: '',
            label: '',
            value: '',
            tooltip: '',
            terms: [],
          },
        ];
      // Get the terms for each facet.
      const terms = facets.map(facet => {
        const facetTerms = data.facets?.[facet.value]?.terms || [];
        return {
          ...facet,
          terms: facetTerms,
        };
      });

      return terms;
    },
    enabled: !!query.q,
  });

  const defaultDimensions = {
    width: 450,
    height: 420,
    margin: { top: 4, right: 4, bottom: 4, left: 4 },
  };
  return (
    <Flex flexDirection='column' width='100%'>
      <Stack
        alignItems='flex-start'
        flexDirection={{ base: 'column', lg: 'row' }}
        flexWrap='wrap'
        gap={{ base: 2, lg: 6 }}
        width='100%'
      >
        <Box flex={2}>
          <SectionTitle as='h4'>
            {fillTemplatePlaceholders(TREEMAP_LIST_COPY.heading, {
              topic,
            })}
          </SectionTitle>

          <MarkdownContent
            template={TREEMAP_LIST_COPY.description}
            replacements={{
              topic,
            }}
          />
        </Box>

        {/* Toggle for charts types. The root is the column, so the label inside it names the radio group. */}
        <RadioGroup.Root
          onValueChange={({ value }) => setListView(value === 'list')}
          value={`${listView ? 'list' : 'treemap'}`}
          // v2's default colorScheme; v3 leaves the control fill empty without a palette.
          colorPalette='blue'
          display='flex'
          alignItems={{ base: 'flex-start', md: 'flex-end' }}
          flex={1}
          flexDirection='column'
          px={{ base: 0, md: 4 }}
        >
          {/* Keeps the look of the Text it replaced: the radio-group label recipe is small, unselectable and uncoloured. */}
          <RadioGroup.Label
            color='text.body'
            fontSize='md'
            fontWeight='medium'
            lineHeight='moderate'
            userSelect='auto'
          >
            {TREEMAP_LIST_COPY.chartType.label}
          </RadioGroup.Label>
          <Stack direction='row'>
            <RadioGroup.Item value='list'>
              <RadioGroup.ItemHiddenInput />
              <RadioGroup.ItemIndicator />
              <RadioGroup.ItemText>
                {TREEMAP_LIST_COPY.chartType.list}
              </RadioGroup.ItemText>
            </RadioGroup.Item>
            <RadioGroup.Item value='treemap'>
              <RadioGroup.ItemHiddenInput />
              <RadioGroup.ItemIndicator />
              <RadioGroup.ItemText>
                {TREEMAP_LIST_COPY.chartType.treemap}
              </RadioGroup.ItemText>
            </RadioGroup.Item>
          </Stack>
        </RadioGroup.Root>
      </Stack>
      <ChartWrapper
        error={error}
        loading={isLoading}
        skeletonProps={{
          minHeight: defaultDimensions.height,
          width: '100%',
        }}
      >
        {/* Property Charts */}
        <HStack mt={4} alignItems='flex-start' gap={6} flexWrap='wrap'>
          {data?.map(({ terms, ...facet }) => {
            const props = {
              facet,
              data: terms,
              getSearchRoute: (term: string) => {
                return getSearchResultsRoute({
                  query: params,
                  facet: facet.value,
                  term,
                });
              },
              handleGATracking: ({
                label,
                count,
              }: {
                label: string;
                count: number;
              }) => {
                trackDiseasesEvent({
                  label,
                  category: `${facet.analyticsLabel} - ${
                    listView ? 'List' : 'Treemap'
                  }`,
                  linkType: 'chart',
                  value: count,
                });
              },
            };
            return (
              <Box
                key={facet.value}
                flex={1}
                minWidth={{ base: '100%', sm: '380px' }}
                maxWidth={{ base: 'unset', lg: '500px' }}
              >
                <InfoLabel
                  tooltipProps={{
                    content: facet.tooltip,
                  }}
                  {...textProps}
                >
                  {facet.label}
                </InfoLabel>

                {listView ? (
                  <BrushableListChart {...props} />
                ) : (
                  <TreemapChart
                    {...props}
                    title={formatText(TREEMAP_LIST_COPY.treemap.title, {
                      label: facet.label,
                    })}
                    description={formatText(
                      TREEMAP_LIST_COPY.treemap.description,
                      {
                        label: facet.label,
                      },
                    )}
                    data={terms.slice(0, 10)}
                    defaultDimensions={defaultDimensions}
                  />
                )}
              </Box>
            );
          })}
        </HStack>
      </ChartWrapper>
    </Flex>
  );
};
