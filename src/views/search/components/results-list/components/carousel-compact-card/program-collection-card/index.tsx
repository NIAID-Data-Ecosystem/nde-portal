import { Skeleton, Text } from '@chakra-ui/react';
import React from 'react';
import { PROGRAM_COLLECTION_TYPE } from 'src/components/type-banner/helpers';
import { ProgramCollection } from 'src/views/program-collections/helpers';

import { CompactCard } from '../compact-card';

interface ProgramCollectionCardProps {
  data?: ProgramCollection | null;
  loading?: boolean;
}

// Program Collection card for a sourceOrganization without a resource catalog
// (none of its sameAs URLs contain "dde_"). Links to the program's anchored
// entry on the program collections page.
export const ProgramCollectionCard = ({
  data,
  loading = false,
}: ProgramCollectionCardProps) => {
  const { id, term, sourceOrganization } = data || {};

  const title = sourceOrganization?.name || term;
  const description = sourceOrganization?.abstract;

  const linkProps = id ? { href: `/program-collections#${id}` } : undefined;

  return (
    <CompactCard.Base loading={loading}>
      <CompactCard.Banner
        label={PROGRAM_COLLECTION_TYPE}
        type='ProgramCollection'
        isProgramCollection
        loading={loading}
      />

      <CompactCard.Header loading={loading}>
        {title && (
          <CompactCard.Title linkProps={linkProps}>{title}</CompactCard.Title>
        )}
      </CompactCard.Header>

      <CompactCard.Body>
        <Skeleton loading={loading} flex='1'>
          {description && (
            <Text lineHeight='short' lineClamp={9}>
              {description.trim()}
            </Text>
          )}
        </Skeleton>
      </CompactCard.Body>
    </CompactCard.Base>
  );
};
