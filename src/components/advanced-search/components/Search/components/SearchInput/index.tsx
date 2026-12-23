import { Flex } from '@chakra-ui/react';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import React, { useEffect, useState } from 'react';
import { QueryValue } from 'src/components/advanced-search/types';
import {
  SHOW_DATA_COLLECTIONS_TAB,
  SHOW_SAMPLES_TAB,
} from 'src/utils/feature-flags';
import { formatConditionsOfAccess } from 'src/utils/formatting/formatConditionsOfAccess';
import {
  APIResourceType,
  formatAPIResourceTypeForDisplay,
} from 'src/utils/formatting/formatResourceType';

import { useAdvancedSearchContext } from '../AdvancedSearchFormContext';
import {
  DateInputGroup,
  EnumInput,
  NumberInput,
  TextInput,
} from './components/';
import { SearchInputProps } from './types';

// @type enum values that are gated behind feature flags.
const GATED_RESOURCE_TYPES: Record<string, boolean> = {
  Sample: SHOW_SAMPLES_TAB,
  DataCollection: SHOW_DATA_COLLECTIONS_TAB,
};

export const SearchInput: React.FC<SearchInputProps> = ({
  defaultInputValue = '',
  errors,
  hideSuggestions = false,
  resetForm,
  size,
  onChange,
  onSubmit,
  renderSubmitButton,
  setErrors,
  setResetForm,
}) => {
  const {
    queryValue,
    selectedFieldDetails,
    selectedSearchType,
    updateQueryValue,
  } = useAdvancedSearchContext();

  const [inputType, setInputType] = useState<
    'number' | 'string' | 'date' | 'enum' | 'boolean'
  >('string');

  const [inputValue, setInputValue] =
    useState<SearchInputProps['defaultInputValue']>(defaultInputValue);

  const handleSubmit = (value: Partial<QueryValue>) => {
    setInputValue(defaultInputValue);

    const updatedQuery = { ...queryValue, ...value };

    // For "exists" type queries, we want a format of _exists_: {field} or -_exists_:{field}
    // so the exists keyword is set as field parameter
    // and the field is set as the querystring parameter.
    if (
      selectedSearchType.id === '_exists_' ||
      selectedSearchType.id === '-_exists_'
    ) {
      if (selectedSearchType.transformValue) {
        onSubmit(selectedSearchType.transformValue(queryValue));
      }
    } else {
      onSubmit(updatedQuery);
    }
  };

  // If form is reset, clear input value.
  useEffect(() => {
    if (resetForm) {
      setInputValue('');
      updateQueryValue({ term: '', querystring: '', field: '', union: '' });
    }
    return () => {
      setResetForm(false);
    };
  }, [resetForm, setResetForm, updateQueryValue]);

  // Determine input type based on field type.
  useEffect(() => {
    setInputType(() => {
      if (selectedFieldDetails?.enum) {
        return 'enum';
      } else if (selectedFieldDetails?.type === 'boolean') {
        return 'boolean';
      } else if (selectedFieldDetails?.type === 'date') {
        return 'date';
      } else if (
        selectedFieldDetails?.type === 'unsigned_long' ||
        selectedFieldDetails?.type === 'integer' ||
        selectedFieldDetails?.type === 'double' ||
        selectedFieldDetails?.type === 'float'
      ) {
        return 'number';
      }
      return 'string';
    });
  }, [selectedFieldDetails]);

  // if input type changes, clear input value.
  useEffect(() => {
    setInputValue(defaultInputValue);
  }, [inputType, defaultInputValue]);

  const inputProps = {
    size,
    inputValue,
    clearInputValue: () => {
      setInputValue('');
      setErrors([]);
    },
    // Input is disabled when a search option that doesn't require text input is selected.
    disabled:
      selectedSearchType.id === '_exists_' ||
      selectedSearchType.id === '-_exists_',
    errors,
    setErrors,
    handleChange: (queryObject: {
      value: typeof inputValue;
      term?: string;
      querystring?: string;
    }) => {
      setInputValue(queryObject.value || '');
      onChange && onChange(queryObject);
    },

    handleSubmit,
    handleClick: handleSubmit,
    renderSubmitButton,
  };
  return (
    <Flex w='100%' flexDirection='column' flex={1}>
      {/* [date]: Two date type inputs. */}
      {inputType === 'date' ? <DateInputGroup {...inputProps} /> : <></>}
      {/* [enum]: Select/Option Component. */}
      {inputType === 'enum' ? (
        <EnumInput
          options={selectedFieldDetails?.enum
            // When the field is @type, hide enum values that are gated behind
            // feature flags.
            ?.filter((value: string) => {
              if (selectedFieldDetails.property !== '@type') return true;
              const flag = GATED_RESOURCE_TYPES[value];
              // If the value has no associated flag it is always visible.
              return flag === undefined ? true : flag;
            })
            .map((value: string) => {
              // [@type] needs to be formatted to the terms we use in the UI.
              if (selectedFieldDetails.property === '@type') {
                const type = value as APIResourceType;
                return { label: formatAPIResourceTypeForDisplay(type), value };
              }
              // Restricted and Closed show under the portal's names; the query
              // keeps the API value.
              if (selectedFieldDetails.property === 'conditionsOfAccess') {
                return {
                  label: formatConditionsOfAccess(value) ?? value,
                  value,
                };
              }
              return { label: value, value };
            })}
          {...inputProps}
        />
      ) : (
        <></>
      )}
      {/* [boolean]: Select/Option Component. */}
      {inputType === 'boolean' ? (
        <EnumInput
          options={[
            {
              label: ADVANCED_SEARCH_COPY.addTerms.termInput.boolean.yes,
              value: 'true',
            },
            {
              label: ADVANCED_SEARCH_COPY.addTerms.termInput.boolean.no,
              value: 'false',
            },
          ]}
          {...inputProps}
        />
      ) : (
        <></>
      )}
      {/* [number]: Number input */}
      {inputType === 'number' ? (
        <NumberInput {...inputProps}></NumberInput>
      ) : (
        <></>
      )}
      {/* [string]: Text input */}
      {inputType === 'string' ? (
        <TextInput hideSuggestions={hideSuggestions} {...inputProps} />
      ) : (
        <></>
      )}
    </Flex>
  );
};
