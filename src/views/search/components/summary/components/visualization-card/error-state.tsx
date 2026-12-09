import { Alert, Button, Icon, Text, VStack } from '@chakra-ui/react';
import SEARCH_COPY from 'configs/content/search.json';
import { FaRotateRight } from 'react-icons/fa6';

interface ErrorStateProps {
  onRetry: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ onRetry }) => {
  return (
    <VStack
      gap={3}
      h='clamp(180px, 30vh, 250px)'
      justify='center'
      align='center'
    >
      <Alert.Root status='error' borderRadius='md' variant='subtle'>
        <Alert.Indicator />
        <Text fontSize='sm'>{SEARCH_COPY.visualSummary.chart.error}</Text>
      </Alert.Root>
      <Button size='sm' onClick={onRetry} variant='outline' colorPalette='gray'>
        <Icon as={FaRotateRight} />
        {SEARCH_COPY.visualSummary.chart.retry}
      </Button>
    </VStack>
  );
};
