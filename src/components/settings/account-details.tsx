/**
 * Read-only summary of the signed-in account for the Settings page: its email
 * (or that it has none) and how the user signs in.
 */

import { chakra, HStack, Skeleton } from '@chakra-ui/react';
import SETTINGS_COPY from 'configs/content/settings.json';
import { ReactNode } from 'react';
import { ProviderIcon } from 'src/components/auth/provider-icon';
import { useAuth } from 'src/hooks/useAuth';
import { useSignInMethod } from 'src/hooks/useSignInMethod';
import { useUserData } from 'src/hooks/useUserData';

import { SettingsSection } from './settings-section';

const COPY = SETTINGS_COPY.accountDetails;

interface AccountDetailProps {
  label: string;
  isLoading: boolean;
  /** Placeholder width while loading, roughly that of the expected value. */
  skeletonWidth: string;
  children: ReactNode;
}

/** One label/value pair, laid out like a settings toggle row. */
function AccountDetail({
  label,
  isLoading,
  skeletonWidth,
  children,
}: AccountDetailProps) {
  return (
    <chakra.div py={4} w='full'>
      <chakra.dt fontWeight='medium'>{label}</chakra.dt>
      <chakra.dd fontSize='sm' mt={1} overflowWrap='anywhere'>
        {isLoading ? (
          // Inline, so it sits in a line of text and the row keeps the height
          // it will have once the value loads.
          <Skeleton
            display='inline-block'
            verticalAlign='middle'
            h='1.25em'
            w={skeletonWidth}
            maxW='full'
          />
        ) : (
          children
        )}
      </chakra.dd>
    </chakra.div>
  );
}

export function AccountDetails() {
  const { user } = useAuth();
  const { account, hasLoadedProfile } = useUserData();
  const method = useSignInMethod();

  // The profile's email is the one the email settings check, so prefer it,
  // even when it's empty, to agree with their "no email on record" alert. Fall
  // back to the session's email only if the profile failed to load.
  const email = account ? account.email : user?.email;

  const showMethod = method.isReady || !hasLoadedProfile;

  return (
    // The section's stack is the <dl>, so its separators fall between the
    // details. A plain <div> separator is allowed there (axe flattens them).
    <SettingsSection
      title={COPY.heading}
      mb={4}
      as='dl'
      aria-busy={!hasLoadedProfile}
    >
      <AccountDetail
        label={COPY.email.label}
        // Whether there's an email is only known once the profile loads.
        isLoading={!hasLoadedProfile}
        skeletonWidth='14rem'
      >
        {email || COPY.email.empty}
      </AccountDetail>
      {showMethod && (
        <AccountDetail
          label={COPY.signInMethod.label}
          isLoading={!method.isReady}
          skeletonWidth='7rem'
        >
          <HStack as='span' gap={2}>
            <ProviderIcon providerId={method.id} boxSize={4} />
            <span>{method.label}</span>
          </HStack>
        </AccountDetail>
      )}
    </SettingsSection>
  );
}
