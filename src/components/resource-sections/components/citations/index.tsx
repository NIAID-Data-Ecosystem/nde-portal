import { Text } from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import { Link } from 'src/components/link';
import { formatText } from 'src/components/rich-text';
import { FormattedResource } from 'src/utils/api/types';
import { shouldAppendPunctuation } from 'src/utils/helpers/authors';

import { getCitationComponents, getCitationLabel } from './helpers';

const COPY = RESOURCES_COPY.overview.citations;

interface ResourceCitationsProps {
  citations?: FormattedResource['citation'];
}

const ResourceCitations = ({ citations }: ResourceCitationsProps) => {
  if (!citations) return <></>;

  return (
    <>
      {citations.map((citation, idx) => {
        const citationComponents = getCitationComponents(citation)
          .map(component => {
            // If the component is an object (journal details), format it into a string
            if (component && typeof component === 'object') {
              const { key, name, volumeNumber, issueNumber, pagination } =
                component;
              return (
                <span key={key} style={{ fontStyle: 'italic' }}>
                  {shouldAppendPunctuation(
                    `${name}${volumeNumber ? `, ${volumeNumber}` : ''}${
                      issueNumber ? `(${issueNumber})` : ''
                    }${pagination ? `: ${pagination}` : ''}`,
                  )}
                </span>
              );
            }
            if (component && typeof component === 'string') {
              return shouldAppendPunctuation(component);
            }
            return component;
          })
          .filter(Boolean);
        return (
          <Text
            key={idx}
            bg={idx % 2 ? 'niaid.50' : 'transparent'}
            lineHeight='tall'
            fontSize='inherit'
            px={2}
            py={citations.length > 1 ? 2 : 0}
          >
            {citationComponents?.map((component, index) => (
              <span key={index}>
                {component}
                {index < citationComponents.length - 1 ? ' ' : ''}
              </span>
            ))}
            {citationComponents.length > 0 && <br />}
            {citation.abstract && (
              <>
                <strong>
                  {formatText(COPY.fieldLabel, {
                    label: getCitationLabel('abstract'),
                  })}
                </strong>{' '}
                {citation.abstract}
                <br />
              </>
            )}
            {citation.description && (
              <>
                <strong>
                  {formatText(COPY.fieldLabel, {
                    label: getCitationLabel('description'),
                  })}
                </strong>{' '}
                {citation.description}
                <br />
              </>
            )}
            {citation.url && (
              <>
                {COPY.availableFrom}{' '}
                <Link href={citation.url} isExternal>
                  {citation.url}
                </Link>
              </>
            )}
          </Text>
        );
      })}
    </>
  );
};

export default ResourceCitations;
