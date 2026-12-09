import { Box, Heading } from '@chakra-ui/react';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import type { NextPage } from 'next';
import { AdvancedSearch } from 'src/components/advanced-search';
import {
  getPageSeoConfig,
  PageContainer,
  PageContent,
} from 'src/components/page-container';

const AdvancedSearchPage: NextPage = () => {
  return (
    <PageContainer meta={getPageSeoConfig('/advanced-search')} px={0} py={0}>
      <PageContent
        w='100%'
        flexDirection='column'
        alignItems='center'
        bg='#fff'
        px={{ base: 1, sm: 6, lg: 10, xl: '5%' }}
      >
        <Box w='100%' maxW='1000px' mb={32}>
          <Heading as='h1' fontSize='4xl' textAlign='left'>
            {ADVANCED_SEARCH_COPY.header.heading}
          </Heading>
          <AdvancedSearch />
        </Box>
      </PageContent>
    </PageContainer>
  );
};

export default AdvancedSearchPage;
