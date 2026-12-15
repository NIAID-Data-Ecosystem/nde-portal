import { Text, VStack } from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import React from 'react';
import { InfoLabel } from 'src/components/info-label';
import { Link } from 'src/components/link';
import METADATA_COPY from 'src/components/metadata/metadata-copy.json';
import { FormattedResource } from 'src/utils/api/types';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

interface DataUsageProps {
  loading: boolean;
  usageInfo?: FormattedResource['usageInfo'];
  type?: FormattedResource['@type'];
}

export const DataUsage: React.FC<DataUsageProps> = ({
  loading,
  type,
  usageInfo,
}) => {
  if (!loading && !usageInfo) {
    return <></>;
  }
  const usageAgreement = Array.isArray(usageInfo) ? usageInfo : [usageInfo];
  // If there are no usage agreements, don't render anything.
  if (!usageAgreement.some(ua => ua?.url || ua?.name) || !type) {
    return <></>;
  }
  const tooltipLabel = getSchemaDefinition('usageInfo', { type }) ?? '';

  return (
    <VStack align='start' gap={0.5}>
      <InfoLabel
        label={getSchemaLabel('usageInfo', { type, casing: 'title' }) as string}
        fontWeight='medium'
        tooltipProps={{ content: tooltipLabel }}
      />
      {usageAgreement.map((usageInfo, idx) => {
        if (!usageInfo?.url)
          return (
            <Text key={'ua' + idx}>
              {usageInfo?.name || METADATA_COPY.usageInfoFallback}
            </Text>
          );
        return (
          <Link key={'ua' + idx} href={usageInfo?.url} isExternal>
            {usageInfo?.name || METADATA_COPY.usageInfoFallback}
          </Link>
        );
      })}
    </VStack>
  );
};
