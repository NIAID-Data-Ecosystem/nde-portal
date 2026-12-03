import { Box, Flex, Input, Text } from '@chakra-ui/react';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import { useId } from 'react';

import { getDateQuerystring } from '../helpers';
import { AdvancedSearchInputProps } from '../types';

const DATE_COPY = ADVANCED_SEARCH_COPY.addTerms.termInput.date;

interface DateInputProps extends AdvancedSearchInputProps {}

export const DateInputGroup: React.FC<DateInputProps> = ({
  size,
  handleChange,
  handleSubmit,
  renderSubmitButton,
  inputValue,
  ...props
}) => {
  const dateInputValue = inputValue as { startDate: string; endDate: string };
  const { startDate, endDate } = dateInputValue;
  // The form and an item being edited can both show date inputs at once.
  const id = useId();

  return (
    <Flex flex={1} px={2} asChild>
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSubmit(getDateQuerystring({ startDate, endDate }));
        }}
      >
        <Box flex={1} mr={2}>
          <Text fontWeight='medium' color='text.placeholder'>
            <label htmlFor={`${id}-start`}>{DATE_COPY.fromLabel}</label>
          </Text>
          <Input
            id={`${id}-start`}
            type='date'
            size={size}
            min={undefined}
            max={endDate || undefined} // set the max start date to the end date in the current selection to prevent setting a start date later than the end date.
            value={startDate || ''}
            onChange={e => {
              const value = getDateQuerystring({ startDate, endDate });

              handleChange({
                ...value,
                value: { ...dateInputValue, startDate: e.target.value },
              });
            }}
            disabled={props.disabled}
          />
        </Box>
        <Box flex={1} mr={2}>
          <Text fontWeight='medium' color='text.placeholder'>
            <label htmlFor={`${id}-end`}>{DATE_COPY.toLabel}</label>
          </Text>
          <Input
            id={`${id}-end`}
            type='date'
            size={size}
            min={startDate} // set the minimum end date to the start date in the current selection to prevent setting an end date earlier than the start date.
            max={undefined}
            value={endDate || ''}
            onChange={e => {
              const value = getDateQuerystring({ startDate, endDate });

              handleChange({
                ...value,
                value: { ...dateInputValue, endDate: e.target.value },
              });
            }}
            disabled={props.disabled}
          />
        </Box>
        {/* Bottom-aligned rather than offset by the label height, which is
        shorter under v3's line heights. */}
        <Flex alignSelf='flex-end' alignItems='center'>
          {renderSubmitButton &&
            renderSubmitButton({
              type: 'submit',
              w: '100%',
              disabled: false,
            })}
        </Flex>
      </form>
    </Flex>
  );
};
