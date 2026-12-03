import RESOURCES_COPY from 'configs/content/resources.json';
import { FormattedResource } from 'src/utils/api/types';

import { BannerDate } from './types';

const DATE_LABELS = RESOURCES_COPY.banner.dates;

const DATE_FIELDS = [
  { property: 'datePublished', label: DATE_LABELS.datePublished },
  { property: 'dateCreated', label: DATE_LABELS.dateCreated },
  { property: 'dateModified', label: DATE_LABELS.dateModified },
] as const;

// A resource's labelled dates, led by its unlabelled `date` unless that only
// repeats one of them.
export const getBannerDates = (data: FormattedResource): BannerDate[] => {
  const dates = DATE_FIELDS.flatMap(({ property, label }) => {
    const value = data[property];
    return value ? [{ property, label, value }] : [];
  });
  const { date } = data;
  return date && dates.every(({ value }) => value !== date)
    ? [{ property: 'date', value: date }, ...dates]
    : dates;
};
