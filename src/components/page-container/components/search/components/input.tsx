import SCHEMA_DEFINITIONS from 'configs/schema-definitions.json';
import {
  Search as SearchWithDropdown,
  SearchBarWithDropdownProps,
} from 'src/components/search-bar';
import {
  SHOW_DATA_COLLECTIONS_TAB,
  SHOW_SAMPLES_TAB,
} from 'src/utils/feature-flags';

import PAGE_CONTAINER_COPY from '../../../page-container-copy.json';

const COPY = PAGE_CONTAINER_COPY.search;
const TYPE_OPTIONS = COPY.typeFilter.options;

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
        label: COPY.typeFilter.label,
        description: SCHEMA_DEFINITIONS['type'].abstract['Dataset'],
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
