import { FormattedResource } from 'src/utils/api/types';

export interface ResourceBannerProps {
  data?: FormattedResource;
}

export interface BannerDate {
  /** The field the date comes from: unique, so it keys the chip. */
  property: 'date' | 'datePublished' | 'dateCreated' | 'dateModified';
  label?: string;
  value: string;
}
