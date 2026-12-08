import { Skeleton, SkeletonProps } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import React from 'react';
import { ErrorMessage } from 'src/components/error';

import { SectionDescription, SectionTitle } from '../layouts/section';

interface ChartWrapperProps {
  children?: React.ReactNode;
  title?: string;
  description?: string | React.ReactNode;
  skeletonProps?: SkeletonProps;
  loading: boolean;
  error: Error | null;
}
export const ChartWrapper = ({
  children,
  title,
  description,
  skeletonProps,
  loading,
  error,
}: ChartWrapperProps) => {
  return (
    <>
      {/* Title and description */}
      {title && <SectionTitle as='h4'>{title}</SectionTitle>}
      {description &&
        (typeof description === 'string' ? (
          <SectionDescription>{description}</SectionDescription>
        ) : (
          description
        ))}
      {/* Skeleton loader */}
      <Skeleton
        role='status'
        width='100%'
        height='100%'
        loading={!!loading}
        py={4}
        {...skeletonProps}
      >
        {/* The fetchers' messages are developer-facing, so always show the server-error message. */}
        {error && (
          <ErrorMessage message={GLOBAL_COPY.status.serverError} my={4} />
        )}
        {children}
      </Skeleton>
    </>
  );
};
