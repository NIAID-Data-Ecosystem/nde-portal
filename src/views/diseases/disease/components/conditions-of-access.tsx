import { Box, Flex, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import DISEASES_COPY from 'configs/content/diseases.json';
import NextLink from 'next/link';
import { Link } from 'src/components/link';
import { system } from 'src/theme';
import { fetchSearchResults } from 'src/utils/api';
import { FetchSearchResultsResponse } from 'src/utils/api/types';
import { getAccessDefinition } from 'src/utils/formatting/conditionsOfAccessDefinitions';
import {
  formatConditionsOfAccess,
  getColorPalette,
} from 'src/utils/formatting/formatConditionsOfAccess';
import { getSchemaLabel } from 'src/utils/schema-definitions';
import {
  DISEASE_ANALYTICS_CATEGORIES,
  getSearchResultsRoute,
  trackDiseasesEvent,
} from 'src/views/diseases/helpers';

import { TopicQueryProps } from '../../types';
import { ChartWrapper } from '../layouts/chart-wrapper';
import { MarkdownContent } from '../layouts/markdown-content';
import {
  FacetTermsWithDetails,
  StackedBarChart,
} from '../visualizations/stacked-bar-chart';
import { LegendContainer, LegendItem } from './legend';

// Named after the property the chart shows. Same for every type.
const HEADING = getSchemaLabel('conditionsOfAccess', {
  type: 'Dataset',
  casing: 'title',
}) as string;

export const ConditionsOfAccess = ({ query, topic }: TopicQueryProps) => {
  // Fetch conditionsOfAccess for query.
  const params = {
    ...query,
    q: query.q,
    facet_size: query.facet_size,
    facets: 'conditionsOfAccess',
    size: 0,
  };
  const { data, isLoading, isPlaceholderData, error } = useQuery<
    FetchSearchResultsResponse | undefined,
    Error,
    { terms: FacetTermsWithDetails[]; total: number }
  >({
    queryKey: ['search-results', params],
    queryFn: async () => await fetchSearchResults(params),
    select: data => {
      const terms =
        data?.facets?.['conditionsOfAccess']?.terms?.map(access => {
          const label = formatConditionsOfAccess(access.term);
          const colorPalette = getColorPalette(label);

          return {
            ...access,
            label: label || '',
            // The facet counts every type; Dataset's definitions are the
            // general ones.
            description: label ? getAccessDefinition(label, 'Dataset') : '',
            colorPalette,
            fill: system.token(`colors.${colorPalette}.400`) as string,
          };
        }) || [];
      return {
        terms,
        total: data?.facets?.['conditionsOfAccess']?.total || 0,
      };
    },
    placeholderData: () => {
      return {
        results: [],
        total: 0,
        facets: {
          conditionsOfAccess: {
            _type: 'terms',
            terms: [
              {
                count: 0,
                term: 'Open',
              },
              {
                count: 0,
                term: 'Controlled',
              },
            ],
            other: 0,
            missing: 0,
            total: 0,
          },
        },
      };
    },
    enabled: !!query.q,
  });

  return (
    <Flex flexWrap='wrap' width='100%'>
      <Flex flex={3} flexDirection='column' minWidth={250}>
        <ChartWrapper
          title={HEADING}
          description={
            <MarkdownContent
              template={DISEASES_COPY.charts.conditionsOfAccess.description}
              replacements={{
                topic,
              }}
            />
          }
          error={error}
          loading={isLoading || isPlaceholderData}
          skeletonProps={{
            minHeight: '200px',
            width: '100%',
          }}
        >
          <Flex flexWrap='wrap' justifyContent='center' flexDirection='column'>
            <Box flex={2} minWidth={250} w='100%'>
              {data && (
                <StackedBarChart
                  title={HEADING}
                  description={
                    DISEASES_COPY.charts.conditionsOfAccess.chart.description
                  }
                  data={data}
                  defaultDimensions={{
                    width: 450,
                    height: 80,
                    margin: { top: 10, right: 0, bottom: 0, left: 0 },
                  }}
                  getRoute={term => {
                    return getSearchResultsRoute({
                      query: params,
                      facet: params.facets,
                      term,
                    });
                  }}
                  handleGATracking={({ label, count }) => {
                    trackDiseasesEvent({
                      label,
                      category: DISEASE_ANALYTICS_CATEGORIES.conditionsOfAccess,
                      linkType: 'chart',
                      value: count,
                    });
                  }}
                />
              )}
            </Box>

            {/* legend */}
            <Box flex={1} minWidth={250} w='100%'>
              <LegendContainer
                orientation='horizontal'
                tableHeader={
                  DISEASES_COPY.charts.conditionsOfAccess.legend.tableHeader
                }
              >
                {data?.terms?.map(
                  ({ description, fill, label, term, count }) => {
                    return (
                      <LegendItem
                        key={term}
                        count={count}
                        loading={isLoading || isPlaceholderData}
                        swatchBg={fill}
                      >
                        <Box>
                          <Link asChild>
                            <NextLink
                              href={getSearchResultsRoute({
                                query: params,
                                facet: params.facets,
                                term: term as string,
                              })}
                              onClick={() => {
                                trackDiseasesEvent({
                                  label,
                                  category:
                                    DISEASE_ANALYTICS_CATEGORIES.conditionsOfAccess,
                                  linkType: 'legend',
                                  value: count,
                                });
                              }}
                            >
                              {label}
                            </NextLink>
                          </Link>
                          <Text lineHeight='shorter' mt={1}>
                            {description}
                          </Text>
                        </Box>
                      </LegendItem>
                    );
                  },
                )}
              </LegendContainer>
            </Box>
          </Flex>
        </ChartWrapper>
      </Flex>
    </Flex>
  );
};
