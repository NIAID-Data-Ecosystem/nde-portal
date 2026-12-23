import { Box, BoxProps, HighlightProps, useHighlight } from '@chakra-ui/react';
import React from 'react';
import ReactMarkdown, {
  type Options as ReactMarkdownOptions,
} from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { rehypeLinkTarget } from 'src/components/mdx/markdown-options';

/**
 * Displays + formats HTML block content.
 */

type PluggableList = NonNullable<ReactMarkdownOptions['rehypePlugins']>;

/*
rehype-sanitize 6 follows GitHub's current allowlist, which dropped these tags
and global attributes that version 5 allowed. Keeping them leaves API content
rendering as it did, `<mark>` above all: the search highlight is built from it.
*/
const PREVIOUSLY_ALLOWED_TAGS = [
  'abbr',
  'bdo',
  'caption',
  'cite',
  'dfn',
  'figcaption',
  'figure',
  'mark',
  'small',
  'time',
  'wbr',
];
const PREVIOUSLY_ALLOWED_ATTRIBUTES = [
  'ariaDescribedBy',
  'ariaHidden',
  'ariaLabel',
  'ariaLabelledBy',
  'disabled',
  'rel',
  'target',
  'type',
  'vSpace',
];

/**
 * For HTML from the API (crawled from source repositories, so untrusted):
 * parse it (rehype-raw), then keep only GitHub's sanitization allowlist —
 * links, formatting, lists, tables, images and the search highlight's
 * `<mark>`. Scripts, iframes, forms, `<style>`, event handlers and inline
 * styles are removed; other disallowed elements are unwrapped to their text.
 * `<style>` is stripped with its contents, as `<script>` is, so CSS never shows
 * as text. CMS content (Strapi) is written in-house and isn't run through this.
 */
export const SANITIZED_HTML_PLUGINS: PluggableList = [
  rehypeRaw,
  [
    rehypeSanitize,
    {
      ...defaultSchema,
      tagNames: [...(defaultSchema.tagNames ?? []), ...PREVIOUSLY_ALLOWED_TAGS],
      attributes: {
        ...defaultSchema.attributes,
        '*': [
          ...(defaultSchema.attributes?.['*'] ?? []),
          ...PREVIOUSLY_ALLOWED_ATTRIBUTES,
        ],
      },
      strip: [...(defaultSchema.strip ?? []), 'style'],
    },
  ],
];

interface DisplayHTMLContentProps extends BoxProps {
  content: string;
  reactMarkdownProps?: Partial<ReactMarkdownOptions>;
  highlightProps?: Omit<HighlightProps, 'children'>;
}

export const DisplayHTMLString: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  if (!children || typeof children !== 'string') {
    return <></>;
  }

  const formatContent = (contentString: DisplayHTMLContentProps['content']) => {
    // replace no break space with breaking space.
    let formattedContent = contentString.replace(/\u00a0/g, ' ');
    return formattedContent;
  };
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[...SANITIZED_HTML_PLUGINS, [rehypeLinkTarget, '_blank']]}
    >
      {formatContent(children)}
    </ReactMarkdown>
  );
};

const formatContent = (contentString: DisplayHTMLContentProps['content']) => {
  // replace no break space with breaking space.
  return contentString
    .replace(/\u00a0|&emsp;/g, ' ')
    .replace(/]]>/g, '\n') // Convert ]]> to newline
    .split('\n')
    .map(line => line.trim())
    .join('\n');
};

export const DisplayHTMLContent: React.FC<DisplayHTMLContentProps> = ({
  content,
  reactMarkdownProps,
  highlightProps,
  css,
  ...props
}) => {
  // Highlight search query in content.
  const chunks = useHighlight({
    text: formatContent(content),
    query: highlightProps?.query || [],
  }).map(chunk => {
    if (chunk.match) {
      return `<mark>${chunk.text}</mark>`;
    }
    return chunk.text;
  });
  if (!content || typeof content !== 'string') {
    return <></>;
  }

  return (
    <Box
      w='100%'
      fontSize='sm'
      flex={1}
      // style={{ whiteSpace: 'pre-line' }}
      css={{
        '& a': {
          color: 'link',
          textDecoration: 'underline',
          _hover: { textDecoration: 'none' },
          wordBreak: 'break-all',
        },

        '& >*': {
          whiteSpace: 'pre-line',
          wordBreak: 'break-word',
        },

        '& mark': {
          px: 0.5,
          bg: 'orange.100',
          color: 'inherit',
          ...highlightProps?.styles,
        },
        ...css,
      }}
      {...props}
    >
      <ReactMarkdown
        {...reactMarkdownProps}
        // After the spread, so a caller's props can't drop GFM or the sanitizing.
        remarkPlugins={[
          ...(reactMarkdownProps?.remarkPlugins ?? []),
          remarkGfm,
        ]}
        rehypePlugins={SANITIZED_HTML_PLUGINS}
      >
        {chunks.join('')}
      </ReactMarkdown>
    </Box>
  );
};
