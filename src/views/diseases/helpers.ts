import { sendGTMEvent } from '@next/third-parties/google';
import { Params } from 'src/utils/api';
import { APIResourceType } from 'src/utils/formatting/formatResourceType';
import {
  DiseaseCollectionApiResponse,
  DiseasePageProps,
} from 'src/views/diseases/types';
import { getTabIdFromResourceType } from 'src/views/search/config/tabs';
import { UrlObject } from 'url';

import {
  queryFilterObject2String,
  queryFilterString2Object,
} from '../search/components/filters/utils/query-string';

export const normalizeSearchText = (value: string = '') => {
  return value
    .toLowerCase()
    .normalize('NFD') // separates accents from letters
    .replace(/[\u0300-\u036f]/g, '') // removes accents
    .replace(/[^\p{L}\p{N}]+/gu, '') // removes spaces + punctuation
    .trim();
};

/**
 * GTM categories for the disease charts. Fixed values rather than the chart
 * headings, so renaming a heading in diseases.json doesn't rename it in analytics.
 */
export const DISEASE_ANALYTICS_CATEGORIES = {
  dataTypes: 'Data Types',
  sources: 'Data Sources',
  conditionsOfAccess: 'Conditions Of Access',
} as const;

export const trackDiseasesEvent = (event: {
  label: string; // e.g., "Dataset"
  category: string; // e.g., "Data Types Chart"
  linkType: 'legend' | 'chart'; // 'link' for links, 'chart' for chart segments
  value?: number; // optional value, e.g., count associated with "Datasets"
}) => {
  // Send the event to Google Tag Manager
  return sendGTMEvent({
    event: 'disease_to_search', // required by GTM
    label: event.label, // clicked item name
    category: event.category, // chart section or type
    link_type: event.linkType, // custom param to distinguish whether it's a link or chart segment that was clicked
    value: event?.value, // optional value associated with the event
  });
};

// Helper function to generate a URL object for search results.
export const getSearchResultsRoute = ({
  query,
  facet,
  term,
}: {
  query: Params;
  facet?: string;
  term?: string;
}): UrlObject => {
  const q = query.q || '';
  const filters = queryFilterString2Object(query?.extra_filter || '') || {};

  if (facet && term) {
    filters[facet] = [term];
  }

  // Get the tab ID from the facet term if applicable
  const tabId =
    (facet === '@type' && getTabIdFromResourceType(term as APIResourceType)) ||
    undefined;

  return {
    pathname: '/search',
    query: {
      q,
      filters: queryFilterObject2String(filters),
      ...(tabId && { tab: tabId }),
    },
  };
};

// Get Strapi base URL with error handling
const getStrapiBaseUrl = (): string => {
  const url = process.env.NEXT_PUBLIC_STRAPI_API_URL;
  if (!url) {
    throw new Error(
      'NEXT_PUBLIC_STRAPI_API_URL environment variable is required',
    );
  }
  return url;
};

// Determine the correct status based on environment
const getContentStatus = (): string => {
  const isProd = process.env.NEXT_PUBLIC_APP_ENV === 'production';
  return isProd ? 'published' : 'draft';
};

export const processDiseaseDescription = (
  description?: string,
  topic?: string,
): string | undefined => {
  if (!description || !topic) {
    return description;
  }

  const escapedTopic = topic.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(
    String.raw`(?<!\*|_)\b${escapedTopic}\b(?!\*|_)`,
    'gi',
  );

  return description.replace(regex, match => `*${match}*`);
};

export const withtopicEmphasizedDescription = (
  page: DiseasePageProps,
): DiseasePageProps => ({
  ...page,
  topicEmphasizedDescription: processDiseaseDescription(
    page.description,
    page.topic,
  ),
});

// Fetch all disease pages
export const fetchAllDiseasePages = async (): Promise<DiseasePageProps[]> => {
  try {
    const baseUrl = getStrapiBaseUrl();
    const status = getContentStatus();

    const response = await fetch(
      `${baseUrl}/api/diseases?status=${status}&populate=*&sort=title:asc`,
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch diseases: ${response.status}`);
    }

    const apiResponse: DiseaseCollectionApiResponse<DiseasePageProps[]> =
      await response.json();

    return apiResponse.data.map(withtopicEmphasizedDescription);
  } catch (error) {
    console.error('Error fetching disease pages:', error);
    throw error;
  }
};

// Fetch a single disease page by slug
export const fetchDiseaseBySlug = async (
  slug: string,
): Promise<DiseasePageProps> => {
  try {
    const baseUrl = getStrapiBaseUrl();
    const status = getContentStatus();

    const response = await fetch(
      `${baseUrl}/api/diseases?status=${status}&filters[slug][$eq]=${slug}&populate=*`,
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch disease: ${response.status}`);
    }

    const apiResponse: DiseaseCollectionApiResponse<DiseasePageProps[]> =
      await response.json();

    if (!apiResponse.data || apiResponse.data.length === 0) {
      throw new Error(`Disease with slug "${slug}" not found`);
    }

    return withtopicEmphasizedDescription(apiResponse.data[0]);
  } catch (error) {
    console.error('Error fetching disease by slug:', error);
    throw error;
  }
};
