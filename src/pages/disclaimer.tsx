import { Flex, Heading, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import GLOBAL_COPY from 'configs/content/global.json';
import type { GetStaticProps, NextPage } from 'next';
import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { Error } from 'src/components/error';
import { useMDXComponents } from 'src/components/mdx/hooks/useMDXComponents';
import {
  getPageSeoConfig,
  PageContainer,
  PageContent,
} from 'src/components/page-container';
import {
  fetchStrapiPage,
  getStrapiPageStaticProps,
  StrapiPageProps,
} from 'src/utils/strapi';

const Disclaimer: NextPage<StrapiPageProps> = props => {
  const MDXComponents = useMDXComponents();

  const [content, setContent] = useState<StrapiPageProps['data']>(props.data);
  const [contentError, setContentError] = useState<StrapiPageProps['error']>(
    props.error,
  );

  const { error, data } = useQuery({
    queryKey: ['disclaimer-page'],
    queryFn: () => fetchStrapiPage('disclaimer-page'),
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  useEffect(() => {
    if (error) {
      setContentError({
        message: error.message,
      });
    }
  }, [error]);

  useEffect(() => {
    if (data) {
      setContent(data);
    }
  }, [content, data]);

  return (
    <PageContainer meta={getPageSeoConfig('/disclaimer')} px={0} py={0}>
      {contentError && !content && (
        <Error>
          <Text fontWeight='light' color='gray.600' fontSize='lg'>
            {contentError?.message || GLOBAL_COPY.status.serverError}
          </Text>
        </Error>
      )}
      {content && (
        <PageContent
          w='100%'
          flexDirection='column'
          alignItems='center'
          bg='#fff'
        >
          <Flex flexDirection='column' w='100%' maxW='1000px' mt={8} mb={32}>
            <Heading as='h1' fontSize='4xl'>
              {content.name || ''}
            </Heading>
            {content?.subtitle && (
              <Text color='gray.500'>{content.subtitle}</Text>
            )}

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={MDXComponents}
            >
              {content?.description || ''}
            </ReactMarkdown>
          </Flex>
        </PageContent>
      )}
    </PageContainer>
  );
};

export const getStaticProps: GetStaticProps<StrapiPageProps> = () =>
  getStrapiPageStaticProps('disclaimer-page');

export default Disclaimer;
