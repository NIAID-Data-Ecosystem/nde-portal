import { Tabs, Tag, Text } from '@chakra-ui/react';
import SEARCH_COPY from 'configs/content/search.json';
import React from 'react';
import { formatText } from 'src/components/rich-text';

import { TAB_LABELS } from '../../config/tabs';
import { TabType } from '../../types';
import { Count, sumCounts } from './count';

interface TabWithCounts extends Omit<TabType, 'types'> {
  types: (TabType['types'][number] & {
    // `undefined` until it first loads.
    count: number | undefined;
  })[];
}

interface SearchTabsProps extends Omit<Tabs.RootProps, 'children'> {
  tabs: TabWithCounts[];
  // Number of Program Collection cards shown with the Other Resources, `undefined`
  // until it first loads.
  programCollectionCount: number | undefined;
  renderTabPanels: () => React.ReactNode;
}

export const SearchTabs = ({
  colorPalette = 'secondary',
  tabs,
  programCollectionCount,
  renderTabPanels,
  ...props
}: SearchTabsProps) => (
  <Tabs.Root
    colorPalette={colorPalette}
    lazyMount
    borderTop='1px solid'
    borderTopColor='gray.100'
    size='md'
    {...props}
  >
    <Tabs.List>
      {tabs.map(tab => (
        <Tabs.Trigger
          key={tab.id}
          id={tab.id}
          value={tab.id}
          color='text.body'
          _selected={{ color: 'colorPalette.solid', bg: 'white' }}
        >
          <TabLabel
            types={tab.types}
            programCollectionCount={programCollectionCount}
          />
        </Tabs.Trigger>
      ))}
    </Tabs.List>
    <Tabs.ContentGroup>{renderTabPanels()}</Tabs.ContentGroup>
  </Tabs.Root>
);

const isOtherResourceType = (type: string): boolean => {
  return type === 'ResourceCatalog' || type === 'Disease';
};

// Each tab is labelled with one or more resource types and their result counts.
const TabLabel = ({
  types,
  programCollectionCount,
}: {
  types: TabWithCounts['types'];
  programCollectionCount: number | undefined;
}) => {
  const dataset = types.find(type => type.type === 'Dataset');
  const otherResources = types.filter(type => isOtherResourceType(type.type));

  // The default tab folds Resource Catalogs, Disease Overviews and Program
  // Info cards into a single "Other Resources" count alongside Datasets (the
  // same total as that section's accordion title); every other tab has one
  // type.
  const segments =
    dataset && otherResources.length === 2
      ? [
          {
            id: 'dataset',
            label: SEARCH_COPY.tabs.pluralTypeLabels.dataset,
            count: dataset.count,
          },
          {
            id: 'other-resources',
            label: formatText(SEARCH_COPY.tabs.andOtherResources, {
              otherResources: TAB_LABELS.OTHER_RESOURCES,
            }),
            count: sumCounts(
              ...otherResources.map(type => type.count),
              programCollectionCount,
            ),
          },
        ]
      : [{ id: types[0].type, label: types[0].label, count: types[0].count }];

  return (
    // `color: inherit` lets the trigger's selected color win over the Text
    // recipe's `text.body`; `lineClamp` keeps long labels on the trigger's
    // single fixed-height row. The Tag recipe sets `verticalAlign: top`, so
    // reset it to `baseline` to line the count up with the label text.
    <Text
      as='span'
      color='inherit'
      lineClamp={1}
      textAlign='left'
      fontSize='md'
      fontWeight='medium'
    >
      {segments.map(({ id, label, count }) => (
        <React.Fragment key={id}>
          {label}
          <Tag.Root
            mx={1.5}
            size='sm'
            variant='surface'
            rounded='full'
            verticalAlign='baseline'
          >
            <Tag.Label>
              <Count count={count} />
            </Tag.Label>
          </Tag.Root>
        </React.Fragment>
      ))}
    </Text>
  );
};
