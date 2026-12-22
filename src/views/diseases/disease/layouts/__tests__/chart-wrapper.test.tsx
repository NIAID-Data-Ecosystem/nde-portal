import '@testing-library/jest-dom';

import GLOBAL_COPY from 'configs/content/global.json';
import React from 'react';
import { render, screen } from 'src/__tests__/utils/render';
import { ErrorMessage } from 'src/components/error';

import { ChartWrapper } from '../chart-wrapper';
import { SectionDescription, SectionTitle } from '../section';

jest.mock('../section', () => ({
  SectionTitle: jest.fn(({ children }) => <h4>{children}</h4>),
  SectionDescription: jest.fn(({ children }) => <h4>{children}</h4>),
}));

jest.mock('src/components/error', () => ({
  ErrorMessage: jest.fn(({ message }) => <div>{message}</div>),
}));

describe('ChartWrapper', () => {
  it('renders the title and description when provided', () => {
    render(
      <ChartWrapper
        title='Test Title'
        description='Test Description'
        loading={false}
        error={null}
      />,
    );

    // React 19 calls function components with `undefined` as the second
    // argument (React 18 passed a legacy-context `{}`).
    expect(SectionTitle).toHaveBeenCalledWith(
      expect.objectContaining({ children: 'Test Title' }),
      undefined,
    );
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('renders a skeleton loader when loading is true', () => {
    render(<ChartWrapper loading={true} error={null} />);

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders the server-error message, not the developer error, when error is provided', () => {
    const error = new Error('Test Error');
    render(<ChartWrapper loading={false} error={error} />);

    expect(ErrorMessage).toHaveBeenCalledWith(
      expect.objectContaining({ message: GLOBAL_COPY.status.serverError }),
      undefined,
    );
    expect(
      screen.getByText(GLOBAL_COPY.status.serverError),
    ).toBeInTheDocument();
    expect(screen.queryByText('Test Error')).not.toBeInTheDocument();
  });

  it('renders children when loading is false and no error exists', () => {
    render(
      <ChartWrapper loading={false} error={null}>
        <div>Child Content</div>
      </ChartWrapper>,
    );

    expect(screen.getByText('Child Content')).toBeInTheDocument();
  });
});
