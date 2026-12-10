import {
  Box,
  Collapsible,
  Flex,
  Heading,
  Icon,
  IconProps,
  List,
  Text,
} from '@chakra-ui/react';
import {
  FaCircleExclamation,
  FaCircleInfo,
  FaCircleXmark,
} from 'react-icons/fa6';
import { QueryStringError } from 'src/components/error/types';

import ERROR_BANNER_COPY from './error-banner-copy.json';

interface EditableQueryTextProps {
  errors: QueryStringError[];
  setErrors: React.Dispatch<React.SetStateAction<QueryStringError[]>>;
}

type ErrorType = 'error' | 'warning' | 'info';

export const StatusIcon = ({
  status,
  props,
}: {
  status: ErrorType;
  props: IconProps;
}) => {
  if (status === 'error') {
    return <Icon as={FaCircleXmark} color={status} {...props} />;
  } else if (status === 'warning') {
    return <Icon as={FaCircleExclamation} color={status} {...props} />;
  } else if (status === 'info') {
    return <Icon as={FaCircleInfo} color={status} {...props} />;
  }
  return <></>;
};

export const MessageBlock = ({
  status,
  statusItems,
}: {
  statusItems: QueryStringError[];
  status: ErrorType;
}) => {
  const heading =
    status === 'error'
      ? ERROR_BANNER_COPY.headings.error
      : status === 'info'
      ? ERROR_BANNER_COPY.headings.info
      : ERROR_BANNER_COPY.headings.warning;

  return (
    <Flex
      bg={`${status}.subtle`}
      borderLeft='5px solid'
      borderLeftColor={status}
      p={2}
      my={2}
    >
      <Box>
        <Flex mx={4} alignItems='center'>
          <Heading as='h5' size='sm' color={status}>
            {heading}
          </Heading>
        </Flex>
        <List.Root as='ul' py={1}>
          {statusItems.map((statusItem, index) => {
            return (
              <List.Item key={index} display='flex' p={1}>
                <List.Indicator as={FaCircleXmark} color={status} />
                <Box>
                  {statusItem.title && (
                    <Heading
                      as='h6'
                      fontSize='sm'
                      fontWeight='medium'
                      color='text.heading'
                    >
                      {statusItem.title}
                    </Heading>
                  )}
                  <Text fontSize='sm'>{statusItem.message}</Text>
                </Box>
              </List.Item>
            );
          })}
        </List.Root>
      </Box>
    </Flex>
  );
};

export const ErrorBanner = ({ errors: allErrors }: EditableQueryTextProps) => {
  const warnings = allErrors.filter(error => error.type === 'warning');
  const errors = allErrors.filter(error => error.type === 'error');
  return (
    <Collapsible.Root open={!!allErrors.length}>
      <Collapsible.Content>
        {errors.length > 0 && (
          <MessageBlock status='error' statusItems={errors} />
        )}
        {/* only display warning if no errors */}
        {!errors.length && warnings.length > 0 && (
          <MessageBlock status='warning' statusItems={warnings} />
        )}
      </Collapsible.Content>
    </Collapsible.Root>
  );
};
