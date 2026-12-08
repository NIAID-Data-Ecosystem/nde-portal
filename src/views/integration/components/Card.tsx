import {
  Box,
  Flex,
  Heading,
  Image,
  Tabs,
  Text,
  VisuallyHidden,
} from '@chakra-ui/react';
import KNOWLEDGE_CENTER_COPY from 'configs/content/knowledge-center.json';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { useMDXComponents } from 'src/components/mdx/hooks/useMDXComponents';
import { formatText } from 'src/components/rich-text';

import type { Card } from '../types';
import { customMDX } from './Blocks';

interface StepCardProps extends Card {
  stepIndex: number;
  totalSteps: number;
  children?: React.ReactNode;
}

export const StepCard = ({
  content,
  title,
  isRequired,
  tabItems,
  stepIndex,
  totalSteps,
}: StepCardProps) => {
  const MDXComponents = useMDXComponents(customMDX);
  if (!content) {
    return <></>;
  }
  return (
    <Box
      border='1px solid'
      borderColor='gray.100'
      borderRadius='semi'
      my={2}
      textAlign='left'
      fontSize='sm'
    >
      <Flex p={4} position='relative' flexWrap='wrap'>
        <Box flex={1} px={[0, 4]} minW='250px' maxW='500px'>
          <Heading as='h4' fontSize='md' fontWeight='semibold' mt={2} pr={4}>
            {title}
          </Heading>
          {content && (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={MDXComponents}
            >
              {content}
            </ReactMarkdown>
          )}
        </Box>
        <Text
          fontStyle={isRequired ? 'normal' : 'italic'}
          color='gray.600'
          position='absolute'
          top={1}
          right={2}
        >
          {isRequired ? (
            <>
              {/* Read as "Step 1 of 3", not "1 slash 3". */}
              <VisuallyHidden>
                {formatText(KNOWLEDGE_CENTER_COPY.integration.stepLabel, {
                  index: stepIndex,
                  total: totalSteps,
                })}
              </VisuallyHidden>
              <span aria-hidden='true'>{`${stepIndex}/${totalSteps}`}</span>
            </>
          ) : (
            KNOWLEDGE_CENTER_COPY.integration.optionalStep
          )}
        </Text>
      </Flex>
      {tabItems.length > 0 ? (
        <Tabs.Root
          colorPalette='primary'
          defaultValue={tabItems[0].id.toString()}
        >
          <Tabs.List px={4}>
            {tabItems.map(({ id, name }) => (
              <Tabs.Trigger
                key={id}
                value={id.toString()}
                lineHeight='tall'
                fontSize='inherit'
                color='blackAlpha.500'
                _selected={{
                  color: 'primary.500',
                  // v3 draws the underline as an indicator layer, not a border.
                  '--indicator-color': 'colors.primary.400',
                }}
              >
                {name}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Tabs.ContentGroup>
            {tabItems.map(({ id, content, icon }) => (
              <Tabs.Content key={id} value={id.toString()} bg='bg.alt'>
                <Flex
                  p={2}
                  alignItems={['flex-start', 'center']}
                  flexDirection={['column', 'row']}
                >
                  {icon && (
                    <Image
                      m={2}
                      w='35px'
                      h='35px'
                      src={`${process.env.NEXT_PUBLIC_STRAPI_API_URL}${icon.url}`}
                      alt={icon.alternativeText}
                    />
                  )}
                  <Text p={2} lineHeight='tall' minW='250px'>
                    {content}
                  </Text>
                </Flex>
              </Tabs.Content>
            ))}
          </Tabs.ContentGroup>
        </Tabs.Root>
      ) : (
        <></>
      )}
    </Box>
  );
};
