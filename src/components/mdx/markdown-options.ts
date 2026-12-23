interface HastNode {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

/**
 * Sets `target` on every link, as react-markdown 8's `linkTarget` prop did
 * (version 9 removed it). List it after any sanitizer, which would remove the
 * attribute.
 *
 * @example rehypePlugins={[rehypeRaw, [rehypeLinkTarget, '_blank']]}
 */
export const rehypeLinkTarget = (target: string) => (tree: HastNode) => {
  const visit = (node: HastNode) => {
    if (node.type === 'element' && node.tagName === 'a') {
      node.properties = { ...node.properties, target };
    }
    node.children?.forEach(visit);
  };
  visit(tree);
};
