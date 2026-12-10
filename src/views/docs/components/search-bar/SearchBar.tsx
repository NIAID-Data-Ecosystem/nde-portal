import {
  Box,
  Button,
  Flex,
  HStack,
  Icon,
  IconButton,
  List,
  Text,
} from '@chakra-ui/react';
import KNOWLEDGE_CENTER_COPY from 'configs/content/knowledge-center.json';
import { debounce, uniq } from 'lodash';
import { useRouter } from 'next/router';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { FaClockRotateLeft, FaMagnifyingGlass } from 'react-icons/fa6';
import {
  DropdownInput,
  useDropdownContext,
} from 'src/components/input-with-dropdown';
import { DropdownContent } from 'src/components/input-with-dropdown/components/DropdownContent';
import { formatText } from 'src/components/rich-text';
import { SearchHistoryItem } from 'src/components/search-bar/components/search-history-item';
import Tooltip from 'src/components/tooltip';

import {
  DEFAULT_SIZE,
  MAX_SEARCH_HISTORY_ITEMS,
  SEARCH_DEBOUNCE_MS,
} from '../../constants';
import { useDocumentationSearch } from '../../hooks/useDocumentationSearch';
import type { SearchBarProps, SearchResult } from '../../types';
import { SearchResultItem } from './SearchResultItem';

