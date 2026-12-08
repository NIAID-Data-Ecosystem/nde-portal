/**
 * A single user preference toggle and the mapping from toggle keys to API
 * preference fields. The copy is in settings-copy.json.
 */

import {
  Box,
  Heading,
  HStack,
  Link,
  Switch,
  Text,
  VStack,
} from '@chakra-ui/react';
import { ReactNode } from 'react';
import { RichText } from 'src/components/rich-text';
import { UserAccount, UserPreferencesKeys } from 'src/hooks/useUserData/types';

import SETTINGS_COPY from './settings-copy.json';

// Shown above the email toggles when the account has no email on record. ORCID
// accounts get a variant pointing them to their ORCID email visibility settings.
const MISSING_ORCID_EMAIL_ALERT = (
  <RichText
    text={SETTINGS_COPY.emailRequired.missingOrcidEmail}
    components={{
      setting: <Text as='span' fontWeight='bold' color='inherit' />,
    }}
    renderLink={(href, children) => (
      <Link href={href} textDecoration='underline'>
        {children}
      </Link>
    )}
  />
);

/** Links in the toggle descriptions, styled as they were before the copy moved. */
export const renderToggleDescriptionLink = (
  href: string,
  children: ReactNode,
) => (
  <Link color='blue.600' textDecoration='underline' href={href}>
    {children}
  </Link>
);

export type ToggleKey =
  | 'emailUpdates'
  | 'feedbackTesting'
  | 'betaFeatures'
  | 'aiSearch';

// Map UI toggle keys to API preference fields
export const TOGGLE_TO_PREF: Record<ToggleKey, UserPreferencesKeys> = {
  emailUpdates: 'contact_preference',
  feedbackTesting: 'feedback_preference',
  betaFeatures: 'beta',
  aiSearch: 'ai_toggle_preference',
};

// Toggles that send the user emails, so they need an email on the record.
export const EMAIL_TOGGLE_KEYS: ToggleKey[] = [
  'emailUpdates',
  'feedbackTesting',
  'betaFeatures',
];

// The email toggles require an email on the record. When one is missing they
// are disabled and an explanatory alert is shown — ORCID accounts get a
// variant pointing them to their ORCID email visibility settings.
//
// `account` is null until the profile loads, and stays null if it fails to
// load. The email is unknown rather than missing then, so the toggles stay
// disabled but there's no alert claiming the account has no email.
export const getEmailToggleState = (account: UserAccount | null) => {
  const hasEmail = Boolean(account?.email);
  // NIH Login users who signed in through ORCID have idp 'orcid'.
  const isOrcid =
    account?.oauth_provider?.toUpperCase() === 'ORCID' ||
    account?.idp === 'orcid';

  const alert: ReactNode =
    !account || hasEmail
      ? undefined
      : isOrcid
      ? MISSING_ORCID_EMAIL_ALERT
      : SETTINGS_COPY.emailRequired.missingEmail;

  return { hasEmail, alert, isDisabled: !hasEmail };
};

/** Explains why some settings are unavailable. */
export function SettingAlert({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) {
  return (
    <Box
      id={id}
      bg='orange.50'
      border='1px'
      borderColor='orange.200'
      borderRadius='md'
      px={3}
      py={2}
      mt={2}
      w='full'
    >
      <Text fontSize='sm' color='orange.800' lineHeight='short'>
        {children}
      </Text>
    </Box>
  );
}

export function SettingToggle({
  label,
  description,
  isChecked,
  onChange,
  isDisabled,
  describedBy,
}: {
  label: string;
  description: ReactNode;
  isChecked: boolean;
  onChange: (checked: boolean) => void;
  isDisabled?: boolean;
  /** Id of an element explaining the toggle, e.g. why it's disabled. */
  describedBy?: string;
}) {
  return (
    <HStack justifyContent='space-between' alignItems='start' py={4} w='full'>
      <VStack alignItems='start' gap={1} flex={1}>
        <Heading as='h3' fontSize='md' fontWeight='medium'>
          {label}
        </Heading>

        <Text fontSize='sm'>{description}</Text>
      </VStack>
      <Switch.Root
        colorPalette='primary'
        checked={isChecked}
        onCheckedChange={e => onChange(e.checked)}
        disabled={isDisabled}
      >
        {/* On the input, not Switch.Root: the root renders the wrapping
            <label>, so ARIA there doesn't reach the control. */}
        <Switch.HiddenInput aria-label={label} aria-describedby={describedBy} />
        <Switch.Control>
          <Switch.Thumb />
        </Switch.Control>
      </Switch.Root>
    </HStack>
  );
}
