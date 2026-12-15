import {
  Box,
  Heading,
  HeadingProps,
  Skeleton,
  SkeletonProps,
  Stack,
  Text,
} from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import React from 'react';
import {
  AccessibleForFree,
  ConditionsOfAccess,
  HasAPI,
  HasDownload,
} from 'src/components/badges';
import { Link, LinkProps } from 'src/components/link';
import { FormattedResource } from 'src/utils/api/types';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

import { AssociatedDocumentation } from './components/associated-documentation';
import { CreditText } from './components/credit-text';
import { DataAccess } from './components/data-access';
import { License } from './components/license';
import { DataUsage } from './components/usage';

export const LinkToSourcePage = ({
  children,
  href,
  loading,
}: WrapperProps & { href: LinkProps['href'] }) => {
  return (
    <Wrapper loading={loading}>
      <Link href={href}>
        <Text color='inherit'>{children}</Text>
      </Link>
    </Wrapper>
  );
};

interface ExternalProps extends Omit<WrapperProps, 'children'> {
  data?: FormattedResource;
}
export const ExternalAccess = ({ data, loading, ...props }: ExternalProps) => {
  return (
    <>
      {/* Source + data access info. */}
      <Wrapper
        loading={loading}
        label={RESOURCES_COPY.sidebar.resourceAccess.heading}
        {...props}
      >
        {(data?.isAccessibleForFree === true ||
          data?.isAccessibleForFree === false ||
          data?.conditionsOfAccess) && (
          <Stack flexWrap='wrap' flexDirection='row'>
            <AccessibleForFree
              isAccessibleForFree={data?.isAccessibleForFree}
              type={data?.['@type']}
            />
            <ConditionsOfAccess
              type={data?.['@type']}
              conditionsOfAccess={data?.conditionsOfAccess}
            />

            {data?.hasAPI !== undefined && data?.hasAPI !== null && (
              <HasAPI type={data?.['@type']} hasAPI={data?.hasAPI} />
            )}
            {data?.hasDownload && (
              <HasDownload
                type={data?.['@type']}
                hasDownload={data?.hasDownload}
              />
            )}
          </Stack>
        )}
        <DataAccess
          loading={loading}
          includedInDataCatalog={data?.includedInDataCatalog}
          url={data?.url}
          recordType={data?.['@type']}
          creativeWorkStatus={data?.creativeWorkStatus}
          submittingDataUrl={data?.publishingPrinciples}
        />
      </Wrapper>
    </>
  );
};

export const UsageInfo = ({
  data,
  loading,
}: {
  loading: boolean;
  data?: FormattedResource;
}) => {
  return (
    <>
      <Box bg='secondary.50'>
        {/* License, usage agreement */}
        {(data?.creditText ||
          data?.usageInfo ||
          data?.license ||
          data?.mainEntityOfPage ||
          data?.codeRepository) && (
          <Wrapper
            loading={loading}
            label={RESOURCES_COPY.sidebar.usage.heading}
            bg='secondary.50'
          >
            <>
              <DataUsage
                loading={loading}
                type={data?.['@type']}
                usageInfo={data?.usageInfo}
              />
              <License
                loading={loading}
                type={data?.['@type']}
                license={data?.license}
              />
              <CreditText
                label={
                  getSchemaLabel('creditText', {
                    type: data?.['@type'],
                    casing: 'title',
                  }) as string
                }
                data={data}
                tooltipLabel={getSchemaDefinition('creditText', {
                  type: data?.['@type'],
                })}
              />
              {/* Reference documents and code repositories */}
              {(data?.mainEntityOfPage || data?.codeRepository) && (
                <AssociatedDocumentation
                  loading={loading}
                  type={data?.['@type']}
                  mainEntityOfPage={data?.mainEntityOfPage}
                  codeRepository={data?.codeRepository}
                />
              )}
            </>
          </Wrapper>
        )}
      </Box>
    </>
  );
};

interface WrapperProps extends SkeletonProps {
  label?: string;
  loading: boolean;
  children: React.ReactNode;
  headingProps?: HeadingProps;
}

export const Wrapper = ({
  label,
  loading,
  children,
  headingProps,
  ...props
}: WrapperProps) => (
  <Skeleton loading={!!loading} fontSize='sm' flex={1} {...props}>
    {label && (
      <Heading
        as='h2'
        size={{ base: 'xs', md: 'sm' }}
        px={{ base: 4, md: 6 }}
        pt={{ base: 2, md: 4 }}
        pb={{ base: 1, md: 2 }}
        fontWeight='semibold'
        letterSpacing='wide'
        {...headingProps}
      >
        {label}
      </Heading>
    )}
    <Stack
      p={{ base: 4, md: 6 }}
      pt={{ base: 2, md: label ? 0 : 6 }}
      gap={{ base: 2, md: 4 }}
      lineHeight='moderate'
    >
      {children}
    </Stack>
  </Skeleton>
);
