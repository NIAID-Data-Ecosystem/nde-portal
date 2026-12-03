import ADVANCED_SEARCH_COPY from 'configs/content/advanced-search.json';
import { formatText } from 'src/components/rich-text';

const DATE_TERMS_COPY = ADVANCED_SEARCH_COPY.addTerms.termInput.date.terms;

export const getDateQuerystring = ({
  startDate,
  endDate,
}: {
  startDate?: string;
  endDate?: string;
}) => {
  const startQuery = !startDate ? '*' : startDate;
  const endQuery = !endDate ? '*' : endDate;

  let term = '';
  if (!startDate && !endDate) {
    term = DATE_TERMS_COPY.any;
  } else if (startDate && endDate) {
    term = formatText(DATE_TERMS_COPY.between, { startDate, endDate });
  } else if (!startDate) {
    term = formatText(DATE_TERMS_COPY.before, { endDate: endDate as string });
  } else if (!endDate) {
    term = formatText(DATE_TERMS_COPY.after, { startDate });
  }

  return {
    term,
    querystring: `[${startQuery} TO ${endQuery}]`,
  };
};
