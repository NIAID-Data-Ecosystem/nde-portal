import { FormattedResource } from 'src/utils/api/types';
import { getSchemaLabel } from 'src/utils/schema-definitions';

import { BannerDate } from './types';

const DATE_FIELDS = ['datePublished', 'dateCreated', 'dateModified'] as const;

// A resource's labelled dates, led by its unlabelled `date` unless that only
// repeats one of them.
export const getBannerDates = (data: FormattedResource): BannerDate[] => {
  // Each date is labelled with its schema label, for the record's type.
  const dates = DATE_FIELDS.flatMap(property => {
    const value = data[property];
    const label = getSchemaLabel(property, {
      type: data['@type'],
      casing: 'title',
    });
    return value ? [{ property, label, value }] : [];
  });
  const { date } = data;
  return date && dates.every(({ value }) => value !== date)
    ? [{ property: 'date', value: date }, ...dates]
    : dates;
};
