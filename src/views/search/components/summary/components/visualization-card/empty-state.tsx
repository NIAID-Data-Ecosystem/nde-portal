import { Flex, Text } from '@chakra-ui/react';
import SEARCH_COPY from 'configs/content/search.json';

interface EmptyStateProps {
  height?: string;
}

export const EmptyState = ({
  height = 'clamp(180px, 30vh, 250px)',
}: EmptyStateProps) => {
  return (
    <Flex h={height} align='center' justify='center' w='100%'>
      <Text color='gray.500' fontStyle='italic' textAlign='center'>
        {SEARCH_COPY.visualSummary.chart.emptyState}
      </Text>
    </Flex>
  );
};
