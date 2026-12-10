import { Box, BoxProps, Button } from '@chakra-ui/react';
import GLOBAL_COPY from 'configs/content/global.json';
import RESOURCES_COPY from 'configs/content/resources.json';
import { useEffect, useId, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { SANITIZED_HTML_PLUGINS } from 'src/components/html-content';
import { InfoLabel } from 'src/components/info-label';
import { Link } from 'src/components/link';
import { RichText } from 'src/components/rich-text';
import { getAccessResourceURL } from 'src/components/source-logo/helpers';
import { FormattedResource } from 'src/utils/api/types';

// Render markdown anchors with the themed Link component so credit text links
// pick up the same color/underline/visited styles as the rest of the portal.
const markdownComponents = {
  a: ({ node, href, children, ...props }: any) => (
    <Link
      href={href}
      isExternal
      wordBreak='break-word'
      textDecoration='underline'
      {...props}
    >
      {children}
    </Link>
  ),
};

interface CreditTextProps extends BoxProps {
  label?: string;
  tooltipLabel?: string;
  data?: FormattedResource;
  noOfLines?: number;
}

export const CreditText = ({
  label,
  tooltipLabel,
  data,
  noOfLines = 3,
  ...rest
}: CreditTextProps) => {
  // Whether text is expanded (full text) or collapsed (3 lines)
  const [expanded, setExpanded] = useState(false);

  // Whether the content currently overflows beyond 3 lines
  const [isOverflowing, setIsOverflowing] = useState(false);

  // Ref to the Text element so we can measure its height
  const containerRef = useRef<HTMLDivElement | null>(null);

  // The toggle's aria-controls target.
  const contentId = useId();

  const source = Array.isArray(data?.includedInDataCatalog)
    ? data?.includedInDataCatalog[0]
    : data?.includedInDataCatalog;
  const accessUrl =
    (source &&
      getAccessResourceURL({
        recordType: data?.['@type'],
        source,
        url: data?.url,
      })) ||
    undefined;

  useEffect(() => {
    if (!containerRef.current) return;
    if (typeof window === 'undefined') return;

    const el = containerRef.current;

    // Check whether the clamped text overflows its container
    const checkOverflow = () => {
      if (!el || expanded) return;
      setIsOverflowing(el.scrollHeight > el.clientHeight);
    };

    checkOverflow();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => {
        checkOverflow();
      });

      observer.observe(el);

      return () => {
        observer.disconnect();
      };
    }

    // Fallback to window resize
    window.addEventListener('resize', checkOverflow);
    return () => {
      window.removeEventListener('resize', checkOverflow);
    };
  }, [data?.creditText, expanded]);

  return (
    <Box {...rest}>
      {/* Optional heading with tooltip */}
      {label && (
        <InfoLabel
          label={label}
          fontWeight='medium'
          tooltipProps={{ content: tooltipLabel || '' }}
        />
      )}
      {/* Collapsed to select number of lines unless expanded */}
      <Box
        ref={containerRef}
        id={contentId}
        color='text.body'
        lineClamp={expanded ? undefined : noOfLines}
      >
        {data?.creditText ? (
          <ReactMarkdown
            rehypePlugins={SANITIZED_HTML_PLUGINS}
            remarkPlugins={[remarkGfm]}
            components={markdownComponents}
          >
            {data?.creditText}
          </ReactMarkdown>
        ) : (
          <RichText
            text={RESOURCES_COPY.sidebar.usage.creditText.fallback}
            components={{
              accessLink: chunks =>
                accessUrl ? (
                  <Link
                    href={accessUrl}
                    isExternal
                    target='_blank'
                    rel='noopener noreferrer'
                  >
                    {chunks}
                  </Link>
                ) : (
                  // No source (or a Resource Catalog without a url): the
                  // sentence stays, without a link that goes nowhere.
                  <>{chunks}</>
                ),
            }}
          />
        )}
      </Box>

      {/* Only show toggle if there's credit text AND it overflows the set noOfLines*/}
      {data?.creditText && isOverflowing && (
        <Button
          variant='unstyled'
          underline
          onClick={() => setExpanded(!expanded)}
          mt={0}
          aria-expanded={expanded}
          aria-controls={contentId}
        >
          {expanded ? GLOBAL_COPY.toggles.hide : GLOBAL_COPY.toggles.showMore}
        </Button>
      )}
    </Box>
  );
};