export const SearchBar = ({
  ariaLabel,
  placeholder,
  colorPalette = 'primary',
  size = DEFAULT_SIZE,
  searchHistory,
  setSearchHistory,
  setCurrentCursorMax,
  setCurrentInputValue,
}: SearchBarProps) => {
  const router = useRouter();
  const { isOpen, setIsOpen, setInputValue, setCursor } = useDropdownContext();

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [shouldAutoOpen, setShouldAutoOpen] = useState<boolean>(true);

  // Debounce search
  const debouncedUpdate = useRef(
    debounce((term: string) => {
      setSearchTerm(term);
    }, SEARCH_DEBOUNCE_MS),
  );

  const updateSearchTerm = useCallback(
    (value: string) => {
      setCurrentInputValue(value);
      setInputValue(value);
      debouncedUpdate.current(value);
      // Enable auto-open when user types
      setShouldAutoOpen(true);
    },
    [setInputValue, setCurrentInputValue],
  );

  // Run query every time search term changes
  const { isLoading, data: queryResults } = useDocumentationSearch(searchTerm);

  // Update results when query results change
  useEffect(() => {
    if (queryResults) {
      setResults(queryResults);
      setCurrentCursorMax(queryResults.length);
      // Auto-highlight first result when results appear
      setCursor(0);
    } else if (searchTerm.length === 0) {
      // Clear results when search term is empty
      setResults([]);
      setCurrentCursorMax(0);
      setCursor(-1);
    }
  }, [queryResults, searchTerm.length, setCurrentCursorMax, setCursor]);

  const historyList = useMemo(
    () => [...searchHistory].reverse(),
    [searchHistory],
  );

  useEffect(() => {
    if (searchTerm.length > 0 && shouldAutoOpen) {
      // If user is searching, show results and hide history
      setShowHistory(false);
      setIsOpen(true);
      setCurrentCursorMax(results.length);
    } else if (searchTerm.length === 0 && !showHistory && !isOpen) {
      // If no search term, history not shown, and dropdown closed, keep it closed
      setIsOpen(false);
    } else if (showHistory) {
      // If history is shown, update cursor max
      setCurrentCursorMax(historyList.length);
    } else if (isOpen && searchTerm.length === 0 && !showHistory) {
      // If dropdown is open with empty search (from clicking submit), keep it open
      setCurrentCursorMax(0);
    }
  }, [
    searchTerm,
    results.length,
    showHistory,
    historyList.length,
    isOpen,
    setIsOpen,
    setCurrentCursorMax,
    shouldAutoOpen,
  ]);

  const addToHistory = useCallback(
    (term: string) => {
      setSearchHistory(prev => {
        const newSearchHistory = uniq(
          [...prev, term].filter(
            recentSearch => recentSearch.trim().length > 0,
          ),
        );

        if (newSearchHistory.length > MAX_SEARCH_HISTORY_ITEMS) {
          newSearchHistory.shift();
        }

        return newSearchHistory;
      });
    },
    [setSearchHistory],
  );

  const handleSubmit = (value: string, idx: number) => {
    if (showHistory && idx >= 0 && idx < historyList.length) {
      // History holds search terms, not page slugs: search for the term, as
      // clicking the item does, instead of navigating to it.
      handleHistoryClick(historyList[idx]);
      return;
    }

    if (!showHistory && idx >= 0 && idx < results.length) {
      const result = results[idx];
      addToHistory(searchTerm);
      setCursor(-1);
      // Keep the search term in the input
      // Close dropdown after navigation and prevent auto-open
      setIsOpen(false);
      setShouldAutoOpen(false);
      router.push(`/knowledge-center/${result.slug}`);
      return;
    }

    const trimmedValue = value.trim();
    if (trimmedValue) {
      // Don't navigate if:
      // Still loading (results haven't come back yet) or
      // No results found (empty results array)
      if (isLoading) {
        return;
      }
      if (results.length === 0) {
        setIsOpen(true);
        return;
      }
      // If there are results, proceed with navigation
      addToHistory(trimmedValue);
      setCursor(-1);
      // Keep the search term in the input
      // Close dropdown after navigation and prevent auto-open
      setIsOpen(false);
      setShouldAutoOpen(false);
      router.push(`/knowledge-center/${trimmedValue}`);
    } else {
      // If empty search, open dropdown to show "Start typing to search..." message
      setIsOpen(true);
      setShowHistory(false);
    }
  };

  const handleResultClick = (slug: string) => {
    addToHistory(searchTerm);
    setCursor(-1);
    // Keep the search term in the input
    // Close dropdown after navigation and prevent auto-open
    setIsOpen(false);
    setShouldAutoOpen(false);
    router.push(`/knowledge-center/${slug}`);
  };

  const handleHistoryClick = useCallback(
    (value: string) => {
      // Set all input values
      setCurrentInputValue(value);
      setInputValue(value);
      setSearchTerm(value);
      // Reset cursor to 0 (first item) when switching from history to results
      setCursor(0);
      // Cancel any pending debounced updates
      debouncedUpdate.current.cancel();
      setShowHistory(false);
      // Enable auto-open so results will be shown
      setShouldAutoOpen(true);
    },
    [setInputValue, setCurrentInputValue, setCursor],
  );

  const toggleHistory = () => {
    const newShowHistory = !showHistory;
    setShowHistory(newShowHistory);

    if (newShowHistory) {
      // Opening history => clear search term immediately (bypass debounce)
      setSearchTerm('');
      setInputValue('');
      setCurrentInputValue('');
      setCursor(0); // Start at first history item
      setCurrentCursorMax(historyList.length);
      setIsOpen(true);
    } else {
      // Closing history
      setCursor(-1);
      setIsOpen(false);
    }
  };

  const handleClose = () => {
    // Clear all input and search state
    setInputValue('');
    setCurrentInputValue('');
    setSearchTerm('');
    setResults([]);
    setCursor(-1);
    setShowHistory(false);
    // Keep dropdown open to show "Start typing to search..." message
    setShouldAutoOpen(true);
    setIsOpen(true);
  };

  return (
    <>
      <DropdownInput
        id='docs-search-bar'
        ariaLabel={ariaLabel}
        placeholder={placeholder}
        colorPalette={colorPalette}
        size={size}
        type='text'
        onChange={updateSearchTerm}
        onSubmit={handleSubmit}
        getInputValue={() => {
          // Return empty string to prevent keyboard navigation from changing the input
          return '';
        }}
        onClose={handleClose}
        renderSubmitButton={() => (
          <HStack height='100%'>
            <Button
              colorPalette={colorPalette}
              size={size}
              type='submit'
              display={{ base: 'none', md: 'flex' }}
            >
              {KNOWLEDGE_CENTER_COPY.searchBar.submitLabel}
            </Button>
            <Flex borderLeft='1px solid' borderLeftColor='gray.200' pl={1}>
              <Tooltip
                content={KNOWLEDGE_CENTER_COPY.searchBar.historyButtonLabel}
              >
                <IconButton
                  variant='ghost'
                  size={size}
                  aria-label={
                    KNOWLEDGE_CENTER_COPY.searchBar.historyButtonLabel
                  }
                  onClick={toggleHistory}
                >
                  <Flex px={2}>
                    <Icon as={FaClockRotateLeft} />
                  </Flex>
                </IconButton>
              </Tooltip>
            </Flex>
          </HStack>
        )}
      />
      {isOpen && showHistory && (
        <DropdownContent>
          <List.Root ps={0}>
            <List.Item
              px={2}
              mx={2}
              my={1}
              display='flex'
              justifyContent='space-between'
              alignItems='center'
              listStyleType='none'
            >
              <Text
                fontSize='xs'
                fontStyle='italic'
                color='primary.600'
                fontWeight='medium'
              >
                {historyList.length
                  ? KNOWLEDGE_CENTER_COPY.searchBar.history.label
                  : KNOWLEDGE_CENTER_COPY.searchBar.history.emptyState.title}
              </Text>
            </List.Item>
            {historyList.map((str, index) => (
              <SearchHistoryItem
                key={`history-${str}-${index}`}
                index={index}
                colorPalette={colorPalette}
                searchTerm=''
                value={str}
                onClick={handleHistoryClick}
              />
            ))}
          </List.Root>
        </DropdownContent>
      )}
      {isOpen && !showHistory && (
        <DropdownContent>
          <Box py={6}>
            {!searchTerm && (
              <Flex flexDirection='column' alignItems='center' margin='0 auto'>
                <Icon
                  as={FaMagnifyingGlass}
                  boxSize={5}
                  color='primary.400'
                  mb={4}
                />
                <Text fontWeight='medium' color='gray.600'>
                  {KNOWLEDGE_CENTER_COPY.searchBar.results.prompt}
                </Text>
              </Flex>
            )}
            {searchTerm && (!results || !results.length) && !isLoading && (
              <Text fontWeight='medium' color='gray.600' textAlign='center'>
                {formatText(
                  KNOWLEDGE_CENTER_COPY.searchBar.results.emptyState.title,
                  { term: searchTerm },
                )}
              </Text>
            )}

            <List.Root ps={0} gap={1} w='100%'>
              {results?.map((result, index) => (
                <SearchResultItem
                  key={`result-${result.id}-${index}`}
                  index={index}
                  result={result}
                  searchTerm={searchTerm}
                  colorPalette={colorPalette}
                  onClick={() => handleResultClick(result.slug)}
                />
              ))}
            </List.Root>
          </Box>
        </DropdownContent>
      )}
    </>
  );
};
