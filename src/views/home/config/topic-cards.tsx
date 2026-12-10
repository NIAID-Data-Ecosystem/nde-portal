import HOME_COPY from 'configs/content/home.json';
import React from 'react';
import { RichText } from 'src/components/rich-text';
import { ImageCardProps } from 'src/views/home/components/ImageCard';

/**
 * Cards for the home page's "Find Resources By Topic" section. The copy lives
 * in configs/content/home.json (`topics.cards`). `id` is for the React key:
 * take it out before spreading a card onto `ImageCard`, or it becomes the
 * card's DOM `id`.
 */
export const TOPIC_CARDS: (Pick<
  ImageCardProps,
  'title' | 'titleHref' | 'description' | 'imageProps'
> & { id: string })[] = HOME_COPY.topics.cards.map(card => ({
  id: card.id,
  title: card.title,
  titleHref: card.href,
  description: <RichText text={card.description} />,
  imageProps: card.image,
}));
