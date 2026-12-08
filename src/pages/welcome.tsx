/**
 * Welcome Page, shown to signed-in users until they complete onboarding
 * (`onboarding_complete` on their profile). Protected route requiring
 * authentication.
 */

import {
  Box,
  Heading,
  Icon,
  IconProps,
  List,
  Text,
  VStack,
} from '@chakra-ui/react';
import WELCOME_COPY from 'configs/content/welcome.json';
import { useRouter } from 'next/router';
import { ReactNode, useEffect } from 'react';
import { FaCircle, FaRegBookmark } from 'react-icons/fa6';
import { ProviderIcon } from 'src/components/auth/provider-icon';
import { withAuth } from 'src/components/auth/withAuth';
import { getPageSeoConfig, PageContainer } from 'src/components/page-container';
import { RichText } from 'src/components/rich-text';
import {
  PreferencesForm,
  PreferencesFormSection,
  SettingsSection,
} from 'src/components/settings';
import { useSignInMethod } from 'src/hooks/useSignInMethod';
import { useUserData } from 'src/hooks/useUserData';
import { UserPreferences } from 'src/hooks/useUserData/types';
import { WELCOME_PATH } from 'src/hooks/useUserData/useWelcomeRedirect';
import { ENABLE_AUTH, SHOW_WELCOME_PAGE } from 'src/utils/feature-flags';

const IS_WELCOME_ENABLED = SHOW_WELCOME_PAGE && ENABLE_AUTH;
const AUTH_RETURN_TO_KEY = 'auth_return_to';

const SemiBold = ({ children }: { children: ReactNode }) => (
  <Text as='span' fontWeight='semibold'>
    {children}
  </Text>
);

const BookmarkIcon = (props: IconProps) => (
  <Icon
    as={FaRegBookmark}
    aria-hidden='true'
    verticalAlign='-0.15em'
    strokeWidth='20'
    {...props}
  />
);

// Inline components the copy's tags map to.
const TIP_COMPONENTS = {
  bookmark: <BookmarkIcon />,
  saveButton: (chunks: ReactNode) => (
    <Text as='span' fontWeight='semibold' whiteSpace='nowrap'>
      <BookmarkIcon stroke='currentColor' /> {chunks}
    </Text>
  ),
  menuItem: (chunks: ReactNode) => <SemiBold>{chunks}</SemiBold>,
};

const TOGGLE_SECTIONS: PreferencesFormSection[] = [
  {
    title: WELCOME_COPY.preferences.heading,
    subtitle: (
      <RichText
        text={WELCOME_COPY.preferences.subtitle}
        components={{ menuItem: TIP_COMPONENTS.menuItem }}
      />
    ),
    toggleKeys: ['emailUpdates', 'feedbackTesting', 'betaFeatures'],
  },
];

// Email updates and Feedback and testing are opted in by default (unless the
// account has no email, which turns off all the email toggles).
const DEFAULT_WELCOME_PREFERENCES: Partial<UserPreferences> = {
  contact_preference: true,
  feedback_preference: true,
  beta: false,
};

const BulletItem = ({ children }: { children: ReactNode }) => (
  <List.Item>
    <List.Indicator as={FaCircle} boxSize={1} aria-hidden='true' />
    {children}
  </List.Item>
);

const WelcomePage = () => {
  const router = useRouter();
  const { onboardingComplete } = useUserData();
  const {
    id: methodId,
    label: methodLabel,
    isReady: showProvider,
  } = useSignInMethod();

  // If the page is disabled via feature flag, redirect to home page
  useEffect(() => {
    if (!IS_WELCOME_ENABLED) router.replace('/');
  }, [router]);

  // Return the user to where they started the sign-up flow.
  const handleSaved = () => {
    const returnTo = sessionStorage.getItem(AUTH_RETURN_TO_KEY);
    sessionStorage.removeItem(AUTH_RETURN_TO_KEY);
    router.replace(returnTo && returnTo !== WELCOME_PATH ? returnTo : '/');
  };

  if (!IS_WELCOME_ENABLED) return null;

  return (
    <PageContainer meta={getPageSeoConfig('/welcome')} px={0} py={0}>
      <Box
        maxW='2xl'
        mx='auto'
        my={{ base: 6, md: 12 }}
        px={{ base: 4, md: 0 }}
      >
        {/* Header */}
        <VStack alignItems='start' mb={6}>
          <Heading as='h1' size='xl' fontWeight='bold'>
            {WELCOME_COPY.header.heading}
          </Heading>
          {showProvider && (
            <Text fontSize='md'>
              <RichText
                text={WELCOME_COPY.header.provider}
                values={{ provider: methodLabel }}
                components={{
                  providerIcon: (
                    <ProviderIcon
                      providerId={methodId}
                      verticalAlign='-0.25em'
                    />
                  ),
                }}
              />
            </Text>
          )}

          {/* Saved items guidance */}
          <SettingsSection title={WELCOME_COPY.savedItems.heading}>
            <List.Root as='ul' pl={0} gap={2}>
              {WELCOME_COPY.savedItems.tips.map(tip => (
                <BulletItem key={tip.id}>
                  <RichText text={tip.body} components={TIP_COMPONENTS} />
                </BulletItem>
              ))}
            </List.Root>
          </SettingsSection>

          {/* Communication preferences */}
          <PreferencesForm
            sections={TOGGLE_SECTIONS}
            // Users who've already onboarded see their saved choices; first-time
            // users start from the opt-in defaults.
            initialValues={
              onboardingComplete === true
                ? undefined
                : DEFAULT_WELCOME_PREFERENCES
            }
            saveOptions={{ completeOnboarding: true }}
            // Saving also completes onboarding, so it's meaningful unchanged.
            allowUnchangedSave
            onSaved={handleSaved}
          />
        </VStack>
      </Box>
    </PageContainer>
  );
};

// Wrap with auth protection - shows login prompt if not authenticated
export default withAuth(WelcomePage);
