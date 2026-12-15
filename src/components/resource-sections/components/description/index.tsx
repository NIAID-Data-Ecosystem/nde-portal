import { Separator, Skeleton } from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import { DisplayHTMLContent } from 'src/components/html-content';
import { formatText } from 'src/components/rich-text';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';
import { getSchemaLabel } from 'src/utils/schema-definitions';

interface DescriptionSectionProps {
  description?: string | null;
  abstract?: string | null;
  loading: boolean;
  /** The record's `@type`. */
  type?: APIResourceType;
}

export const DescriptionSection: React.FC<DescriptionSectionProps> = ({
  description,
  abstract,
  loading,
  type,
}) => {
  if (!description && !abstract) {
    return null;
  }

  return (
    <Skeleton loading={loading} flex='1' lineHeight='tall' w='100%'>
      {(description || abstract) && (
        <>
          {/* Abstract text */}
          {abstract && (
            <>
              <DisplayHTMLContent
                content={
                  `**${formatText(RESOURCES_COPY.common.fieldLabel, {
                    label: getSchemaLabel('abstract', {
                      type,
                      casing: 'title',
                    }) as string,
                  })}** ${abstract}` || ''
                }
                overflow='auto'
              />
              <Separator my={2} />
            </>
          )}

          {/* Description text */}
          {description && (
            <DisplayHTMLContent content={description} overflow='auto' />
          )}
        </>
      )}
    </Skeleton>
  );
};
