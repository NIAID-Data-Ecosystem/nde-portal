import {
  Button,
  Flex,
  FlexProps,
  Heading,
  HeadingProps,
  Stack,
  StackProps,
  Text,
  VStack,
} from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import NextLink from 'next/link';
import React from 'react';
import { PageContent } from 'src/components/page-container';

import ERROR_COPY from './error-copy.json';

interface Error {
  title?: string;
  message?: string;
  headingProps?: HeadingProps;
}

// Default error container.
export const Error: React.FC<Error & FlexProps> = ({
  children,
  message,
  headingProps,
  title,
  ...props
}) => {
  return (
    <PageContent
      alignItems='center'
      justifyContent='center'
      flex={1}
      {...props}
    >
      <Flex flexDirection='column' alignItems='center'>
        <Heading as='h2' my={4} color='inherit' {...headingProps}>
          {title || ERROR_COPY.error.title}
        </Heading>
        {message ? <Text color='inherit'>{message}</Text> : <></>}
        {children && (
          <Flex flex={1} w='100%'>
            {children}
          </Flex>
        )}
      </Flex>
    </PageContent>
  );
};

// Error call to action to redirect user. Always ends with a Back to Home button.
export const ErrorCTA: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  return (
    <Stack w='100%' flexWrap='wrap' flexDirection='row' gap={2}>
      {children}
      <Button size='md' variant='outline' asChild>
        <NextLink href='/'>{GLOBAL_COPY.actions.backToHome}</NextLink>
      </Button>
    </Stack>
  );
};

// Basic error message
export const ErrorMessage: React.FC<Error & StackProps> = ({
  children,
  message,
  headingProps,
  // The trailing spaces keep a gap before the message.
  title = `${ERROR_COPY.errorMessage.title}  `,
  ...props
}) => {
  return (
    <VStack
      px={2}
      bg='error.subtle'
      color='red.500'
      flex={1}
      alignItems='flex-start'
      gap={1}
      {...props}
    >
      <Text fontSize='sm' color='inherit'>
        <Text
          as='span'
          fontWeight='semibold'
          mr={1}
          color='inherit'
          fontSize='inherit'
        >
          {title}
        </Text>
        {message}
      </Text>
      {children && (
        <Flex flex={1} w='100%' fontSize='sm'>
          {children}
        </Flex>
      )}
    </VStack>
  );
};
