import {
  Button,
  Flex,
  Icon,
  IconButton,
  InputProps,
  List,
  Text,
} from '@chakra-ui/react';
import { uniq } from 'lodash';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo, useState } from 'react';
import { FaClockRotateLeft, FaMagnifyingGlass } from 'react-icons/fa6';
import { SHOW_AI_ASSISTED_SEARCH } from 'src/utils/feature-flags';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';
import { queryFilterObject2String } from 'src/views/search/components/filters/utils/query-string';
import { getTabIdFromResourceType } from 'src/views/search/config/tabs';
import { sortTypesByPriority } from 'src/views/search/utils/get-default-tab';
import { useLocalStorage, useReadLocalStorage } from 'usehooks-ts';

import { CheckboxMenu, CheckboxMenuProps } from '../checkbox-list';
import {
  DropdownInput,
  DropdownInputProps,
  InputWithDropdown,
  useDropdownContext,
} from '../input-with-dropdown';
import Tooltip from '../tooltip';
import { SearchHistoryItem } from './components/search-history-item';
import SEARCH_BAR_COPY from './search-bar-copy.json';

const DropdownContent = dynamic(() =>
  import('src/components/input-with-dropdown/components/DropdownContent').then(
    mod => mod.DropdownContent,
  ),
);

interface SearchInputProps extends DropdownInputProps {
  showSearchHistory?: boolean;
  showOptionsMenu?: boolean;
  optionMenuProps?: CheckboxMenuProps<OptionProps>;
}
const SearchInput = ({
  showSearchHistory,
  showOptionsMenu,
  optionMenuProps,
  ...inputProps
}: SearchInputProps) => {
  const { isOpen, setIsOpen } = useDropdownContext();
  return (
    <DropdownInput
      {...inputProps}
      onClose={() => {
        setIsOpen(false);
      }}
      renderSubmitButton={() => {
        return (
          <Flex
            height='100%'
            alignItems='flex-start'
            gap={{ base: 0, md: 1.5 }}
          >
            {showOptionsMenu && optionMenuProps && (
              <Flex display={{ base: 'none', md: 'flex' }}>
                <CheckboxMenu
                  id='search-options'
                  size={inputProps.size}
                  {...optionMenuProps}
                ></CheckboxMenu>
              </Flex>
            )}
            <Button
              colorPalette={inputProps.colorPalette}
              aria-label={inputProps.ariaLabel}
              size={inputProps.size}
              type='submit'
              display={{ base: 'flex', sm: 'none' }}
              alignSelf='flex-start'
            >
              <Icon as={FaMagnifyingGlass} />
            </Button>
            <Button
              colorPalette={inputProps.colorPalette}
              aria-label={inputProps.ariaLabel}
              size={inputProps.size}
              type='submit'
              display={{ base: 'none', sm: 'flex' }}
            >
              {SEARCH_BAR_COPY.submit}
            </Button>
            {showSearchHistory && (
              <Tooltip content={SEARCH_BAR_COPY.history.ariaLabel}>
                <IconButton
                  variant='outline'
                  size={inputProps.size}
                  aria-label={SEARCH_BAR_COPY.history.ariaLabel}
                  onClick={() => setIsOpen(!isOpen)}
                  display={{ base: 'none', md: 'flex' }}
                >
                  <Flex px={2}>
                    <Icon as={FaClockRotateLeft} />
                  </Flex>
                </IconButton>
              </Tooltip>
            )}
          </Flex>
        );
      }}
    />
  );
};

interface SearchBarProps extends SearchBarWithDropdownProps {
  value?: string;
  ariaLabel: string;
  placeholder: string;
  searchHistory?: string[];
  setSearchHistory: React.Dispatch<React.SetStateAction<string[]>>;
}

