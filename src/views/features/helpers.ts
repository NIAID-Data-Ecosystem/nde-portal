import axios from 'axios';
import { NewsOrEventsObject } from 'src/pages/updates';

import { FeaturedPageProps, FeaturedQueryParams } from './types';

export const fetchFeaturedContent = async (
  slug: string | string[],
): Promise<FeaturedPageProps | null> => {
  try {
    const isProd = process.env.NEXT_PUBLIC_APP_ENV === 'production';

    const featured = await axios.get(
      `${
        process.env.NEXT_PUBLIC_STRAPI_API_URL
      }/api/features?populate=*&filters[$and][0][slug][$eqi]=${slug}&status=${
        isProd ? 'published' : 'draft'
      }`,
    );
    if (
      !featured.data ||
      !featured.data.data ||
      featured.data.data.length === 0
    ) {
      return null;
    }
    return featured.data.data[0];
  } catch (err) {
    // Rethrow the axios error itself (its response would be undefined after a
    // network failure, which react-query doesn't treat as an error). The page
    // shows the server-error message, so log the details here.
    console.error('Error fetching featured content:', err);
    throw err;
  }
};

export const fetchAllFeaturedPages = async (params?: FeaturedQueryParams) => {
  try {
    const isProd = process.env.NEXT_PUBLIC_APP_ENV === 'production';

    const featuredPages = await axios.get<{ data: FeaturedPageProps[] }>(
      `${process.env.NEXT_PUBLIC_STRAPI_API_URL}/api/features`,
      {
        params: {
          populate: '*',
          status: isProd ? 'published' : 'draft',
          sort: { publishedAt: 'desc', updatedAt: 'desc' },
          paginate: { page: 1, pageSize: 100 },
          ...params,
        },
      },
    );
    return featuredPages.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(error.response?.statusText || 'An error occurred');
    }
    throw error; // Re-throw the error for useQuery to handle
  }
};

const MAX_SHORT_DESCRIPTION_LENGTH = 160;

export const transformFeaturedContentForCarousel = (
  data: FeaturedPageProps[],
): NewsOrEventsObject[] => {
  if (!data) return [];
  return data.map(item => {
    return {
      ...item,
      name: item.title,
      type: 'feature',
      description: item.content,
      shortDescription:
        item?.abstract?.slice(0, MAX_SHORT_DESCRIPTION_LENGTH) || '',
      image: item.thumbnail,
    };
  });
};
