import RESOURCES_COPY from 'configs/content/resources.json';
import { uniqueId } from 'lodash';
import { formatText } from 'src/components/rich-text';
import { Citation } from 'src/utils/api/types';
import { formatAuthorsList2String } from 'src/utils/helpers/authors';
import { getSchemaLabel } from 'src/utils/schema-definitions';

const COPY = RESOURCES_COPY.overview.citations;

// A citation property's schema label (`citation.<property>`; the same for
// every type).
export const getCitationLabel = (property: string) =>
  getSchemaLabel(`citation.${property}`, {
    type: 'Dataset',
    casing: 'title',
  }) as string;

export const extractJournalDetails = (citation: Citation) => {
  const name = citation.journalName || citation.journalNameAbbrev || '';
  const volumeNumber = citation.volumeNumber
    ? citation.volumeNumber.replace(/[,.]/g, '')
    : '';
  const issueNumber = citation.issueNumber
    ? citation.issueNumber.replace(/[,.]/g, '')
    : '';
  const pagination = citation.pagination || '';
  if (!name && !volumeNumber && !issueNumber && !pagination) {
    return null;
  }
  return {
    key: uniqueId('journal'),
    name,
    volumeNumber,
    issueNumber,
    pagination,
  };
};

export const getCitationComponents = (citation: Citation) => {
  const journal = extractJournalDetails(citation);
  const authors = formatAuthorsList2String(citation.author, ',', 3);
  const year = citation.datePublished
    ? new Date(citation.datePublished).getUTCFullYear().toString()
    : '';
  const pmid = citation.pmid
    ? formatText(COPY.fieldValue, {
        label: getCitationLabel('pmid'),
        value: citation.pmid,
      })
    : '';
  const pmcid = citation.pmcid
    ? formatText(COPY.pmcid, { pmcid: citation.pmcid })
    : '';
  const doi = citation.doi
    ? formatText(COPY.fieldValue, {
        label: getCitationLabel('doi'),
        value: citation.doi,
      })
    : '';
  return [
    authors,
    citation.name,
    citation?.citation,
    journal,
    year,
    pmid,
    pmcid,
    doi,
  ];
};