const SearchBar = ({
  ariaLabel,
  placeholder,
  colorPalette = 'primary',
  size = 'md',
  optionMenuProps,
  searchHistory,
  setSearchHistory,
  showOptionsMenu,
  showSearchHistory,
}: SearchBarProps) => {
  const router = useRouter();
  const { isOpen, setIsOpen } = useDropdownContext();
  // Search term entered in search bar.
  const [searchTerm, setSearchTerm] = useState<string>('');
  const enableAISearch = useReadLocalStorage('enableAISearch');

  /****** Handle query filters ******/
  const [queryFilters, setQueryFilters] = useState<
    { name: string; value: string; property: string }[]
  >([]);

  // Update value when changed.
  useEffect(() => {
    const { q } = router.query;
    setSearchTerm(prev => {
      if (q && router.query.advancedSearch !== 'true') {
        // `__all__` represents an unfiltered query; show an empty input.
        if (q === '__all__') {
          return '';
        }
        return q as string;
      }
      return prev;
    });
  }, [router]);

  const handleSubmit = (term: string) => {
    setSearchHistory(prev => {
      const newSearchHistory = uniq(
        [...prev, term].filter(recentSearch => recentSearch.trim().length > 0),
      );

      if (newSearchHistory.length > 5) {
        newSearchHistory.shift();
      }

      return newSearchHistory;
    });

    const trimmedTerm = term.trim();
    const filters = queryFilters
      .filter(item => item.property === '@type')
      ?.map(filter => filter.value);

    // Open the tab of the highest priority selected type. The search page
    // picks the same tab when that type has results, so it doesn't switch tabs
    // once the counts load.
    const tab = getTabIdFromResourceType(
      sortTypesByPriority(filters)[0] as APIResourceType,
    );

    router.push({
      pathname: `/search`,
      query: {
        ...(trimmedTerm && { q: trimmedTerm }),
        ...(filters?.length && {
          filters: queryFilterObject2String({
            '@type': filters,
          }),
        }),
        ...(tab && { tab }),
        ...(SHOW_AI_ASSISTED_SEARCH && {
          use_ai_search: enableAISearch ? 'true' : 'false',
        }),
      },
    });
  };
  const historyList = useMemo(
    () =>
      showSearchHistory && searchHistory ? [...searchHistory].reverse() : [],
    [searchHistory, showSearchHistory],
  );

  const resolvedOptionMenuProps = optionMenuProps
    ? {
        colorPalette: 'primary',
        variant: 'ghost',
        size,
        selectedOptions:
          queryFilters?.filter(item => item.property === '@type') || [],
        handleChange: setQueryFilters,
        ...optionMenuProps,
        buttonProps: {
          ...(optionMenuProps.buttonProps || {}),
          colorPalette: 'primary',
        },
      }
    : undefined;

  const mobileOptionMenuProps = resolvedOptionMenuProps
    ? {
        ...resolvedOptionMenuProps,
        width: '100%',
        buttonProps: {
          ...(resolvedOptionMenuProps.buttonProps || {}),
          size,
          minW: 'unset',
          flex: 1,
        },
      }
    : undefined;

  return (
    <>
      <SearchInput
        id='search-bar'
        colorPalette={colorPalette}
        ariaLabel={ariaLabel}
        placeholder={placeholder}
        size={size}
        type='text'
        showSearchHistory={showSearchHistory}
        showOptionsMenu={showOptionsMenu}
        optionMenuProps={resolvedOptionMenuProps}
        onChange={setSearchTerm}
        onSubmit={handleSubmit}
        getInputValue={(idx: number): string => {
          if (historyList && historyList[idx]) {
            return historyList[idx] || '';
          }
          return '';
        }}
      />
      {(showOptionsMenu || showSearchHistory) && (
        <Flex
          mt='-1px'
          px={2}
          py={1}
          display={{ base: 'flex', md: 'none' }}
          border='1px solid'
          borderTopWidth={0}
          borderColor='gray.200'
          borderBottomRadius='md'
          bg='white'
          justifyContent='flex-end'
          alignItems='center'
          gap={1}
        >
          {showOptionsMenu && mobileOptionMenuProps && (
            <CheckboxMenu
              id='search-options-mobile'
              {...mobileOptionMenuProps}
            ></CheckboxMenu>
          )}
          {showSearchHistory && (
            <Tooltip content={SEARCH_BAR_COPY.history.ariaLabel}>
              <IconButton
                variant='outline'
                size={size}
                bg='white'
                aria-label={SEARCH_BAR_COPY.history.ariaLabel}
                onClick={() => setIsOpen(!isOpen)}
              >
                <Icon as={FaClockRotateLeft} />
              </IconButton>
            </Tooltip>
          )}
        </Flex>
      )}
      {isOpen && showSearchHistory && historyList && (
        <DropdownContent>
          <List.Root as='ul' pl={0}>
            <List.Item
              px={2}
              mx={2}
              my={1}
              display='flex'
              justifyContent='space-between'
              alignItems='center'
            >
              <Text
                fontSize='xs'
                fontStyle='italic'
                color='primary.600'
                fontWeight='medium'
              >
                {historyList.length
                  ? SEARCH_BAR_COPY.history.heading
                  : SEARCH_BAR_COPY.history.emptyState}
              </Text>
            </List.Item>
            {historyList.map((str, index) => {
              return (
                <SearchHistoryItem
                  key={str}
                  index={index}
                  colorPalette={colorPalette}
                  searchTerm={searchTerm}
                  value={str}
                  onClick={value => handleSubmit(value)}
                />
              );
            })}
          </List.Root>
        </DropdownContent>
      )}
    </>
  );
};

// Define the type for individual options in the checkbox list
interface OptionProps {
  name: string; // Display name for the option
  value: string; // Unique value identifier for the option
  property: string; // Associated property name (e.g., type, domain)
}

export interface SearchBarWithDropdownProps {
  value?: string;
  ariaLabel: string;
  placeholder: string;
  colorPalette?: string;
  size?: InputProps['size'];
  showSearchHistory?: boolean;
  showOptionsMenu?: boolean;
  // Start with all properties from CheckboxMenuProps<OptionProps>,
  // except 'handleChange' and 'selectedOptions'
  optionMenuProps?: Omit<
    CheckboxMenuProps<OptionProps>,
    'handleChange' | 'selectedOptions'
  > & {
    // Optionally reintroduce 'handleChange' and 'selectedOptions' as  optional properties
    // since we create default values in <SearchBar/>, and we want to allow the user to override them.
    handleChange?: CheckboxMenuProps<OptionProps>['handleChange'];
    selectedOptions?: CheckboxMenuProps<OptionProps>['selectedOptions'];
  };
}

export const DropdownSearchInput = (props: SearchBarWithDropdownProps) => {
  const router = useRouter();
  const { q } = router.query;
  const defaultInputValue =
    q && router.query.advancedSearch !== 'true' && q !== '__all__'
      ? (q as string)
      : '';

  const [searchHistory, setSearchHistory] = useLocalStorage<string[]>(
    'basic-searches',
    [],
  );

  return (
    <InputWithDropdown
      inputValue={defaultInputValue}
      cursorMax={searchHistory.length}
      colorPalette={props.colorPalette}
    >
      <SearchBar
        searchHistory={searchHistory}
        setSearchHistory={setSearchHistory}
        showSearchHistory={props.showSearchHistory}
        showOptionsMenu={props.showOptionsMenu}
        {...props}
      />
    </InputWithDropdown>
  );
};

export const Search = {
  Input: DropdownSearchInput,
};
