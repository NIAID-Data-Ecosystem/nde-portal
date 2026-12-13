import { Flex, Text } from '@chakra-ui/react';
import dynamic from 'next/dynamic';
import React from 'react';
import { formatText } from 'src/components/rich-text';

import { getFilterById } from '../../../config';
import FILTERS_COPY from '../../../filters-copy.json';
import { FilterTermType } from '../../../types';

const DATE_FILTER_NAME = getFilterById('date')?.name ?? '';

const Histogram = dynamic(() => import('./histogram'), {
  ssr: false,
});

interface HistogramSectionProps {
  data: FilterTermType[];
  hasData: boolean;
  loading: boolean;
  isUpdating: boolean;
  onDateSelect: (dates: string[]) => void;
}

export const HistogramSection: React.FC<HistogramSectionProps> = ({
  data,
  hasData,
  loading,
  isUpdating,
  onDateSelect,
}) => {
  const [hasLoadedOnce, setHasLoadedOnce] = React.useState(false);
  React.useEffect(() => {
    if (!loading && !isUpdating) {
      setHasLoadedOnce(true);
    }
  }, [loading, isUpdating]);

  return (
    <Flex
      w='100%'
      flexDirection='column'
      alignItems='center'
      py={2}
      px={4}
      position='relative'
      minHeight='180px'
      height='100%'
    >
      {hasData ? (
        <Histogram updatedData={data || []} handleClick={onDateSelect} />
      ) : (
        hasLoadedOnce &&
        !loading &&
        !isUpdating && (
          <Text fontStyle='italic' color='gray.600' mt={1}>
            {formatText(FILTERS_COPY.list.emptyState, {
              name: DATE_FILTER_NAME.toLocaleLowerCase(),
            })}
          </Text>
        )
      )}
    </Flex>
  );
};
