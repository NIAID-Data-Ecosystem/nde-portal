import { Card, Flex, Skeleton, Text } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import SEARCH_COPY from 'configs/content/search.json';
import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { formatText } from 'src/components/rich-text';
import { DiseasePageProps } from 'src/views/diseases/types';
import { TAB_LABELS } from 'src/views/search/config/tabs';

import { CompactCard } from '../compact-card';

interface DiseaseOverviewCardProps {
  data?: DiseasePageProps | null;
  loading?: boolean;
}

export const DiseaseOverviewCard = ({
  data,
  loading = false,
}: DiseaseOverviewCardProps) => {
  const { title, description, slug, topicEmphasizedDescription } = data || {};

  if (!loading && !slug) {
    console.warn(
      'DiseaseOverviewCard: Missing slug for disease overview card',
      {
        title: title || 'No title',
        description: description
          ? `${description.substring(0, 50)}...`
          : 'No description',
      },
    );
    return null;
  }

  const linkProps = slug
    ? {
        href: {
          pathname: '/diseases/[slug]',
          query: { slug },
        },
        as: `/diseases/${slug}`,
      }
    : undefined;

  const { ecosystemName } = GLOBAL_COPY.brand;
  const invitation = title
    ? formatText(SEARCH_COPY.diseaseOverviewCard.invitation, {
        title,
        ecosystemName,
      })
    : formatText(SEARCH_COPY.diseaseOverviewCard.invitationFallback, {
        ecosystemName,
      });

  return (
    <CompactCard.Base loading={loading}>
      <CompactCard.Banner
        label={TAB_LABELS.DISEASE_OVERVIEW}
        type='Disease'
        loading={loading}
      />
      <CompactCard.Header loading={loading}>
        {title && (
          <CompactCard.Title linkProps={linkProps}>{title}</CompactCard.Title>
        )}
      </CompactCard.Header>
      <CompactCard.Body>
        <Skeleton loading={loading} flex='1'>
          <Card.Description as='div'>
            {/* Description (if present) */}
            {(topicEmphasizedDescription || description) && (
              <Flex lineClamp={6}>
                {topicEmphasizedDescription ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    rehypePlugins={[rehypeRaw]}
                  >
                    {topicEmphasizedDescription}
                  </ReactMarkdown>
                ) : (
                  <>{description}</>
                )}
              </Flex>
            )}
            <Text marginTop={7}>{invitation}</Text>
          </Card.Description>
        </Skeleton>
      </CompactCard.Body>
    </CompactCard.Base>
  );
};
