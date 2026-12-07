import {
  Heading,
  StackProps,
  StackSeparator,
  Text,
  VStack,
} from '@chakra-ui/react';
import { ReactNode } from 'react';

export interface SettingsSectionProps extends Omit<StackProps, 'title'> {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
}

/** Heading + optional subtitle + content, with consistent spacing. */
export function SettingsSection({
  title,
  subtitle,
  children,
  ...stackProps
}: SettingsSectionProps) {
  return (
    <>
      <Heading as='h2' size='md' fontWeight='semibold' mb={subtitle ? 1 : 2}>
        {title}
      </Heading>
      {subtitle && (
        <Text fontSize='sm' mb={2}>
          {subtitle}
        </Text>
      )}
      <VStack
        alignItems='start'
        gap={0}
        w='full'
        mb={8}
        separator={<StackSeparator />}
        {...stackProps}
      >
        {children}
      </VStack>
    </>
  );
}
