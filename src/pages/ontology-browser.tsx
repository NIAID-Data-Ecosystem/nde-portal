import { Flex, Heading, Text, VStack } from '@chakra-ui/react';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import type { NextPage } from 'next';
import { useState } from 'react';
import { InfoLabel } from 'src/components/info-label';
import {
  getPageSeoConfig,
  PageContainer,
  PageContent,
} from 'src/components/page-container';
import { RichText } from 'src/components/rich-text';
import { OntologyBrowser } from 'src/views/ontology-browser/components/ontology-browser';
import { OntologySearchList } from 'src/views/ontology-browser/components/ontology-search-list';
import { OntologyBrowserSearch } from 'src/views/ontology-browser/components/search';
import { OntologyLineageItemWithCounts } from 'src/views/ontology-browser/types';
import { ONTOLOGY_BROWSER_OPTIONS } from 'src/views/ontology-browser/utils/api-helpers';

export interface SearchListItem
  extends Pick<
    OntologyLineageItemWithCounts,
    'ontologyName' | 'taxonId' | 'label' | 'counts'
  > {}
//  This page renders the search results from the search bar.
const OntologyBrowserPage: NextPage = () => {
  const [searchList, setSearchList] = useState<SearchListItem[] | []>([]);

  return (
    <PageContainer meta={getPageSeoConfig('/ontology-browser')} px={0} py={0}>
      <PageContent
        alignItems='center'
        flexDirection='column'
        px={{ base: 2, sm: 4, xl: '5vw' }}
        w='100%'
        position='relative'
      >
        <Flex
          w='100%'
          flex={1}
          borderRadius='semi'
          maxWidth='2000px'
          flexDirection={{ base: 'column-reverse', lg: 'row' }}
        >
          <VStack
            w='100%'
            h='100%'
            flex={1}
            gap={4}
            p={4}
            alignItems='flex-start'
          >
            <VStack alignItems='flex-start' gap={2}>
              <Heading as='h1' fontSize='4xl' textAlign='left'>
                {ONTOLOGY_BROWSER_COPY.header.heading}
              </Heading>
              <Text
                color='gray.600'
                fontSize='sm'
                fontWeight='medium'
                lineHeight='moderate'
                textAlign='left'
              >
                <RichText
                  text={ONTOLOGY_BROWSER_COPY.header.subtitle}
                  components={{
                    term: (
                      <InfoLabel
                        as='span'
                        color='inherit'
                        fontSize='inherit'
                        fontWeight='inherit'
                        tooltipProps={{
                          content:
                            ONTOLOGY_BROWSER_COPY.header.ontologyTermsTooltip,
                        }}
                      />
                    ),
                    br: <br />,
                  }}
                />
              </Text>
            </VStack>
            <OntologyBrowserSearch
              ontologyMenuOptions={ONTOLOGY_BROWSER_OPTIONS}
            />
            <OntologyBrowser
              searchList={searchList}
              setSearchList={setSearchList}
            />
          </VStack>
          {/* <-- Sidebar with selected terms --> */}
          <OntologySearchList
            searchList={searchList}
            setSearchList={setSearchList}
          />
        </Flex>
      </PageContent>
    </PageContainer>
  );
};

export default OntologyBrowserPage;
