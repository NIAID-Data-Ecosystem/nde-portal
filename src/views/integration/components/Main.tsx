import {
  Box,
  Circle,
  Flex,
  Heading,
  Icon,
  Separator,
  Spinner,
  Tabs,
  Text,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import GLOBAL_COPY from 'configs/content/global.json';
import KNOWLEDGE_CENTER_COPY from 'configs/content/knowledge-center.json';
import type { NextPage } from 'next';
import React, { useEffect, useState } from 'react';
import { FaLightbulb } from 'react-icons/fa6';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import Empty from 'src/components/empty';
import { Error } from 'src/components/error';
import { useMDXComponents } from 'src/components/mdx/hooks/useMDXComponents';
import LocalNavigation from 'src/components/resource-sections/components/navigation';
import { RichText } from 'src/components/rich-text';
import {
  ListBlock,
  ParagraphSection,
} from 'src/views/integration/components/Blocks';
import { StepCard } from 'src/views/integration/components/Card';
import type { ContentProps } from 'src/views/integration/types';

interface IntegrationProps {
  data?: { page: ContentProps };
  error?: { message: string; status: number };
}

const IntegrationMain: NextPage<IntegrationProps> = props => {
  const {
    data: content,
    isLoading,
    isFetching,
    error,
  } = useQuery<{ page?: ContentProps }, Error, ContentProps | undefined>({
    queryKey: ['integration-page'],
    queryFn: () => fetchPageContent(),
    placeholderData: { page: props?.data?.page || undefined },
    select: data => data?.page,
  });

  // Retrieve section information (title, slug) from content for the table of contents
  const sections =
    content &&
    Object.values(content).reduce((r, block) => {
      if (block && typeof block === 'object') {
        if (Array.isArray(block)) {
          block.map(({ title, slug }) => {
            if (title && slug) {
              r.push({
                title,
                hash: slug,
              });
            }
          });
        } else if (block.title && block.slug) {
          r.push({ title: block.title, hash: block.slug });
        }
      }
      return r;
    }, [] as { title: string; hash: string }[]);

  const MDXComponents = useMDXComponents();
  const [updatedAt, setUpdatedAt] = useState('');
  useEffect(() => {
    if (content && content.updatedAt) {
      const date = new Date(content.updatedAt).toLocaleString([], {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
      setUpdatedAt(date);
    }
  }, [content]);

  return (
    <>
      <Flex
        flexDirection='column'
        flex={1}
        pb={32}
        maxW={{ base: 'unset', lg: '70%' }}
        width='100%'
        m='0 auto'
      >
        {error ? (
          <Error bg='#fff'>
            <Flex flexDirection='column' alignItems='center'>
              <Text fontWeight='light' color='gray.600' fontSize='lg'>
                {error?.message || GLOBAL_COPY.status.serverError}{' '}
              </Text>
            </Flex>
          </Error>
        ) : content?.title ? (
          <Flex flexDirection='column'>
            <Heading as='h1' size='xl' mt={6} mb={2}>
              {content.title}
            </Heading>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={MDXComponents}
            >
              {content.description}
            </ReactMarkdown>
            {/* Overview */}
            {content.overview?.map(({ description, ...props }, index) => {
              const [descriptionText, listItems] =
                description?.split('<hr/>') || [];
              return (
                <ParagraphSection
                  key={props.id}
                  description={descriptionText}
                  imagePosition={index % 2 == 0 ? 'right' : 'left'}
                  {...props}
                >
                  {listItems && <ListBlock>{listItems}</ListBlock>}
                </ParagraphSection>
              );
            })}
            {content.tabs ? (
              <ParagraphSection
                id={content.tabs.id}
                title={content.tabs.title}
                slug={content.tabs.slug}
                textAlign='center'
              >
                {/* v2 Tabs selected the first tab implicitly; v3 selects
                    nothing (and so shows no panel) without a defaultValue. */}
                <Tabs.Root
                  colorPalette='primary'
                  defaultValue={content.tabs.panels?.[0]?.id.toString()}
                >
                  <Tabs.List>
                    {content.tabs.panels?.map(({ id, title }) => (
                      <Tabs.Trigger
                        key={id}
                        value={id.toString()}
                        fontSize='sm'
                        color='blackAlpha.500'
                        _selected={{
                          color: 'primary.500',
                          // v3 draws the underline as an indicator layer, not a border.
                          '--indicator-color': 'colors.primary.400',
                        }}
                      >
                        {title}
                      </Tabs.Trigger>
                    ))}
                  </Tabs.List>
                  <Tabs.ContentGroup>
                    {content.tabs.panels?.map(({ id, cards }) => {
                      let stepIndex = 0;
                      // `?? 0` only narrows the type: `cards` is defined
                      // wherever its cards render.
                      const total_steps =
                        cards?.filter(card => card.content && card.isRequired)
                          .length ?? 0;
                      return (
                        <Tabs.Content
                          key={id}
                          value={id.toString()}
                          p={0}
                          py={2}
                        >
                          {cards?.map(card => {
                            if (card.isRequired) {
                              stepIndex++;
                            }
                            return (
                              <React.Fragment key={card.id}>
                                {card.additionalInfo && (
                                  <Flex
                                    alignItems='center'
                                    bg='warning.subtle'
                                    borderRadius='semi'
                                    p={2}
                                    flexWrap='wrap'
                                  >
                                    <Circle bg='whiteAlpha.900' p={2} m={2}>
                                      <Icon
                                        as={FaLightbulb}
                                        color='warning'
                                        boxSize={4}
                                      />
                                    </Circle>
                                    <Text
                                      p={2}
                                      textAlign='left'
                                      flex={1}
                                      fontSize='sm'
                                      minW='250px'
                                      lineHeight='tall'
                                    >
                                      {card.additionalInfo}
                                    </Text>
                                  </Flex>
                                )}
                                <StepCard
                                  stepIndex={stepIndex}
                                  totalSteps={total_steps}
                                  {...card}
                                />
                              </React.Fragment>
                            );
                          })}
                        </Tabs.Content>
                      );
                    })}
                  </Tabs.ContentGroup>
                </Tabs.Root>
              </ParagraphSection>
            ) : (
              <></>
            )}
            {content?.textBlocks?.map((block, i) => {
              return (
                <React.Fragment key={block.id}>
                  {i === content.textBlocks!.length - 1 && <Separator />}
                  <ParagraphSection textAlign='center' {...block} />
                </React.Fragment>
              );
            })}
            <Separator orientation='horizontal' mt={8} mb={4} />
            <Text
              fontStyle='italic'
              fontSize='xs'
              color='gray.600'
              textAlign='end'
            >
              <RichText
                text={KNOWLEDGE_CENTER_COPY.common.lastUpdated}
                values={{ date: updatedAt }}
                components={{ date: <Text as='span' fontWeight='semibold' /> }}
              />
            </Text>
          </Flex>
        ) : isLoading || isFetching ? (
          <Spinner />
        ) : (
          <Empty message={KNOWLEDGE_CENTER_COPY.integration.emptyState.title} />
        )}
      </Flex>
      <Box
        flex={1}
        position='sticky'
        top='0px'
        w='100%'
        h='100vh'
        minW='250px'
        maxW='350px'
        display={{ base: 'none', lg: 'block' }}
        flexDirection='column'
      >
        {sections?.length || isLoading ? (
          <Box position='sticky' top='0px'>
            {sections?.length ? <LocalNavigation routes={sections} /> : <></>}
          </Box>
        ) : (
          <></>
        )}
      </Box>
    </>
  );
};

interface QueryParams {
  status?: string;
  fields?: string[];
  populate?:
    | {
        [key: string]: {
          fields: string[];
        };
      }
    | string;
  sort?: string;
  paginate?: { page?: number; pageSize?: number };
}

export const fetchPageContent = async (
  params?: QueryParams,
): Promise<{
  page: ContentProps;
}> => {
  try {
    // in dev/staging mode, show drafts.
    const isProd = process.env.NEXT_PUBLIC_APP_ENV === 'production';
    const response = await axios.get(
      `${process.env.NEXT_PUBLIC_STRAPI_API_URL}/api/integration-page`,
      {
        params: {
          status: isProd ? 'published' : 'draft',
          populate: [
            'overview.image',
            'tabs.panels.cards.icon',
            'tabs.panels.cards.tabItems.icon',
            'textBlocks',
          ],
          ...params,
        },
      },
    );
    return { page: response.data.data };
  } catch (err: any) {
    throw err;
  }
};

export default IntegrationMain;
