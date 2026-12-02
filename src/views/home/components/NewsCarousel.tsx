import {
  Badge,
  Box,
  Card,
  Flex,
  Heading,
  HStack,
  Image,
  Span,
  Text,
} from '@chakra-ui/react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import HOME_COPY from 'configs/content/home.json';
import NextLink from 'next/link';
import React from 'react';
import { Carousel } from 'src/components/carousel';
import { InternalLinkButton } from 'src/components/internal-link-button';
import { Link } from 'src/components/link';
import { formatText } from 'src/components/rich-text';
import { fetchEvents, NewsOrEventsObject } from 'src/pages/updates';
import { formatDate } from 'src/utils/api/helpers';
import {
  fetchAllFeaturedPages,
  transformFeaturedContentForCarousel,
} from 'src/views/features/helpers';

interface NewsCarouselProps {
  news: NewsOrEventsObject[];
  events: NewsOrEventsObject[];
  features: NewsOrEventsObject[];
}

export const NewsCarousel = ({
  news: initialNews,
  events: initialEvents,
  features: initialFeatures,
}: NewsCarouselProps) => {
  const {
    data: carouselCards,
    error,
    isError,
  } = useQuery<
    {
      news: NewsOrEventsObject[];
      events: NewsOrEventsObject[];
      features: NewsOrEventsObject[];
    },
    Error,
    NewsOrEventsObject[]
  >({
    queryKey: ['news', 'events', 'features'],
    queryFn: async () => {
      try {
        // Parallel fetching of news and events using Promise.all
        const [newsResponse, eventsResponse, featuresResponse] =
          await Promise.all([
            fetchNews({ paginate: { page: 1, pageSize: 5 } }),
            fetchEvents({ paginate: { page: 1, pageSize: 5 } }),
            fetchAllFeaturedPages({
              paginate: { page: 1, pageSize: 5 },
            }),
          ]);
        // Mapping data to the expected structure
        const news = newsResponse.news;
        const events = eventsResponse.events;
        const features = transformFeaturedContentForCarousel(featuresResponse);

        return {
          news,
          events,
          features,
        };
      } catch (error: any) {
        // Assuming error is of type any, we throw as type Error for useQuery to handle
        throw new Error(
          `Data fetching error: ${
            error.message || 'An unknown error occurred'
          }`,
        );
      }
    },
    initialData: {
      news: initialNews,
      events: initialEvents,
      features: initialFeatures,
    },
    select: data => {
      if (!data) return [];
      // Combine and sort data from most recent to least recent
      const sortedResults = [
        ...(data?.news || []),
        ...(data?.events || []),
        ...(data?.features || []),
      ].sort((a, b) => {
        // Use publishedAt if available, otherwise fallback to updatedAt
        let dateA = a.publishedAt || a.updatedAt;
        let dateB = b.publishedAt || b.updatedAt;

        return Number(new Date(dateB)) - Number(new Date(dateA));
      });

      return sortedResults;
    },
  });

  if (isError && !carouselCards) {
    return <></>;
  }
  return carouselCards && carouselCards.length > 0 ? (
    <Box
      mt={{ base: 8, sm: 20 }}
      p={{ base: 0, sm: 6 }}
      minH='500px'
      width='100%'
      borderRadius='lg'
    >
      <Heading
        as='h2'
        fontSize='lg'
        color='primary.600'
        fontWeight='normal'
        pb={4}
        mb={4}
        borderBottom='1px solid'
        borderBottomColor='primary.200'
      >
        {HOME_COPY.updates.heading}
      </Heading>

      <Carousel>
        {carouselCards.slice(0, 10).map((carouselCard, idx) => {
          const image = carouselCard?.image
            ? Array.isArray(carouselCard.image)
              ? `${process.env.NEXT_PUBLIC_STRAPI_API_URL}${carouselCard.image[0].url}`
              : `${process.env.NEXT_PUBLIC_STRAPI_API_URL}${carouselCard.image.url}`
            : '/assets/news-thumbnail.png';

          const image_alt_text = carouselCard?.image
            ? Array.isArray(carouselCard.image)
              ? `${carouselCard.image[0].alternativeText}`
              : `${carouselCard.image.alternativeText}`
            : // The fallback thumbnail is decorative: the card's title follows.
              '';

          const card_url =
            carouselCard?.type === 'feature'
              ? `/features/${carouselCard.slug}`
              : `/updates/#${carouselCard.slug}`;
          return (
            <Card.Root
              key={carouselCard.id + idx}
              overflow='hidden'
              size='sm'
              flex={1}
            >
              {image && (
                <Image
                  objectFit='contain'
                  w='100%'
                  maxHeight='100%'
                  src={image}
                  alt={image_alt_text}
                />
              )}

              <Card.Body gap={1}>
                <HStack justifyContent='flex-start' gap={1}>
                  {carouselCard.eventDate && (
                    <Badge colorPalette='primary' variant='solid' size='sm'>
                      {HOME_COPY.updates.badges.event}
                    </Badge>
                  )}

                  {carouselCard.type === 'feature' && (
                    <Badge colorPalette='accent' variant='solid' size='sm'>
                      {HOME_COPY.updates.badges.feature}
                    </Badge>
                  )}
                </HStack>
                <Card.Title>{carouselCard.name}</Card.Title>

                {
                  <Text as='span' fontSize='sm' lineHeight='moderate'>
                    {formatDate(
                      carouselCard.publishedAt || carouselCard.updatedAt,
                    )}{' '}
                    &mdash;
                    {carouselCard.shortDescription}
                    <Link
                      as='span'
                      fontSize='sm'
                      bg='transparent'
                      lineHeight='tall'
                      mx={1}
                      asChild
                    >
                      <NextLink
                        href={card_url}
                        // Every card has this link: name it after the card.
                        aria-label={
                          carouselCard.name
                            ? formatText(HOME_COPY.updates.readMoreAriaLabel, {
                                name: carouselCard.name,
                              })
                            : undefined
                        }
                      >
                        {HOME_COPY.updates.readMore}
                      </NextLink>
                    </Link>
                  </Text>
                }
              </Card.Body>
            </Card.Root>
          );
        })}
      </Carousel>
      <Flex flex={1} justifyContent='center' mt={4}>
        <InternalLinkButton href={HOME_COPY.updates.allUpdates.href}>
          {HOME_COPY.updates.allUpdates.label}
        </InternalLinkButton>
      </Flex>
    </Box>
  ) : (
    <></>
  );
};

interface NewsQueryParams {
  status?: string;
  fields?: string[];
  populate?:
    | {
        [key: string]: {
          fields: string[];
        };
      }
    | string;
  sort?: string;
  paginate?: { page?: number; pageSize?: number };
}

export const fetchNews = async (
  params?: NewsQueryParams,
): Promise<{
  news: NewsOrEventsObject[];
}> => {
  try {
    const isProd = process.env.NEXT_PUBLIC_APP_ENV === 'production';
    // in dev/staging mode, show drafts.
    const news = await axios
      .get(`${process.env.NEXT_PUBLIC_STRAPI_API_URL}/api/news-reports`, {
        params: {
          status: isProd ? 'published' : 'draft',
          populate: '*',
          sort: { publishedAt: 'desc', updatedAt: 'desc' },
          paginate: { page: 1, pageSize: 100 },
          ...params,
        },
      })
      .then(news => {
        return news.data.data.map((item: any) => {
          return {
            ...item,
            slug: item.slug.replace('news-report-', 'updates-'),
          };
        });
      });

    return { news };
  } catch (err: any) {
    throw err.response;
  }
};
