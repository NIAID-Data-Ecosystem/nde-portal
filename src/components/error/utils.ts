import { ErrorType, QueryStringError } from 'src/components/error/types';

import ERROR_COPY from './error-copy.json';

const COPY = ERROR_COPY.queryStatus;
const DOCS_HREF = '/knowledge-center/advanced-searching';

interface StatusError extends QueryStringError {
  relatedLinks?: {
    label: string;
    href: string;
    isExternal?: boolean;
  }[];
}
export const getQueryStatusError = (error: {
  status: string;
}): StatusError | undefined => {
  if (error) {
    const errorStatus = error.status;

    if (+errorStatus === 400) {
      return {
        id: 'bad-request',
        type: 'error' as ErrorType,
        title: COPY.badRequest.title,
        message: COPY.messages.checkQuery,
        relatedLinks: [
          {
            label: COPY.docsLinks.long,
            href: DOCS_HREF,
            isExternal: true,
          },
        ],
      };
    }

    if (+errorStatus === 404) {
      return {
        id: 'not-found',
        type: 'error' as ErrorType,
        title: COPY.notFound.title,
        message: COPY.messages.checkQuery,
        relatedLinks: [
          {
            label: COPY.docsLinks.long,
            href: DOCS_HREF,
            isExternal: true,
          },
        ],
      };
    }

    if (+errorStatus === 429) {
      return {
        id: 'too-many',
        type: 'error' as ErrorType,
        title: COPY.tooManyRequests.title,
        message: COPY.tooManyRequests.message,
        relatedLinks: [
          {
            label: COPY.docsLinks.short,
            href: DOCS_HREF,
            isExternal: true,
          },
        ],
      };
    }

    if (+errorStatus === 500) {
      return {
        id: 'internal-server-error',
        type: 'error' as ErrorType,
        title: COPY.internalServerError.title,
        message: COPY.internalServerError.message,
      };
    }

    if (+errorStatus === 503) {
      return {
        id: 'service-unavailable',
        type: 'error' as ErrorType,
        title: COPY.serviceUnavailable.title,
        message: COPY.messages.wildcards,
        relatedLinks: [
          {
            label: COPY.docsLinks.short,
            href: DOCS_HREF,
            isExternal: true,
          },
        ],
      };
    }
    if (+errorStatus === 504) {
      return {
        id: 'gateway-timeout',
        type: 'error' as ErrorType,
        title: COPY.gatewayTimeout.title,
        message: COPY.messages.wildcards,
        relatedLinks: [
          {
            label: COPY.docsLinks.short,
            href: DOCS_HREF,
            isExternal: true,
          },
        ],
      };
    }
  }
};
