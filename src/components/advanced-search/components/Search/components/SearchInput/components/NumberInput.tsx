import {
  Flex,
  NativeSelect,
  NumberInput as ChakraNumberInput,
} from '@chakra-ui/react';
import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import { useState } from 'react';
import { formatText } from 'src/components/rich-text';
import { formatNumber } from 'src/utils/helpers';

import { AdvancedSearchInputProps } from '../types';

const OPERATORS_COPY = ADVANCED_SEARCH_COPY.addTerms.termInput.number.operators;

// `value` is the query operator; `term` labels the query builder item.
const OPERATORS = [
  { ...OPERATORS_COPY.equalTo, value: '' },
  { ...OPERATORS_COPY.greaterThan, value: '>' },
  { ...OPERATORS_COPY.greaterThanOrEqual, value: '>=' },
  { ...OPERATORS_COPY.lessThanOrEqual, value: '<=' },
  { ...OPERATORS_COPY.lessThan, value: '<' },
];

interface NumberInputProps extends AdvancedSearchInputProps {
  options?: {
    label: string;
    value: string;
  }[];
}

export const NumberInput: React.FC<NumberInputProps> = ({
  disabled,
  colorPalette,
  handleSubmit,
  renderSubmitButton,
}) => {
  const options = OPERATORS;

  const [count, setCount] = useState<string>('0');
  const [operator, setOperator] = useState<(typeof options)[number]>(
    options[0],
  );

  return (
    <Flex w='100%' alignItems='center' asChild>
      <form
        onSubmit={e => {
          e.preventDefault();
          handleSubmit({
            term: formatText(operator.term, { value: formatNumber(+count) }),
            querystring: `${operator.value}${count}`,
          });
        }}
      >
        {/* Both controls are pinned to `lg`, as in v2, so they line up. */}
        <NativeSelect.Root
          size='lg'
          mr={2}
          variant='outline'
          disabled={disabled}
        >
          <NativeSelect.Field
            colorPalette={colorPalette}
            value={options.findIndex(option => option.value === operator.value)}
            onChange={e => {
              setOperator(options[+e.target.value]);
            }}
            fontWeight='semibold'
          >
            {options.map((option, index) => {
              return (
                <option key={option.value} value={index}>
                  {option.label} {option.value || '='}
                </option>
              );
            })}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
        <ChakraNumberInput.Root
          w='100%'
          maxW={150}
          value={formatNumber(+count, ' ')}
          onValueChange={details => {
            setCount(details.value);
          }}
          colorPalette={colorPalette}
          clampValueOnBlur={true}
          disabled={disabled}
          allowMouseWheel
          step={50}
          defaultValue='0'
          min={0}
          size='lg'
        >
          <ChakraNumberInput.Input />
          <ChakraNumberInput.Control>
            <ChakraNumberInput.IncrementTrigger />
            <ChakraNumberInput.DecrementTrigger />
          </ChakraNumberInput.Control>
        </ChakraNumberInput.Root>
        <Flex mx={2}>
          {renderSubmitButton &&
            renderSubmitButton({
              type: 'submit',
              w: '100%',
              disabled,
            })}
        </Flex>
      </form>
    </Flex>
  );
};
