import { Flex, Heading, Text, VStack } from '@chakra-ui/react';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import type { NextPage } from 'next';
import Head from 'next/head';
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

// Origins the tree's requests go to. Connecting early saves the first request
// the DNS and TLS round trips.
const API_ORIGINS = [
  process.env.NEXT_PUBLIC_BIOTHINGS_API_URL,
  process.env.NEXT_PUBLIC_API_URL,
].flatMap(url => (url ? [new URL(url).origin] : []));

// Holds the selected terms, so that changing them doesn't re-render the page
// container (navigation, footer).
const OntologyBrowserContent = () => {
  const [searchList, setSearchList] = useState<SearchListItem[] | []>([]);

  return (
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
  );
};

//  This page renders the search results from the search bar.
const OntologyBrowserPage: NextPage = () => (
  <>
    <Head>
      {API_ORIGINS.map(origin => (
        <link
          key={origin}
          rel='preconnect'
          href={origin}
          crossOrigin='anonymous'
        />
      ))}
    </Head>
    <PageContainer meta={getPageSeoConfig('/ontology-browser')} px={0} py={0}>
      <OntologyBrowserContent />
    </PageContainer>
  </>
);

export default OntologyBrowserPage;
