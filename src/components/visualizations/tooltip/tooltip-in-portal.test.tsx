import { render, screen } from '@testing-library/react';
import React, { StrictMode } from 'react';

import { TooltipInPortal } from './tooltip-in-portal';

const containerBounds = {
  x: 100,
  y: 50,
  left: 100,
  top: 50,
  right: 300,
  bottom: 150,
  width: 200,
  height: 100,
};

describe('TooltipInPortal', () => {
  it.each([true, false])(
    'stays in the document across StrictMode remounts (detectBounds: %s)',
    detectBounds => {
      const ui = (key: number) => (
        <StrictMode>
          <TooltipInPortal
            key={key}
            containerBounds={containerBounds}
            detectBounds={detectBounds}
          >
            Content
          </TooltipInPortal>
        </StrictMode>
      );
      const { rerender, unmount } = render(ui(1));
      expect(screen.getAllByText('Content')).toHaveLength(1);

      rerender(ui(2));
      expect(screen.getAllByText('Content')).toHaveLength(1);

      unmount();
      expect(screen.queryByText('Content')).not.toBeInTheDocument();
    },
  );

  it('offsets the tooltip by the container position', () => {
    render(
      <TooltipInPortal
        containerBounds={containerBounds}
        detectBounds={false}
        left={5}
        top={7}
        offsetLeft={0}
        offsetTop={0}
      >
        Content
      </TooltipInPortal>,
    );
    expect(screen.getByText('Content')).toHaveStyle({
      left: '105px',
      top: '57px',
    });
  });
});
