import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { useMDXComponents } from 'src/components/mdx/hooks/useMDXComponents';

/** The markdown body of a service notice from the CMS. */
export const NoticeDescription = ({ children }: { children: string }) => {
  const MDXComponents = useMDXComponents();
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
