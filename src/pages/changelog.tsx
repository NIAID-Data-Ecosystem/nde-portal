import { Badge, Heading, Stack, Text } from '@chakra-ui/react';
import CHANGELOG_COPY from 'configs/content/changelog.json';
import type { NextPage } from 'next';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { useMDXComponents } from 'src/components/mdx/hooks/useMDXComponents';
import { rehypeLinkTarget } from 'src/components/mdx/markdown-options';
import {
  getPageSeoConfig,
  PageContainer,
  PageContent,
} from 'src/components/page-container';
import { formatText } from 'src/components/rich-text';

import ChangelogData from '../../CHANGELOG.md';
import packageJsonData from '../../package.json';

interface ChangelogProps {}

const Changelog: NextPage<ChangelogProps> = () => {
  const MDXComponents = useMDXComponents();
  return (
    <PageContainer meta={getPageSeoConfig('/changelog')} px={0} py={0}>
      <PageContent bg='#fff' justifyContent='center'>
        <Stack
          flexDirection='column'
          mb={32}
          w='100%'
          maxWidth='1000px'
          alignItems='flex-start'
        >
          <Heading as='h1' size='lg' mt={8}>
            {CHANGELOG_COPY.header.heading}
          </Heading>
          <Badge variant='subtle' bg='info'>
            <Text
              fontSize='sm'
              fontWeight='semibold'
              color='#fff'
              lineHeight='inherit'
            >
              {formatText(CHANGELOG_COPY.header.versionBadge, {
                version: packageJsonData.version,
              })}
            </Text>
          </Badge>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, [rehypeLinkTarget, '_blank']]}
            components={{
              ...MDXComponents,
              h1: (props: any) => {
                // Don't display changelog title
                if (React.Children.toArray(props.children)[0] === 'Changelog') {
                  return <></>;
                }
                return (
                  <>
                    <Heading as='h1' size='lg' mt={8} {...props}></Heading>
                  </>
                );
              },
              h2: (props: any) => {
                return (
                  <>
                    <Heading as='h2' fontSize='2xl' mt={8} {...props}></Heading>
                  </>
                );
              },
              h3: (props: any) => {
                return (
                  <>
                    <Heading as='h3' size='md' mt={8} {...props}></Heading>
                  </>
                );
              },
            }}
          >
            {ChangelogData.toString()}
          </ReactMarkdown>
        </Stack>
      </PageContent>
    </PageContainer>
  );
};

export default Changelog;
