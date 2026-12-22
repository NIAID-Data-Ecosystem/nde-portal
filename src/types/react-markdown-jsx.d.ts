// react-markdown 8 types its `components` prop with the global `JSX`
// namespace, which @types/react 19 removed (it is now `React.JSX`). Restore
// only the part react-markdown reads, aliased to React's own definitions.
// Delete this file once react-markdown is on v9+, which imports JSX from react.
import type { JSX as ReactJSX } from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements extends ReactJSX.IntrinsicElements {}
  }
}
