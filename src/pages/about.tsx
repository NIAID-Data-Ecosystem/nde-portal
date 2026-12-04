import { Box, Heading, Text } from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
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

interface AboutContent {
  name: string;
  description: string;
  subtitle: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}
interface AboutProps {
  data: AboutContent;
  error: any;
}

const fetchContent = async (): Promise<AboutContent> => {
  try {
    const isProd = process.env.NEXT_PUBLIC_APP_ENV === 'production';

    const { data } = await axios.get(
      `${
        process.env.NEXT_PUBLIC_STRAPI_API_URL
      }/api/about-page?populate=*&status=${isProd ? 'published' : 'draft'}`,
    );
    return data.data;
  } catch (err: any) {
    throw {
      ...err.response,
      message: err?.message || '',
      name: err?.name || '',
    };
  }
};

const About: NextPage<AboutProps> = props => {
  const MDXComponents = useMDXComponents();
  const [content, setContent] = useState<AboutProps['data']>(props.data);
  const [contentError, setContentError] = useState<any>(props.error);

  const { error, data } = useQuery({
    queryKey: ['about-page'],
    queryFn: () => fetchContent(),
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
    <PageContainer
      meta={getPageSeoConfig('/about')}
      px={0}
      py={0}
      includeSearchBar
    >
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
          <Box w='100%' maxW='1000px' mt={8} mb={32}>
            <Heading as='h1' fontSize='4xl'>
              {content.name || ''}
            </Heading>
            {content?.subtitle && (
              <Text color='gray.500'>{content.subtitle}</Text>
            )}

            <ReactMarkdown
              rehypePlugins={[rehypeRaw, remarkGfm]}
              components={MDXComponents}
            >
              {content?.description || ''}
            </ReactMarkdown>
          </Box>
        </PageContent>
      )}
    </PageContainer>
  );
};

// The message shown when the build-time fetch fails. Strapi describes its own
// errors in the response body, and other HTTP errors get the wording axios
// uses in the browser. With no response at all (Strapi unreachable) there is
// no message, so the page shows its generic server error rather than axios's
// Node error text, which can name internal hosts.
const getBuildErrorMessage = (err: any): string | null => {
  const strapiError = err?.data?.error;
  if (strapiError) {
    return strapiError.status
      ? `Request failed with status code ${strapiError.status}`
      : strapiError.message ?? null;
  }
  return err?.status ? `Request failed with status code ${err.status}` : null;
};

export const getStaticProps: GetStaticProps = async context => {
  if (!context) {
    return {
      props: {
        data: {
          name: '',
          description: '',
          createdAt: '',
          updatedAt: '',
          publishedAt: '',
        },
      },
    };
  }
  try {
    return { props: { data: await fetchContent(), error: null } };
  } catch (err: any) {
    return {
      props: { error: { message: getBuildErrorMessage(err) }, data: null },
    };
  }
};

export default About;
