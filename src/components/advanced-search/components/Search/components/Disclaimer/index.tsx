import { Button, Flex, Icon, Presence, Text } from '@chakra-ui/react';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import React, { useEffect, useState } from 'react';
import { FaTriangleExclamation } from 'react-icons/fa6';
import { useLocalStorage } from 'usehooks-ts';

import { useAdvancedSearchContext } from '../AdvancedSearchFormContext';

export const Disclaimer = () => {
  const { selectedSearchType } = useAdvancedSearchContext();
  const [isMinimized, setIsMinimized] = useLocalStorage(
    'query-disclaimer-minimize',
    false,
  );

  const [isMounted, setIsMounted] = useState(false); // local storage for SSR.

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <Flex
      visibility={selectedSearchType?.additionalInfo ? 'visible' : 'hidden'}
      w='100%'
      justifyContent='flex-end'
      alignItems='center'
      px={2}
      mt={1}
    >
      {isMounted ? (
        <Flex bg='warning.subtle' alignItems='center'>
          <Button
            size='sm'
            variant='ghost'
            onClick={() => setIsMinimized(!isMinimized)}
            px={2}
            position='unset'
            bg={isMinimized ? 'warning' : 'warning.subtle'}
            borderColor='warning'
            color='text.heading'
            _hover={{ bg: 'warning.subtle' }}
            _active={{ boxShadow: 'none' }}
            _focus={{ boxShadow: 'none' }}
          >
            <Flex mx={1}>
              <Icon as={FaTriangleExclamation} color='inherit' />
            </Flex>
            {isMinimized && (
              <Text fontSize='sm' color='inherit'>
                {ADVANCED_SEARCH_COPY.addTerms.disclaimer.show}
              </Text>
            )}
          </Button>
          <Presence
            present={!isMinimized && !!selectedSearchType?.additionalInfo}
            animationName={{
              _open: 'slide-from-bottom, fade-in',
              _closed: 'slide-to-bottom, fade-out',
            }}
            animationDuration='moderate'
          >
            <Flex
              display={isMinimized ? 'none' : 'flex'}
              alignItems='center'
              justifyContent='flex-end'
            >
              <Text fontStyle='italic' fontWeight='light' fontSize='sm'>
                {selectedSearchType.additionalInfo}
              </Text>
              <Button
                variant='ghost'
                onClick={() => setIsMinimized(true)}
                size='sm'
                textDecoration='underline'
                px={2}
                mx={1}
                position='unset'
                _hover={{ bg: 'warning' }}
                _active={{ bg: 'warning', boxShadow: 'none' }}
              >
                {ADVANCED_SEARCH_COPY.addTerms.disclaimer.dismiss}
              </Button>
            </Flex>
          </Presence>
        </Flex>
      ) : (
        <></>
      )}
    </Flex>
  );
};
