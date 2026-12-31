import { Tooltip, TooltipWithBounds, useTooltipInPortal } from '@visx/tooltip';
import React from 'react';
import { createPortal } from 'react-dom';

type TooltipInPortalProps = React.ComponentProps<typeof TooltipWithBounds> & {
  /** `containerBounds` from visx's `useTooltipInPortal`. */
  containerBounds: ReturnType<typeof useTooltipInPortal>['containerBounds'];
  /** Flip the tooltip when it would overflow the page. */
  detectBounds?: boolean;
};

/**
 * Renders a visx tooltip in the document body, at coordinates relative to the
 * chart container.
 *
 * Use this instead of the `TooltipInPortal` that `useTooltipInPortal` returns.
 * visx's portal creates its DOM node while rendering and removes it on unmount,
 * so the simulated unmount React 19's StrictMode runs on every newly mounted
 * component deletes the tooltip and makes it flash in development.
 *
 * Only render it once the tooltip is open: it needs `document`.
 */
export const TooltipInPortal = ({
  containerBounds,
  detectBounds = true,
  left = 0,
  top = 0,
  ...props
}: TooltipInPortalProps) => {
  const TooltipComponent = detectBounds ? TooltipWithBounds : Tooltip;

  return createPortal(
    // TooltipWithBounds measures its parent, so keep a wrapper of its own
    // rather than measuring the whole body.
    <div>
      <TooltipComponent
        left={left + containerBounds.left + window.scrollX}
        top={top + containerBounds.top + window.scrollY}
        {...props}
      />
    </div>,
    document.body,
  );
};
