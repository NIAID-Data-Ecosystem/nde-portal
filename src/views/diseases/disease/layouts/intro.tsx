import {
  Box,
  Image,
  SkeletonText,
  Stack,
  Text,
  VStack,
} from '@chakra-ui/react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { useMDXComponents } from 'src/components/mdx/hooks/useMDXComponents';
import { DiseasePageProps } from 'src/views/diseases/types';

import { SectionTitle } from './section';

interface IntroSectionProps {
  title?: DiseasePageProps['title'];
  subtitle?: DiseasePageProps['subtitle'];
  topicEmphasizedDescription?: DiseasePageProps['topicEmphasizedDescription'];
  links?: DiseasePageProps['contacts'];
  image?: DiseasePageProps['image'];
  loading?: boolean;
}
export const IntroSection: React.FC<IntroSectionProps> = ({
  title,
  subtitle,
  topicEmphasizedDescription,
  image,
  loading,
}) => {
  const MDXComponents = useMDXComponents();

  return (
    <Stack
      flexDirection={{ base: 'column', sm: 'row' }}
      gap={{ base: 6, lg: 16 }}
      flexWrap='wrap'
    >
      <VStack
        gap={4}
        alignItems='flex-start'
        flex={3}
        minWidth={{ base: '100%', sm: '450px' }}
      >
        {/* Title */}
        <SectionTitle as='h1' loading={loading}>
          {title}
        </SectionTitle>

        {/* Divider */}
        <Box
          w={20}
          h={1}
          bgGradient='to-r'
          gradientFrom='secondary.500'
          gradientTo='primary.400'
        />

        {/* Subtitle */}
        {(subtitle || loading) && (
          <SkeletonText
            loading={!!loading}
            noOfLines={2}
            height={loading ? 5 : undefined}
          >
            <Text color='gray.500' lineHeight='moderate'>
              {subtitle}
            </Text>
          </SkeletonText>
        )}

        {/* Description */}
        {(topicEmphasizedDescription || loading) && (
          <SkeletonText
            loading={!!loading}
            noOfLines={5}
            rootProps={{ maxWidth: { base: 'unset', xl: 800 } }}
          >
            {topicEmphasizedDescription && (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={MDXComponents}
              >
                {topicEmphasizedDescription}
              </ReactMarkdown>
            )}
          </SkeletonText>
        )}
      </VStack>
      {/* Image */}
      {image?.url && (
        <Box
          as='figure'
          minWidth={250}
          maxWidth={{ base: 'unset', sm: '60%', md: '40%' }}
          flex={1}
        >
          <Image
            borderRadius='sm'
            width='100%'
            height='auto'
            src={`${process.env.NEXT_PUBLIC_STRAPI_API_URL}${image.url}`}
            alt={image.alternativeText}
            objectFit='contain'
          />
          {/* Image caption: can include a credit link so using markdown renderer */}
          {image?.caption && (
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                ...MDXComponents,
                p: props => (
                  <Text
                    as='figcaption'
                    fontSize='xs'
                    opacity={0.8}
                    lineHeight='moderate'
                    fontStyle='italic'
                    mt={1}
                    {...props}
                  />
                ),
              }}
            >
              {image.caption}
            </ReactMarkdown>
          )}
        </Box>
      )}
    </Stack>
  );
};
