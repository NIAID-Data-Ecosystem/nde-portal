import { Flex, Spinner, Text, VisuallyHidden } from '@chakra-ui/react';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import SITE_CONFIG from 'configs/site.config.json';
import { RichText } from 'src/components/rich-text';
import Tooltip from 'src/components/tooltip';

import { CountsType } from '../types';

/**
 * Retrieves the tooltip label for the count type.
 * @param type - The count type to retrieve the label for.
 * @returns - The tooltip label for the specified count type.
 *
 */
export const getTooltipContentByCountType = (type: keyof CountsType) => {
  if (type === 'termCount') {
    return (
      <RichText
        text={ONTOLOGY_BROWSER_COPY.tree.columns.termCount.tooltip}
        values={{ portalName: SITE_CONFIG.site.name }}
      />
    );
  } else if (type === 'termAndChildrenCount') {
    return (
      <RichText
        text={ONTOLOGY_BROWSER_COPY.tree.columns.termAndChildrenCount.tooltip}
        values={{ portalName: SITE_CONFIG.site.name }}
      />
    );
  }
};

/*
Width of each count column below `md`. Rows stack there (term on one line,
counts on the next), so the columns get a fixed width that the header labels in
`tree-headers.tsx` share, which keeps the two right-aligned rows in line. From
`md` up the v2 min/max widths apply instead.
*/
export const COUNT_COLUMN_WIDTH = { base: '88px', md: 'auto' };

export const OntologyBrowserCountTag = ({
  children,
  hasError,
  loading,
  tooltipLabel,
}: {
  children: React.ReactNode;
  // The count couldn't be loaded. Shown as such, not as 0.
  hasError?: boolean;
  loading?: boolean;
  tooltipLabel: React.ReactNode;
}) => {
  return (
    <Flex w={COUNT_COLUMN_WIDTH} minW={{ md: 120 }} maxW={{ md: 130 }}>
      <Tooltip
        content={
          hasError ? ONTOLOGY_BROWSER_COPY.tree.countError.label : tooltipLabel
        }
        contentProps={{ mx: 1 }}
      >
        {loading ? (
          <Spinner size='sm' color='primary.500' />
        ) : (
          <Text fontWeight='medium' lineHeight='shorter' fontSize='sm'>
            {hasError ? (
              <>
                <span aria-hidden>—</span>
                <VisuallyHidden>
                  {ONTOLOGY_BROWSER_COPY.tree.countError.label}
                </VisuallyHidden>
              </>
            ) : (
              children
            )}
          </Text>
        )}
      </Tooltip>
    </Flex>
  );
};
