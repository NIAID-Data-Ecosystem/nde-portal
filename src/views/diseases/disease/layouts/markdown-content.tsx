import type { MDXComponents } from 'mdx/types';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useMDXComponents } from 'src/components/mdx/hooks/useMDXComponents';

/**
 *  Function to fill template placeholders with provided variables
 * @param {string} template - The template string containing placeholders.
 * @param {Record<string, string>} vars - An object containing key-value pairs for
 * @returns {string} - The template string with placeholders replaced by corresponding values.
 */

export const fillTemplatePlaceholders = (
  template: string,
  vars: Record<string, string>,
) => {
  return template.replace(/{{(\w+)}}/g, (_, key) => {
    const lowerKey = key.charAt(0).toLowerCase() + key.slice(1);
    const value = vars[lowerKey] ?? vars[key] ?? '';
    const shouldCapitalize = key.charAt(0) !== key.charAt(0).toLowerCase();
    return shouldCapitalize
      ? value.charAt(0).toUpperCase() + value.slice(1)
      : value;
  });
};

export const MarkdownContent = ({
  template,
  replacements,
  mdxComponentsOverrides = {},
}: {
  template: string;
  replacements: Record<string, string>;
  mdxComponentsOverrides?: MDXComponents;
}) => {
  const MDXComponents = useMDXComponents(mdxComponentsOverrides);

  // No rehype-raw: these templates are the page's own copy, which has no HTML.
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={MDXComponents}>
      {fillTemplatePlaceholders(template, replacements)}
    </ReactMarkdown>
  );
};
