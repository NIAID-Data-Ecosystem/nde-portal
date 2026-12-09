import axios from 'axios';
import type { GetStaticPropsResult } from 'next';

// A page stored in Strapi as a single type (about-page, disclaimer-page).
export interface StrapiPageContent {
  name: string;
  description: string;
  subtitle: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

// The page's props: the content, or an error, never both.
export type StrapiPageProps = {
  data: StrapiPageContent | null;
  error: { message: string | null } | null;
};

export const fetchStrapiPage = async (
  endpoint: string,
): Promise<StrapiPageContent> => {
  try {
    const isProd = process.env.NEXT_PUBLIC_APP_ENV === 'production';
    const { data } = await axios.get(
      `${
        process.env.NEXT_PUBLIC_STRAPI_API_URL
      }/api/${endpoint}?populate=*&status=${isProd ? 'published' : 'draft'}`,
    );
    return data.data;
  } catch (err: any) {
    throw {
      ...err.response,
      message: err?.message || '',
      name: err?.name || '',
    };
  }
};

// The message shown when the build-time fetch fails. Strapi describes its own
// errors in the response body, and other HTTP errors get the wording axios
// uses in the browser. With no response at all (Strapi unreachable) there is
// no message, so the page shows its generic server error rather than axios's
// Node error text, which can name internal hosts.
const getBuildErrorMessage = (err: any): string | null => {
  const strapiError = err?.data?.error;
  if (strapiError) {
    return strapiError.status
      ? `Request failed with status code ${strapiError.status}`
      : strapiError.message ?? null;
  }
  return err?.status ? `Request failed with status code ${err.status}` : null;
};

// The body of a Strapi page's getStaticProps. A failed fetch becomes the
// `error` prop rather than failing the build.
export const getStrapiPageStaticProps = async (
  endpoint: string,
): Promise<GetStaticPropsResult<StrapiPageProps>> => {
  try {
    return { props: { data: await fetchStrapiPage(endpoint), error: null } };
  } catch (err: any) {
    return {
      props: { error: { message: getBuildErrorMessage(err) }, data: null },
    };
  }
};
