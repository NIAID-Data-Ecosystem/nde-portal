import { Box } from '@chakra-ui/react';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import React, { useEffect } from 'react';
import { QueryValue } from 'src/components/advanced-search/types';
import { wildcardQueryString } from 'src/components/advanced-search/utils/query-helpers';
import { checkBalancedPunctuation } from 'src/components/advanced-search/utils/validation-checks';
import { usePredictiveSearch } from 'src/components/search-with-predictive-text';
import { PredictiveSearch } from 'src/components/search-with-predictive-text/components/PredictiveSearch';

import { useAdvancedSearchContext } from '../../AdvancedSearchFormContext';
import { AdvancedSearchInputProps } from '../types';

interface TextInputProps extends AdvancedSearchInputProps {
  hideSuggestions?: boolean;
}
export const TextInput: React.FC<TextInputProps> = ({
  colorPalette = 'primary',
  inputValue,
  disabled,
  hideSuggestions,
  size,
  errors,
  clearInputValue,
  setErrors,
  handleChange,
  handleClick,
  handleSubmit,
  renderSubmitButton,
  ...props
}) => {
  const stringInputValue = inputValue as string;
  const { queryValue, selectedSearchType } = useAdvancedSearchContext();

  const validateInput = (value: string) => {
    const errors = [];
    const isBalanced = checkBalancedPunctuation(value);
    if (!isBalanced.isValid) {
      isBalanced.error && errors.push(isBalanced.error);
    }
    return errors;
  };
  // Show predictive results based on input change.
  const predictiveSearch = usePredictiveSearch(
    stringInputValue,
    queryValue.field,
    true,
    () => !hideSuggestions,
  );

  useEffect(() => {
    // clear predictive search results when input is cleared.
    if (!stringInputValue.length) {
      predictiveSearch.onReset();
    }
  }, [predictiveSearch, stringInputValue]);

  return (
    <Box width='100%'>
      {/* Input field with suggestions matching the search term. */}
      <PredictiveSearch
        ariaLabel={ADVANCED_SEARCH_COPY.addTerms.termInput.text.ariaLabel}
        placeholder={ADVANCED_SEARCH_COPY.addTerms.termInput.text.placeholder}
        colorPalette={colorPalette}
        size={size}
        inputValue={stringInputValue}
        disabled={disabled}
        hideSuggestions={hideSuggestions}
        onClose={
          stringInputValue.length
            ? () => {
                predictiveSearch.setSearchTerm('');
                clearInputValue();
                predictiveSearch.cancelRequest();
              }
            : undefined
        }
        onChange={value => {
          // Handles which results to show in predictive list
          let searchTerm = value;
          // for exact search we still want the list of predictive options to be wildcarded.
          // https://github.com/NIAID-Data-Ecosystem/nde-portal/issues/153
          if (selectedSearchType.id === 'exact') {
            searchTerm = wildcardQueryString({
              value,
              field: queryValue.field,
            });
          } else {
            if (selectedSearchType?.transformValue) {
              const transformed_term = selectedSearchType.transformValue({
                ...queryValue,
                term: value.trim(),
                querystring: value.trim(),
              });
              if (
                !Array.isArray(transformed_term) &&
                transformed_term?.querystring
              ) {
                searchTerm = transformed_term.querystring;
              }
            }
          }

          // Update the predictive search list;
          predictiveSearch.updateSearchTerm(searchTerm);
          handleChange({ value });
          if (errors.length) {
            const errors = validateInput(value);
            setErrors(errors);
          }
        }}
        onClick={(term, field) => {
          // if a suggestion is clicked, we exact term that search.
          handleClick({
            querystring: `"${term}"`,
            term: `"${term}"`,
            field: field as QueryValue['field'],
          });
        }}
        handleSubmit={(term, field) => {
          const input_string = Array.isArray(term) ? term.join(' ') : term;
          // 1. Check for errors.

          const errors = validateInput(input_string);
          setErrors(errors);
          if (errors.length > 0) {
            return;
          } else {
            // reset predictive search list.
            predictiveSearch.updateSearchTerm('');
            const result = selectedSearchType?.transformValue
              ? selectedSearchType.transformValue({
                  ...queryValue,
                  term,
                  querystring: term,
                })
              : {
                  querystring: term,
                  term,
                  field: field as QueryValue['field'],
                };
            handleSubmit(result);
          }
        }}
        renderSubmitButton={
          renderSubmitButton
            ? props =>
                renderSubmitButton({
                  ...props,
                  disabled:
                    (selectedSearchType.id !== '_exists_' &&
                      selectedSearchType.id !== '-_exists_' &&
                      inputValue === '') ||
                    errors.length > 0,
                })
            : undefined
        }
        {...predictiveSearch}
        {...props}
      />
    </Box>
  );
};
