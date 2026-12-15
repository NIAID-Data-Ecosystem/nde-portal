import { Image, Text, VStack } from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import React from 'react';
import { InfoLabel } from 'src/components/info-label';
import { Link } from 'src/components/link';
import { FormattedResource } from 'src/utils/api/types';
import { formatLicense } from 'src/utils/helpers';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

interface LicenseProps {
  loading: boolean;
  license?: FormattedResource['license'];
  type?: FormattedResource['@type'];
}

export const License: React.FC<LicenseProps> = ({ loading, license, type }) => {
  if (!loading && !(license && type)) {
    return <></>;
  }
  const licenseInfo = license ? formatLicense(license) : null;

  return (
    <VStack align='start' gap={0.5}>
      <InfoLabel
        label={getSchemaLabel('license', { type, casing: 'title' }) as string}
        tooltipProps={{
          content: getSchemaDefinition('license', { type }) ?? '',
        }}
        fontWeight='medium'
      />

      {licenseInfo?.img && (
        <Image
          src={licenseInfo.img}
          // Decorative: the license link or text below names the license.
          alt=''
          width='auto'
          height={7}
          mb={0.5}
        />
      )}
      {licenseInfo?.url ? (
        <Link href={licenseInfo.url} isExternal>
          {licenseInfo?.title}
        </Link>
      ) : (
        <Text>{licenseInfo?.title}</Text>
      )}
    </VStack>
  );
};
