import type { BrushProps } from '@visx/brush';

/**
 * Instance type of visx's `BaseBrush` (what `Brush`'s `innerRef` receives).
 * visx 4 exports only its props/state types from `@visx/brush` and blocks the
 * old `@visx/brush/lib/BaseBrush` deep import, so derive it from `innerRef`.
 */
export type BaseBrush = NonNullable<
  NonNullable<BrushProps['innerRef']>['current']
>;
