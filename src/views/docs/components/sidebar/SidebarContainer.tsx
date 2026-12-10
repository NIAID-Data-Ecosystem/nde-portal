import {
  Box,
  BoxProps,
  Button,
  Flex,
  Icon,
  Text,
  useDisclosure,
} from '@chakra-ui/react';
import KNOWLEDGE_CENTER_COPY from 'configs/content/knowledge-center.json';
import { FaAnglesLeft, FaAnglesRight } from 'react-icons/fa6';
import { ScrollContainer } from 'src/components/scroll-container';

interface SidebarContainerProps extends BoxProps {
  children: React.ReactNode;
}

export const SidebarContainer = ({
  children,
  bg,
  ...props
}: SidebarContainerProps) => {
  const { open, onOpen, onClose } = useDisclosure({ defaultOpen: true });

  return (
    <>
      {!open && (
        <Button
          aria-label={KNOWLEDGE_CENTER_COPY.sidebar.showMenuAriaLabel}
          onClick={onOpen}
          colorPalette='gray'
          bg={bg || 'white'}
          variant='ghost'
          borderRight='1px solid'
          borderColor='gray.200'
          borderRadius='none'
          p={4}
          display='flex'
          alignItems='flex-start'
          height='auto'
        >
          <Icon as={FaAnglesRight} position='sticky' top={4} />
        </Button>
      )}
      <Box
        className='content'
        bg={bg || 'white'}
        borderRight='1px solid'
        borderColor='gray.100'
        w={open ? '350px' : '0px'}
        transform={open ? 'translateX(0)' : 'translateX(-100%)'}
        maxW='400px'
        transitionDuration='fast'
        transitionProperty='width, transform'
        transitionTimingFunction='ease'
        {...props}
      >
        <Box position='sticky' top='0px' w='100%' h='100vh'>
          <Flex
            h='100%'
            flexDirection='column'
            overflow={open ? 'visible' : 'hidden'}
          >
            <Button
              onClick={onClose}
              colorPalette='gray'
              variant='ghost'
              borderRadius='none'
              display='flex'
              alignItems='center'
              gap={2}
            >
              <Icon as={FaAnglesLeft} />
              <Text fontSize='sm' fontWeight='semibold'>
                {KNOWLEDGE_CENTER_COPY.sidebar.hideMenuLabel}
              </Text>
            </Button>
            <ScrollContainer
              as='aside'
              h='100%'
              borderY='1px solid'
              borderColor='gray.200'
              pb={4}
              pr={3}
            >
              {children}
            </ScrollContainer>
          </Flex>
        </Box>
      </Box>
    </>
  );
};
