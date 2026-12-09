import { Flex, VStack } from '@chakra-ui/react';
import DISEASES_COPY from 'configs/content/diseases.json';
import GLOBAL_COPY from 'configs/content/global.json';
import { PageContent } from 'src/components/page-container';
import { pluralForm } from 'src/components/rich-text';

import { DiseasePageProps, TopicQueryProps } from '../types';
import { ConditionsOfAccess } from './components/conditions-of-access';
import { DataTypes } from './components/data-types';
import { ExternalLinksSection } from './components/external-links';
import { PropertyTreemapLists } from './components/property-treemap-lists';
import { Sources } from './components/sources';
import { CardWrapper } from './layouts/card';
import { IntroSection } from './layouts/intro';
import {
  fillTemplatePlaceholders,
  MarkdownContent,
} from './layouts/markdown-content';
import { SectionWrapper } from './layouts/section';

export interface DiseaseContentProps {
  data?: DiseasePageProps;
  loading?: boolean;
  totalCount: number;
  /** While the total is loading, the overview heading shows a skeleton instead of a count of 0. */
  totalCountLoading?: boolean;
  query?: TopicQueryProps['query'];
  topic: TopicQueryProps['topic'];
}
export const DiseaseContent: React.FC<DiseaseContentProps> = ({
  data,
  query,
  loading,
  topic,
  totalCount,
  totalCountLoading,
}) => {
  const { ecosystemName } = GLOBAL_COPY.brand;

  return (
    <PageContent
      id='disease-page-content'
      bg='#fff'
      // The page body is a flex column, where `margin: auto` alone stops this stretching and lets the charts widen it past the viewport.
      width='100%'
      maxW={{ base: 'unset', lg: '1600px' }}
      justifyContent='center'
      margin='0 auto'
      p={4}
      mb={32}
      mt={16}
      flex={1}
    >
      <Flex flexDirection='column' flex={1} pb={32} width='100%' m='0 auto'>
        {/* Disease page header */}
        <IntroSection
          title={data?.title}
          subtitle={data?.subtitle}
          topicEmphasizedDescription={data?.topicEmphasizedDescription}
          links={data?.contacts}
          image={data?.image}
          loading={loading}
        />
        <SectionWrapper
          id='about-datasets'
          title={fillTemplatePlaceholders(DISEASES_COPY.showcase.heading, {
            topic,
            ecosystemName,
          })}
          mt={10}
        >
          <MarkdownContent
            template={DISEASES_COPY.showcase.description}
            replacements={{
              topic,
              ecosystemName,
              query: `/search?q=${encodeURIComponent(data?.query.q ?? '')}`,
            }}
          />

          {/* Overview Section */}
          <SectionWrapper
            as='h3'
            id='overview'
            loading={totalCountLoading}
            title={fillTemplatePlaceholders(
              pluralForm(DISEASES_COPY.charts.heading, totalCount),
              {
                count: totalCount.toLocaleString(),
                topic,
              },
            )}
          >
            <CardWrapper>
              {/* Chart: Property Treemap/Brushable List*/}
              {query && <PropertyTreemapLists query={query} topic={topic} />}
            </CardWrapper>

            <CardWrapper
              flexDirection='row'
              flexWrap='wrap'
              mt={6}
              w='100%'
              gap={{ base: 4, lg: 14, xl: 28 }}
              justifyContent='space-between'
            >
              <VStack
                flex={2}
                flexDirection='column'
                justifyContent='space-between'
                maxWidth={{ base: 'unset', lg: 700, xl: 1000 }}
                gap={4}
                w='50%'
              >
                {/* Chart: Resource types */}
                {query && <DataTypes query={query} topic={topic} />}

                {/* Chart: Sources | Place under the sources charts on smaller screens */}
                {query && (
                  <Flex
                    w='100%'
                    flexDirection='column'
                    flex={1}
                    minWidth={200}
                    display={{ base: 'flex', lg: 'none' }}
                  >
                    <Sources id='mobile-version' query={query} topic={topic} />
                  </Flex>
                )}
                {/* Chart: Conditions of Access */}
                {query && <ConditionsOfAccess query={query} topic={topic} />}
              </VStack>

              {/* Chart: Sources | Place beside the other charts on larger screens */}
              {query && (
                <Flex
                  w='100%'
                  flexDirection='column'
                  flex={1}
                  minWidth={{ base: 250, lg: 300 }}
                  maxWidth={{ base: 'unset', lg: 400 }}
                  display={{ base: 'none', lg: 'flex' }}
                >
                  <Sources id='desktop-version' query={query} topic={topic} />
                </Flex>
              )}
            </CardWrapper>
          </SectionWrapper>
        </SectionWrapper>
        {/* External links */}
        {data && (data?.externalLinks ?? []).length > 0 && (
          <SectionWrapper
            as='h3'
            id='external-links'
            title={fillTemplatePlaceholders(DISEASES_COPY.external.heading, {
              topic,
            })}
          >
            <ExternalLinksSection
              topic={topic}
              externalLinks={data.externalLinks}
            />
          </SectionWrapper>
        )}
      </Flex>
    </PageContent>
  );
};
