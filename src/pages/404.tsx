import { Button, Flex, Heading, Image, Text } from '@chakra-ui/react';
import NOT_FOUND_COPY from 'configs/content/404.json';
import GLOBAL_COPY from 'configs/content/global.json';
import SITE_CONFIG from 'configs/site.config.json';
import { NextPage } from 'next';
import NextLink from 'next/link';
import React from 'react';
import {
  getPageSeoConfig,
  PageContainer,
  PageContent,
} from 'src/components/page-container';
import { SearchBarSection } from 'src/components/page-container/components/search/search-bar-section';
import { SiteConfig } from 'src/components/page-container/types';

const siteConfig = SITE_CONFIG as SiteConfig;

const NotFoundPage: NextPage = () => {
  return (
    <PageContainer
      meta={getPageSeoConfig('/404')}
      // On a 404 the URL isn't /404, so name the last crumb from its config.
      breadcrumbsTitle={siteConfig.pages['/404'].seo.title}
      searchBar={<SearchBarSection />}
    >
      <PageContent h='100vh' alignItems='center' justifyContent='center'>
        <Flex flexDirection='column' alignItems='center'>
          <Image
            w='80%'
            h='auto'
            src={NOT_FOUND_COPY.image.src}
            alt={NOT_FOUND_COPY.image.alt}
            mb={8}
          />
          <Heading as='h1' my={4}>
            {NOT_FOUND_COPY.heading}
          </Heading>
          <Text>{NOT_FOUND_COPY.body}</Text>
          <Button asChild mt={4}>
            <NextLink href={{ pathname: NOT_FOUND_COPY.cta.href }}>
              {GLOBAL_COPY.actions.backToHome}
            </NextLink>
          </Button>
        </Flex>
      </PageContent>
    </PageContainer>
  );
};
export default NotFoundPage;
