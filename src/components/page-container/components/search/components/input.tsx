import {
  Search as SearchWithDropdown,
  SearchBarWithDropdownProps,
} from 'src/components/search-bar';
import {
  SHOW_DATA_COLLECTIONS_TAB,
  SHOW_SAMPLES_TAB,
} from 'src/utils/feature-flags';
import {
  getSchemaDefinition,
  getSchemaLabel,
} from 'src/utils/schema-definitions';

import PAGE_CONTAINER_COPY from '../../../page-container-copy.json';

const COPY = PAGE_CONTAINER_COPY.search;
const TYPE_OPTIONS = COPY.typeFilter.options;

// The menu filters `@type` across every type. `@type` has no type-independent
// definition (its `abstract` defines each type), so the description is the
// `type` property's, until the schema gives `@type` one.
const TYPE_LABEL = getSchemaLabel('@type', { casing: 'title' }) as string;
const TYPE_DESCRIPTION = getSchemaDefinition('type');

/**
 * Input component for search bar with dropdown
 * @param props SearchBarWithDropdownProps
 * @returns JSX.Element
 */
export const Input: React.FC<Partial<SearchBarWithDropdownProps>> = ({
  placeholder = COPY.placeholder,
  ariaLabel = COPY.ariaLabel,
  size = 'sm',
  ...rest
}) => {
  return (
    <SearchWithDropdown.Input
      placeholder={placeholder}
      ariaLabel={ariaLabel}
      size={size}
      showOptionsMenu
      showSearchHistory
      optionMenuProps={{
        label: TYPE_LABEL,
        description: TYPE_DESCRIPTION,
        showSelectAll: true,
        size,
        options: [
          {
            name: TYPE_OPTIONS.computationalTool,
            value: 'ComputationalTool',
            property: '@type',
          },
          ...(SHOW_DATA_COLLECTIONS_TAB
            ? [
                {
                  name: TYPE_OPTIONS.dataCollection,
                  value: 'DataCollection',
                  property: '@type',
                },
              ]
            : []),
          {
            name: TYPE_OPTIONS.dataset,
            value: 'Dataset',
            property: '@type',
          },
          {
            name: TYPE_OPTIONS.resourceCatalog,
            value: 'ResourceCatalog',
            property: '@type',
          },
          ...(SHOW_SAMPLES_TAB
            ? [
                {
                  name: TYPE_OPTIONS.sample,
                  value: 'Sample',
                  property: '@type',
                },
              ]
            : []),
        ],
      }}
      {...rest}
    />
  );
};
