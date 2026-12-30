import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { MDXComponents as DefaultMDXComponents } from 'src/components/mdx/components';
import { useMDXComponents } from 'src/components/mdx/hooks/useMDXComponents';

// Links take the banner's text color rather than the link blue, visited or not.
// Module-level so links keep a stable component identity across renders.
const NoticeLink = (props: any) =>
  DefaultMDXComponents.a({ ...props, color: 'inherit' });
const mdxOverrides = { a: NoticeLink };

/** The markdown body of a service notice from the CMS. */
export const NoticeDescription = ({ children }: { children: string }) => {
  const MDXComponents = useMDXComponents(mdxOverrides);

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw]}
      components={MDXComponents}
    >
      {children}
    </ReactMarkdown>
  );
};
