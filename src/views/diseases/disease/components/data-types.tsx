import { Box, Flex } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import DISEASES_COPY from 'configs/content/diseases.json';
import GLOBAL_COPY from 'configs/content/global.json';
import NextLink from 'next/link';
import React from 'react';
import { Link } from 'src/components/link';
import { fetchSearchResults } from 'src/utils/api';
import { FacetTerm, FetchSearchResultsResponse } from 'src/utils/api/types';
import {
  APIResourceType,
  formatAPIResourceTypeForDisplay,
} from 'src/utils/formatting/formatResourceType';
import {
  DISEASE_ANALYTICS_CATEGORIES,
  getSearchResultsRoute,
  trackDiseasesEvent,
} from 'src/views/diseases/helpers';

import { getFillColor } from '../../chart-utils';
import { TopicQueryProps } from '../../types';
import { ChartWrapper } from '../layouts/chart-wrapper';
import { MarkdownContent } from '../layouts/markdown-content';
import { DonutChart } from '../visualizations/donut-chart';
import { LegendContainer, LegendItem } from './legend';

export const DataTypes = ({ query, topic }: TopicQueryProps) => {
  // Fetch data types for query.
  const params = {
    ...query,
    q: query.q,
    facet_size: query.facet_size,
    facets: '@type',
    size: 0,
  };
  const { data, isLoading, isPlaceholderData, error } = useQuery<
    FetchSearchResultsResponse | undefined,
    Error,
    { terms: FacetTerm[]; total: number }
  >({
    queryKey: ['search-results', params],
    queryFn: async () => await fetchSearchResults(params),
    select: data => {
      if (!data) return { terms: [], total: 0 };
      return {
        terms: data.facets?.['@type']?.terms || [],
        total: data?.total || 0,
      };
    },
    placeholderData: () => {
      return {
        results: [],
        total: 0,
        facets: {
          '@type': {
            _type: 'terms',
            terms: [
              {
                count: 0,
                term: 'Dataset',
              },
              {
                count: 0,
                term: 'ComputationalTool',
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
    <Flex width='100%' flexDirection='column' minWidth={250}>
      <ChartWrapper
        title={DISEASES_COPY.charts.dataTypes.heading}
        description={
          <MarkdownContent
            template={DISEASES_COPY.charts.dataTypes.description}
            replacements={{
              topic,
              ecosystemName: GLOBAL_COPY.brand.ecosystemName,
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
        <Flex
          flexWrap='wrap'
          justifyContent='center'
          width={{ base: '100%', lg: 'unset' }}
        >
          <Box
            flex={2}
            minWidth={{ base: 'unset', lg: 350 }}
            width={{ base: '100%', lg: 'unset' }}
          >
            {data?.terms && (
              <DonutChart
                title={DISEASES_COPY.charts.dataTypes.chart.title}
                description={DISEASES_COPY.charts.dataTypes.chart.description}
                width={400}
                height={280}
                donutThickness={20}
                data={data.terms}
                getFillColor={getFillColor}
                labelStyles={{
                  fill: '#2f2f2f',
                  transformLabel: term =>
                    formatAPIResourceTypeForDisplay(term as APIResourceType),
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
                    label: label,
                    category: DISEASE_ANALYTICS_CATEGORIES.dataTypes,
                    linkType: 'chart',
                    value: count,
                  });
                }}
              />
            )}
          </Box>

          {/* legend */}
          <Box flex={1} minWidth={250}>
            <LegendContainer
              tableHeader={DISEASES_COPY.charts.dataTypes.legend.tableHeader}
            >
              {data?.terms
                ?.sort((a, b) => {
                  return b.count - a.count;
                })
                .map(({ term, count }) => {
                  if (!term) return null; // Skip if term is undefined
                  const label = formatAPIResourceTypeForDisplay(
                    term as APIResourceType,
                  );
                  return (
                    <LegendItem
                      key={term}
                      count={count}
                      loading={isLoading || isPlaceholderData}
                      swatchBg={getFillColor(term)}
                    >
                      <Link asChild>
                        <NextLink
                          onClick={() => {
                            trackDiseasesEvent({
                              label,
                              category: DISEASE_ANALYTICS_CATEGORIES.dataTypes,
                              linkType: 'legend',
                              value: count,
                            });
                          }}
                          href={getSearchResultsRoute({
                            query: params,
                            facet: params.facets,
                            term: term as string,
                          })}
                        >
                          {formatAPIResourceTypeForDisplay(
                            term as APIResourceType,
                          )}
                        </NextLink>
                      </Link>
                    </LegendItem>
                  );
                })}
              <LegendItem
                key='total'
                count={data?.total}
                loading={isLoading || isPlaceholderData}
              >
                <Link asChild>
                  <NextLink
                    onClick={() => {
                      trackDiseasesEvent({
                        label: 'Total',
                        category: DISEASE_ANALYTICS_CATEGORIES.dataTypes,
                        linkType: 'legend',
                        value: data?.total,
                      });
                    }}
                    href={getSearchResultsRoute({
                      query: params,
                    })}
                  >
                    {DISEASES_COPY.charts.dataTypes.legend.total}
                  </NextLink>
                </Link>
              </LegendItem>
            </LegendContainer>
          </Box>
        </Flex>
      </ChartWrapper>
    </Flex>
  );
};
