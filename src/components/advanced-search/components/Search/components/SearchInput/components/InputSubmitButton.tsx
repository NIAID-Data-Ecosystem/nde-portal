import { InputProps } from '@chakra-ui/react';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import React, { useEffect, useState } from 'react';
import { TreeItem } from 'src/components/advanced-search/components/SortableWithCombine';
import {
  getUnionTheme,
  unionOptions,
} from 'src/components/advanced-search/utils/query-helpers';
import {
  DropdownButton,
  DropdownButtonProps,
} from 'src/components/dropdown-button';

import { useAdvancedSearchContext } from '../../AdvancedSearchFormContext';

export interface InputSubmitButtonProps {
  disabled: boolean;
  colorPalette?: InputProps['colorPalette'];
  items: TreeItem[];
  size: DropdownButtonProps['size'];
}

// Submit button for input.
export const InputSubmitButton: React.FC<InputSubmitButtonProps> = ({
  colorPalette = 'primary',
  size = 'md',
  items,
  disabled,
  ...props
}) => {
  const { queryValue, updateQueryValue } = useAdvancedSearchContext();
  const [union, setUnion] = useState(queryValue.union);

  useEffect(() => {
    setUnion(prev => {
      if (items.length === 0) {
        return '';
      } else if (!prev && items.length > 0) {
        return 'AND';
      }
      return prev;
    });
  }, [items]);

  useEffect(() => {
    updateQueryValue({ union });
  }, [union, updateQueryValue]);

  return (
    <DropdownButton
      placeholder={ADVANCED_SEARCH_COPY.addTerms.submitButton.label}
      menuAriaLabel={ADVANCED_SEARCH_COPY.addTerms.submitButton.menuAriaLabel}
      selectedOption={union}
      setSelectedOption={setUnion}
      options={
        items.length > 0
          ? unionOptions.map(term => {
              return {
                name: `${term}`,
                value: term,
                props: {
                  bg: getUnionTheme(term).bg,
                  _hover: getUnionTheme(term)._hover,
                },
              };
            })
          : []
      }
      {...props}
      // Named by its visible text ("Add", or the union it adds the term with).
      // The `ariaLabel` PredictiveSearch passes along is the term input's.
      ariaLabel={undefined}
      py={0}
      size={size}
      colorPalette={union ? getUnionTheme(union).colorPalette : colorPalette}
      disabled={disabled}
    />
  );
};
