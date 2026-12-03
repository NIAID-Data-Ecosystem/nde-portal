import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import { ErrorType, QueryStringError } from 'src/components/error/types';

const QUERY_ERRORS_COPY = ADVANCED_SEARCH_COPY.common.queryErrors;

/**
 * type ValidationConfig
 * @isValid {boolean} - whether the query string is valid or not
 * @errors {QueryStringError} - the error information to display
 */
type ValidationConfig = {
  isValid: boolean;
  error?: QueryStringError;
};

/* Configuration for the validation text */
export const VALIDATION_TEXT_CONFIG: QueryStringError[] = [
  {
    id: 'checkBalancedPunctuation',
    type: 'error' as ErrorType,
    title: QUERY_ERRORS_COPY.unbalancedPunctuation.title,
    message: QUERY_ERRORS_COPY.unbalancedPunctuation.message,
  },
  {
    id: 'checkMissingUnion',
    type: 'error' as ErrorType,
    title: QUERY_ERRORS_COPY.missingUnion.title,
    message: QUERY_ERRORS_COPY.missingUnion.message,
  },
  {
    id: 'unnecessaryUnions',
    type: 'error' as ErrorType,
    title: QUERY_ERRORS_COPY.unnecessaryUnions.title,
    message: QUERY_ERRORS_COPY.unnecessaryUnions.message,
  },
];

/**
 * [checkBalancedPunctuation]:
 * This function checks if the given string has balanced parentheses, quotes, curly braces, and square brackets.
 */
export const checkBalancedPunctuation = (str: string): ValidationConfig => {
  var stack = [];

  const error = VALIDATION_TEXT_CONFIG.find(
    err => err.id === 'checkBalancedPunctuation',
  );

  for (var i = 0; i < str.length; i++) {
    if (str[i] == '(' || str[i] == '{' || str[i] == '[') stack.push(str[i]);
    else if (str[i] == ')') {
      if (stack.pop() != '(') {
        return { isValid: false, error };
      }
    } else if (str[i] == '}') {
      if (stack.pop() != '{') {
        return { isValid: false, error };
      }
    } else if (str[i] == ']') {
      if (stack.pop() != '[') {
        return { isValid: false, error };
      }
    } else if (str[i] === `"`) {
      if (stack.length > 0 && stack[stack.length - 1] === '"') {
        stack.pop();
      } else {
        stack.push('"');
      }
    }
  }
  return {
    isValid: !stack.length,
    error: !stack.length ? undefined : error,
  };
};

/**
 * [checkMissingUnion]:
 * This function checks if the given string has missing union operators between grouped items.
 */
export const checkMissingUnion = (str: string): ValidationConfig => {
  const error = VALIDATION_TEXT_CONFIG.find(
    err => err.id === 'checkMissingUnion',
  );

  let isMissingUnion = false;

  // Tokenize fielded quoted terms as a single token, e.g. field:"Omics Discovery Index (OmicsDI)".
  const regex = /[a-zA-Z0-9_.]+:"[^"]*"|"[^"]*"|\(|\)|AND|OR|NOT|[^\s()]+/g;
  const queryWords = str.match(regex) || [];

  const isUnionOperator = (token: string) =>
    token === 'AND' || token === 'OR' || token === 'NOT';

  // if a closed parenthesis is immediately followed by an open parenthesis, then there is no union operator between them
  if (
    queryWords.some((token, i) => token === ')' && queryWords[i + 1] === '(')
  ) {
    return { isValid: false, error };
  }

  queryWords.forEach((item, i) => {
    if (item.startsWith('(') && i > 0 && queryWords[i - 1]) {
      const prevWord = queryWords[i - 1];

      // If a grouped clause starts after a normal term, a union operator is missing.
      if (
        prevWord.charAt(prevWord.length - 1) !== ':' &&
        prevWord !== '(' &&
        !isUnionOperator(prevWord)
      ) {
        isMissingUnion = true;
      }
    }
    if (
      item.endsWith(')') &&
      i !== queryWords.length - 1 &&
      queryWords[i + 1]
    ) {
      const nextWord = queryWords[i + 1];
      if (nextWord !== ')' && !isUnionOperator(nextWord)) {
        isMissingUnion = true;
      }
    }
  });

  return {
    isValid: !isMissingUnion,
    error: isMissingUnion ? error : undefined,
  };
};

/**
 * [startsOrEndsWithUnion]:
 * This function checks if the given string starts or ends with a union operator unnecessarily.
 */
export const startsOrEndsWithUnion = (str: string): ValidationConfig => {
  if (
    str.split(' ')[0].match(/AND|OR|NOT/) ||
    str.split(' ')[str.split(' ').length - 1].match(/AND|OR|NOT/)
  ) {
    const error = VALIDATION_TEXT_CONFIG.find(
      err => err.id === 'unnecessaryUnions',
    );
    return { isValid: false, error };
  }
  return { isValid: true };
};

/**
 * [removeDuplicateErrors]:
 * Helper function removes duplicate errors from the array of errors.
 * @param errors {QueryStringError[]} - the array of errors
 * @returns {QueryStringError[]} - the array of errors with duplicates removed
 */
export const removeDuplicateErrors = (
  errors: QueryStringError[],
): QueryStringError[] => {
  return errors.filter(
    (value, index, self) =>
      index ===
      // Every error has its own id, so the copy can change freely.
      self.findIndex(t => t.id === value.id),
  );
};
