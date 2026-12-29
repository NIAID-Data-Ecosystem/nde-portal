// `.md` files import as raw strings (webpack `asset/source`, see next.config.js).
declare module '*.md' {
  const content: string;
  export default content;
}
