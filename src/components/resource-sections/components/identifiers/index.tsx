import { HStack, Skeleton, Text, VStack } from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import { CreativeWorkStatus } from 'src/components/badges';
import { CopyIconButton } from 'src/components/copy-button';
import { formatText } from 'src/components/rich-text';
import { FormattedResource } from 'src/utils/api/types';
import { getSchemaLabel } from 'src/utils/schema-definitions';

const COPY = RESOURCES_COPY.identifiers;

interface IdentifiersProps {
  loading: boolean;
  id?: FormattedResource['id'];
  doi?: FormattedResource['doi'];
  nctid?: FormattedResource['nctid'];
  type?: FormattedResource['@type'];
  creativeWorkStatus?: FormattedResource['creativeWorkStatus'];
}

const Identifiers = ({
  loading,
  id,
  doi,
  nctid,
  type,
  creativeWorkStatus,
}: IdentifiersProps) => {
  const isRetiredResourceCatalog =
    type === 'ResourceCatalog' && creativeWorkStatus === 'Retired';

  if (!loading && !id && !nctid && !doi && !isRetiredResourceCatalog) {
    return null;
  }

  return (
    <Skeleton loading={loading} px={[4, 6]}>
      <VStack
        alignItems='flex-start'
        lineHeight='shorter'
        gap={0.25}
        fontSize='sm'
      >
        {id && <IdWithCopyButton id={id} label={COPY.resourceId} />}

        {nctid && (
          <IdWithCopyButton
            id={nctid}
            label={getSchemaLabel('nctid', { type, casing: 'title' }) as string}
          />
        )}

        {doi && (
          <IdWithCopyButton
            id={doi}
            label={getSchemaLabel('doi', { type, casing: 'title' }) as string}
          />
        )}

        {/* Retired badge for ResourceCatalog records that have been retired. */}
        {isRetiredResourceCatalog && (
          <CreativeWorkStatus
            creativeWorkStatus={creativeWorkStatus}
            type={type}
            mt={1}
          />
        )}
      </VStack>
    </Skeleton>
  );
};

const IdWithCopyButton = ({ id, label }: { id: string; label: string }) => {
  return (
    <HStack flexWrap='wrap' gap={1} alignItems='baseline'>
      <Text fontWeight='medium' whiteSpace='nowrap'>
        {label}:
      </Text>
      <HStack gap={1} alignItems='baseline'>
        <Text wordBreak='break-all'>{id}</Text>
        <CopyIconButton
          textToCopy={id}
          buttonText={formatText(COPY.copyLabel, { label })}
          copiedText={formatText(COPY.copiedLabel, { label })}
          buttonProps={{
            size: '2xs',
            flexShrink: 0,
          }}
        />
      </HStack>
    </HStack>
  );
};

export default Identifiers;
