// `.md` files import as raw strings (raw-loader, see next.config.js).
declare module '*.md' {
  const content: string;
  export default content;
}
