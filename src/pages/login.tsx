import {
  Box,
  Button,
  Card,
  Flex,
  Heading,
  HStack,
  Icon,
  Image,
  List,
  Spinner,
  Stack,
  Text,
} from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import LOGIN_COPY from 'configs/content/login.json';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import React from 'react';
import { FaCheck } from 'react-icons/fa6';
import { ProviderIcon } from 'src/components/auth/provider-icon';
import { Link } from 'src/components/link';
import { getPageSeoConfig, PageContainer } from 'src/components/page-container';
import { formatText } from 'src/components/rich-text';
import { useAuth } from 'src/hooks/useAuth';
import { getProviderLabel } from 'src/utils/auth/helpers';
import { ENABLE_AUTH } from 'src/utils/feature-flags';

const { ecosystemName } = GLOBAL_COPY.brand;

// Login button text for providers that don't say "Log In with <label>".
const PROVIDER_LOGIN_TEXT: Record<string, string | undefined> =
  LOGIN_COPY.providers.loginText;

const ListItemContent = ({ children }: { children: React.ReactNode }) => (
  <List.Item lineHeight='tall'>
    <List.Indicator>
      <Icon
        as={FaCheck}
        boxSize={4}
        mb={1}
        aria-hidden='true'
        color='niaid.500'
      />
    </List.Indicator>
    {children}
  </List.Item>
);

function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, loading, loginProviders, login } = useAuth();

  React.useEffect(() => {
    if (!loading && isAuthenticated) {
      const returnTo =
        typeof window !== 'undefined'
          ? sessionStorage.getItem('auth_return_to') || '/'
          : '/';
      router.replace(returnTo);
    }
  }, [isAuthenticated, loading, router]);

  // If auth is disabled via feature flag, redirect to home page
  React.useEffect(() => {
    if (!ENABLE_AUTH) {
      router.replace('/');
    }
  }, [router]);

  if (!ENABLE_AUTH) {
    return null;
  }

  return (
    <PageContainer meta={getPageSeoConfig('/login')} px={0} py={0}>
      <Flex
        minH={{ base: 'auto', lg: '80vh' }}
        flexDirection={{ base: 'column', lg: 'row' }}
      >
        <Flex
          flex='1'
          alignItems='center'
          justifyContent='center'
          flexDirection='column'
          px={{ base: 4, md: 10 }}
          py={{ base: 10, lg: 16 }}
          bg='#fff'
          position='relative'
          overflow='hidden'
        >
          <Image
            src='/assets/homepage/ecosystem-hero-nodes.png'
            alt=''
            aria-hidden='true'
            position='absolute'
            bottom={{ base: '-80%', lg: '-35%' }}
            left={{ base: '-10%', lg: '-5%' }}
            width={{ base: '1000px', lg: '1200px' }}
            transform='rotate(20deg)'
            opacity={0.25}
            pointerEvents='none'
            zIndex={0}
            maxWidth='unset'
          />
          <Heading
            as='h1'
            size='md'
            mb={4}
            color='text.heading'
            fontWeight='semibold'
            zIndex={1}
          >
            {LOGIN_COPY.header.heading}
          </Heading>
          <Card.Root
            variant='elevated'
            size='lg'
            w='100%'
            maxW={{ base: '500px', lg: '350px' }}
            p={{ base: 6, md: 8 }}
          >
            <Card.Body>
              {loading ? (
                // A status, so screen readers announce the wait.
                <Stack role='status' align='center' py={4}>
                  <Spinner color='niaid.500' />
                  <Text color='gray.500'>{LOGIN_COPY.providers.loading}</Text>
                </Stack>
              ) : (
                <Stack gap={3} maxW='260px' mx='auto'>
                  {loginProviders.map(provider => (
                    <Button
                      key={provider.id}
                      colorPalette='niaid'
                      variant='outline'
                      borderColor='gray.200'
                      size='lg'
                      h='auto'
                      minH={10}
                      py={2}
                      _hover={{
                        bg: 'niaid.50',
                        borderColor: 'niaid.300',
                      }}
                      onClick={() => login(provider.id)}
                    >
                      <ProviderIcon providerId={provider.id} />
                      <Stack as='span' gap={2} alignItems='center'>
                        <span>
                          {PROVIDER_LOGIN_TEXT[provider.id] ??
                            formatText(LOGIN_COPY.providers.loginButton, {
                              provider: provider.label,
                            })}
                        </span>
                        {provider.methodIcons && (
                          <HStack as='span' gap={2}>
                            {provider.methodIcons.map(methodId => (
                              // Labelled so the button's accessible name lists
                              // the sign-in methods shown.
                              <ProviderIcon
                                key={methodId}
                                providerId={methodId}
                                role='img'
                                aria-hidden={false}
                                aria-label={getProviderLabel(methodId)}
                              />
                            ))}
                          </HStack>
                        )}
                      </Stack>
                    </Button>
                  ))}
                </Stack>
              )}
            </Card.Body>
          </Card.Root>
        </Flex>

        <Flex
          width={{ base: '100%', lg: '46%' }}
          px={{ base: 4, md: 8, lg: 10 }}
          py={{ base: 8, lg: 14 }}
          bg='bg.alt'
          alignItems='center'
          fontSize='md'
        >
          <Box
            width='100%'
            maxWidth='540px'
            mx={{ base: 'auto', lg: 0 }}
            p={{ base: 6, md: 8 }}
            color='gray.600'
          >
            <Image
              src={LOGIN_COPY.about.logo.src}
              alt={formatText(LOGIN_COPY.about.logo.alt, { ecosystemName })}
              maxW='330px'
              w='100%'
              mb={8}
            />

            <Stack gap={6} fontSize='inherit' lineHeight='tall'>
              <Text>
                {formatText(LOGIN_COPY.about.intro, { ecosystemName })}
              </Text>
              <Text>{LOGIN_COPY.about.body}</Text>
            </Stack>

            <Heading
              as='h2'
              fontSize='md'
              mt={10}
              mb={4}
              color='text.heading'
              fontWeight='medium'
            >
              {LOGIN_COPY.about.benefits.heading}
            </Heading>

            <List.Root gap={3} pl={0} fontSize='inherit'>
              {LOGIN_COPY.about.benefits.items.map(item => (
                <ListItemContent key={item.id}>{item.label}</ListItemContent>
              ))}
            </List.Root>

            <Link
              asChild
              textDecoration='underline'
              display='inline-block'
              mt={5}
            >
              <NextLink href={LOGIN_COPY.about.cta.href}>
                {LOGIN_COPY.about.cta.label}
              </NextLink>
            </Link>
          </Box>
        </Flex>
      </Flex>
    </PageContainer>
  );
}

export default LoginPage;

export function getStaticProps() {
  return { props: {} };
}
