import {
  Alert,
  Button,
  Flex,
  HStack,
  List,
  Tag,
  Text,
  VStack,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import ONTOLOGY_BROWSER_COPY from 'configs/content/ontology-browser.json';
import { useRouter } from 'next/router';
import React, { useCallback, useEffect, useState } from 'react';
import { CheckboxMenu } from 'src/components/checkbox-list';
import {
  DropdownInput,
  InputWithDropdown,
} from 'src/components/input-with-dropdown';
import { DropdownContent } from 'src/components/input-with-dropdown/components/DropdownContent';
import { RichText } from 'src/components/rich-text';
import { useDebounceValue } from 'usehooks-ts';

import {
  OntologyOption,
  searchOntologyAPI,
  SearchParams,
} from '../../utils/api-helpers';
import { DropdownListItem } from './dropdown-list-item';

const COPY = ONTOLOGY_BROWSER_COPY.search;

interface OntologyBrowserSearchProps {
  colorPalette?: string;
  size?: 'sm' | 'md' | 'lg';
  ontologyMenuOptions?: OntologyOption[];
}

export const OntologyBrowserSearch = ({
  colorPalette = 'primary',
  size = 'md',
  ontologyMenuOptions = [],
}: OntologyBrowserSearchProps) => {
  const router = useRouter();

  const [hasNoMatch, setHasNoMatch] = useState(false);
  const [selectedOntologies, setSelectedOntologies] =
    useState(ontologyMenuOptions);

  const [searchTerm, setSearchTerm] = useState('');
  // Debounce the search term to avoid excessive API calls
  const [debouncedTerm] = useDebounceValue(searchTerm, 100);

  useEffect(() => {
    if (router?.query?.ontology) {
      setSelectedOntologies(
        ontologyMenuOptions.filter(
          option =>
            router?.query?.ontology &&
            router?.query?.ontology.includes(option.value),
        ),
      );
    }
  }, [router?.query?.ontology, ontologyMenuOptions]);

  // Fetch suggestions based on search term
  const {
    error,
    isLoading,
    data: suggestions,
  } = useQuery({
    queryKey: ['ontology-browser-search', debouncedTerm, selectedOntologies],
    queryFn: async ({ signal }) => {
      const term = debouncedTerm.trim();
      if (!term) return [];

      const ontologyValues = selectedOntologies.map(
        o => o.value,
      ) as SearchParams['ontology'];

      // Search for both exact term and wildcard term. The reason for this is that searching for 9606* will return for anything that starts with 9606 but will not included term 9606 itself.
      const [termSearchResponse, wildcardSearchResponse] = await Promise.all([
        searchOntologyAPI(
          {
            q: term,
            ontology: ontologyValues,
            biothingsFields: ['_id', 'rank', 'scientific_name'],
            olsFields: ['iri', 'label', 'ontology_name', 'short_form', 'type'],
            userquery: 'nde',
          },
          signal,
        ),
        searchOntologyAPI(
          {
            q: `${term}*`,
            ontology: ontologyValues,
            biothingsFields: ['_id', 'rank', 'scientific_name'],
            olsFields: ['iri', 'label', 'ontology_name', 'short_form', 'type'],
          },
          signal,
        ),
      ]);

      return {
        termSearch: termSearchResponse,
        wildcardSearch: wildcardSearchResponse,
      };
    },
    select: data => {
      if (!data || Array.isArray(data)) return [];
      // Combine results from both searches
      const combinedResults = [
        ...(data.termSearch || []),
        ...(data.wildcardSearch || []),
      ];
      // Remove duplicates based on _id
      const uniqueResults = Array.from(
        new Map(combinedResults.map(item => [item._id, item])).values(),
      );
      return uniqueResults;
    },
    refetchOnWindowFocus: false,
  });

  const handleSubmit = useCallback(
    ({ id, ontology }: { id: string; ontology: string }) => {
      router.push({
        pathname: `/ontology-browser`,
        query: { ...router.query, id, ontology },
      });
    },
    [router],
  );

  const handleInputChange = (str: string) => {
    setHasNoMatch(false);
    setSearchTerm(str);
  };

  const handleInputClose = () => {
    setHasNoMatch(false);
    setSearchTerm('');
  };

  const handleInputSubmit = (str: string) => {
    const suggestionMatch = suggestions?.find(
      suggestion => str === suggestion.label || str === suggestion._id,
    );

    if (suggestionMatch) {
      handleSubmit({
        id: suggestionMatch._id,
        ontology: suggestionMatch.definingOntology,
      });
      setSearchTerm('');
      setHasNoMatch(false);
    } else if (suggestions && suggestions.length > 0) {
      // If no match found, set hasNoMatch to true
      setHasNoMatch(true);
      // and submit the first suggestion if available
      handleSubmit({
        id: suggestions[0]._id,
        ontology: suggestions[0].definingOntology,
      });
    }
  };

  const hasPartialResults = suggestions && suggestions.length > 0 && hasNoMatch;

  return (
    <VStack
      className='ontology-search'
      w='100%'
      alignItems='flex-start'
      gap={2}
    >
      <HStack
        w='100%'
        alignItems='flex-end'
        flexDirection={{ base: 'column', md: 'row' }}
        flexWrap='wrap'
        justifyContent='flex-end'
      >
        <Flex
          flex={3}
          flexDirection='column'
          width={{ base: '100%', md: 'unset' }}
          minWidth={{ base: 'unset', md: '450px' }}
          zIndex='docked'
        >
          <Text fontSize='sm' color='gray.600' px={1} asChild>
            <label htmlFor='ontology-browser-search-bar'>{COPY.label}</label>
          </Text>
          {/* The live term, not `debouncedTerm`: InputWithDropdown resets the
              field to this value, so a lagging one overwrote fresh keystrokes. */}
          <InputWithDropdown
            inputValue={searchTerm}
            cursorMax={suggestions?.length || 0}
            colorPalette={colorPalette}
          >
            <DropdownInput
              id='ontology-browser-search-bar'
              ariaLabel={COPY.label}
              loading={isLoading}
              placeholder={COPY.placeholder}
              size={size}
              type='text'
              onChange={handleInputChange}
              onClose={handleInputClose}
              onSubmit={handleInputSubmit}
              getInputValue={(idx: number): string => {
                if (suggestions && suggestions.length > 0 && suggestions[idx]) {
                  return suggestions[idx].label || '';
                }
                return '';
              }}
              renderSubmitButton={() => (
                <Button
                  colorPalette={colorPalette}
                  size={size}
                  type='submit'
                  display={{ base: 'none', md: 'flex' }}
                  disabled={
                    !!error ||
                    isLoading ||
                    !debouncedTerm.trim() ||
                    (suggestions && suggestions.length === 0)
                  }
                >
                  {COPY.submitLabel}
                </Button>
              )}
            />

            <DropdownContent>
              {/* `gap`, not item margins: List.Root is a flex column in v3,
                  so v2's collapsing `my` on each item would double up. */}
              <List.Root ps={0} py={1} gap={1}>
                {suggestions?.map((suggestion, index) => (
                  <DropdownListItem
                    key={`${suggestion.definingOntology}-${suggestion._id}`}
                    id={suggestion._id}
                    handleSubmit={() =>
                      handleSubmit({
                        id: suggestion._id,
                        ontology: suggestion.definingOntology,
                      })
                    }
                    highlight={debouncedTerm}
                    index={index}
                    ontology={suggestion.definingOntology}
                  >
                    {suggestion.label}
                  </DropdownListItem>
                ))}
              </List.Root>
            </DropdownContent>
          </InputWithDropdown>
        </Flex>

        {/* <!-- Select Ontology --> */}
        <CheckboxMenu
          id='explore-ontology'
          bg='white'
          width={{ base: '100%', md: 'unset' }}
          buttonProps={{
            size: 'lg',
            fontSize: 'sm',
          }}
          label={
            <HStack alignItems='center'>
              <Text fontWeight='inherit'>{COPY.ontologyMenuLabel}</Text>
              <Tag.Root
                variant='surface'
                borderRadius='full'
                colorPalette='primary'
                size='sm'
                px={3}
              >
                <Tag.Label>{selectedOntologies.length}</Tag.Label>
              </Tag.Root>
            </HStack>
          }
          size='md'
          colorPalette='primary'
          description=''
          options={ontologyMenuOptions}
          selectedOptions={selectedOntologies}
          handleChange={setSelectedOntologies}
        />
      </HStack>
      {/* <!-- Error Message --> */}
      {error && (
        <Alert.Root status='error' role='alert' flexWrap='wrap'>
          <Alert.Indicator />
          <Alert.Title>{COPY.error.title}</Alert.Title>
          <Alert.Description>{COPY.error.description}</Alert.Description>
        </Alert.Root>
      )}
      {/* <!-- No Match Found --> */}
      {suggestions &&
        suggestions.length === 0 &&
        debouncedTerm &&
        !isLoading &&
        !error && (
          <Alert.Root status='info' flexWrap='wrap'>
            <Alert.Indicator />
            <Alert.Title>{COPY.noResults.title}</Alert.Title>
            <Alert.Description>
              <RichText
                text={COPY.noResults.body}
                values={{ term: debouncedTerm }}
              />
            </Alert.Description>
          </Alert.Root>
        )}
      {/* <!-- No Match in Selected Ontologies --> */}
      {hasNoMatch && (
        <Alert.Root status='info' flexWrap='wrap'>
          <Alert.Indicator />
          <Alert.Title>
            {suggestions && suggestions.length === 0
              ? COPY.noMatch.title
              : COPY.noMatch.partialTitle}
          </Alert.Title>
          <Alert.Description>
            <RichText
              text={COPY.noMatch.body}
              values={{ term: debouncedTerm }}
            />{' '}
            {hasPartialResults && (
              <Text as='span'>
                <RichText
                  text={COPY.noMatch.partialResults}
                  values={{ label: suggestions[0].label }}
                />{' '}
              </Text>
            )}
          </Alert.Description>
        </Alert.Root>
      )}
    </VStack>
  );
};
