import { render } from '@testing-library/react';
import React from 'react';
import FrequentlyAsked from 'src/pages/faq';

const mockReplace = jest.fn();

// next-router-mock (wired up globally in jest.setup.js) re-renders on replace
// while the page stays mounted, which loops the redirect effect, so use an
// inert router here instead.
jest.mock('next/router', () => ({
  __esModule: true,
  useRouter: () => ({ replace: mockReplace }),
}));

describe('FAQ page', () => {
  it('renders nothing and redirects to the Knowledge Center FAQ', () => {
    const { container } = render(<FrequentlyAsked />);
    expect(container).toBeEmptyDOMElement();
    expect(mockReplace).toHaveBeenCalledWith(
      '/knowledge-center/frequently-asked-questions',
    );
  });
});
