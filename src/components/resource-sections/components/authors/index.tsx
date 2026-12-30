import {
  Box,
  HStack,
  Icon,
  IconButton,
  IconButtonProps,
  Image,
  Link as ChakraLink,
  List,
  Separator,
  Text,
} from '@chakra-ui/react';
import RESOURCES_COPY from 'configs/content/resources.json';
import React from 'react';
import { FaGlobe, FaRegEnvelope } from 'react-icons/fa6';
import { DetailsAccordion } from 'src/components/details-accordion';
import { Link } from 'src/components/link';
import { formatText } from 'src/components/rich-text';
import Tooltip from 'src/components/tooltip';
import { Author, FormattedResource } from 'src/utils/api/types';
import {
  formatAuthorName,
  formatAuthorsList2String,
} from 'src/utils/helpers/authors';

const COPY = RESOURCES_COPY.authors;

// Labels for the role codes some sources send (`STUDY_DIRECTOR`). Any other
// role is shown as the API sends it.
const ROLE_LABELS: Record<string, string> = COPY.roles;

// The collapsed summary names this many authors before truncating to "et al".
const MAX_SUMMARY_AUTHORS = 10;

const isOrcid = (value?: string | null): value is string =>
  !!value?.includes('orcid');

// Prepend the ORCID domain if the identifier is missing it.
const formatOrcid = (id: string) =>
  /https?:\/\/orcid\.org\//.test(id)
    ? id
    : `https://orcid.org/${id.replace(/^\//, '')}`;

// Whether the author has fields that are only shown in the expanded list.
const hasDetails = ({ affiliation, email, url, role, identifier }: Author) =>
  !!(affiliation?.name || email || url || role || isOrcid(identifier));

interface ContactLinkCopy {
  tooltip: string;
  ariaLabel: string;
}

const ContactLink = ({
  copy,
  authorName,
  href,
  isExternal,
  children,
  ...props
}: {
  copy: ContactLinkCopy;
  authorName: string;
  href: string;
  isExternal?: boolean;
  children: React.ReactNode;
} & IconButtonProps) => (
  <Tooltip content={copy.tooltip}>
    <IconButton
      asChild
      size='2xs'
      colorPalette='blue'
      variant='subtle'
      {...props}
    >
      <ChakraLink
        href={href}
        // Every author in the list has these links, so each names its author.
        aria-label={
          authorName
            ? formatText(copy.ariaLabel, { name: authorName })
            : copy.tooltip
        }
        // display='flex'
        {...(isExternal && { target: '_blank', rel: 'noopener noreferrer' })}
      >
        {children}
      </ChakraLink>
    </IconButton>
  </Tooltip>
);

// Icon links to the author's website, email and ORCID profile.
const AuthorContacts = (author: Author) => {
  const { url, email, identifier } = author;
  const website = isOrcid(url) ? null : url;
  const orcid = [url, identifier].find(isOrcid);

  if (!website && !email && !orcid) {
    return null;
  }
  const authorName = formatAuthorName(author).trim();
  return (
    <HStack gap={2} mx={1} pl={1.5}>
      <Separator borderColor='gray.300' height='1rem' orientation='vertical' />

      {website && (
        <ContactLink
          copy={COPY.contactLinks.website}
          authorName={authorName}
          href={website}
          isExternal
        >
          <Icon as={FaGlobe} />
        </ContactLink>
      )}
      {email && (
        <ContactLink
          copy={COPY.contactLinks.email}
          authorName={authorName}
          href={`mailto:${email}`}
        >
          <Icon as={FaRegEnvelope} />
        </ContactLink>
      )}
      {orcid && (
        <ContactLink
          copy={COPY.contactLinks.orcid}
          authorName={authorName}
          href={formatOrcid(orcid)}
          isExternal
          colorPalette='green'
        >
          <Image
            src='https://info.orcid.org/wp-content/uploads/2019/11/orcid_16x16.png'
            alt=''
            boxSize={4}
            flexShrink={0}
            objectFit='contain'
          />
        </ContactLink>
      )}
    </HStack>
  );
};

// A summary of the resource's authors that expands into each author's role, contact links and affiliation, when any are available.
const ResourceAuthors = ({
  authors,
}: {
  authors: FormattedResource['author'];
}) => {
  if (!authors?.length) {
    return null;
  }

  // Authors with details get a line each; otherwise the list reads as a sentence.
  const showAsList = authors.some(hasDetails);
  // Only offer to expand when the list shows more than the summary.
  const isExpandable = showAsList || authors.length > MAX_SUMMARY_AUTHORS;

  // Not a heading: when expandable it sits inside the accordion's button. Styled
  // as the heading it used to be (the heading recipe's font family and color).
  const summary = (
    <Text
      as='span'
      display='block'
      fontFamily='heading'
      fontSize='sm'
      color='text.heading'
      fontWeight='light'
      lineHeight='moderate'
    >
      {formatAuthorsList2String(authors, ',', MAX_SUMMARY_AUTHORS)}
    </Text>
  );

  if (!isExpandable) {
    return (
      <Box
        px={[4, 6]}
        py={2}
        width='100%'
        borderBottom='1px solid'
        borderColor='gray.200'
      >
        {summary}
      </Box>
    );
  }

  return (
    <DetailsAccordion
      summary={summary}
      borderBottom='1px solid'
      borderColor='gray.200'
      fontSize='sm'
      bodyProps={{ bg: 'gray.50' }}
      css={{
        '--accordion-padding-x': 'var(--chakra-spacing-6)',
      }}
    >
      <List.Root
        flexDirection={showAsList ? 'column' : 'row'}
        flexWrap='wrap'
        lineHeight='moderate'
        pl={0}
      >
        {authors.map((author, i) => {
          const { affiliation, role } = author;
          const isLast = i === authors.length - 1;
          return (
            <List.Item
              key={i}
              display='flex'
              alignItems='center'
              flexWrap='wrap'
              mr={1}
            >
              <Text fontWeight='medium'>
                {!showAsList && isLast
                  ? formatText(COPY.lastAuthor, {
                      name: formatAuthorName(author),
                    })
                  : formatAuthorName(author)}
              </Text>
              {role && (
                <>
                  ,&nbsp;
                  <Text>{ROLE_LABELS[role] ?? role}</Text>
                </>
              )}

              <AuthorContacts {...author} />
              {affiliation?.name && (
                <>
                  ,&nbsp;
                  {affiliation.sameAs ? (
                    <Link href={affiliation.sameAs} isExternal ml={1}>
                      {affiliation.name}
                    </Link>
                  ) : (
                    <Text>{affiliation.name}</Text>
                  )}
                </>
              )}
              {!showAsList && (isLast ? '.' : ',')}
            </List.Item>
          );
        })}
      </List.Root>
    </DetailsAccordion>
  );
};

export default ResourceAuthors;
