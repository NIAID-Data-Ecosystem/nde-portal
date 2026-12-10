import userEvent from '@testing-library/user-event';
import React from 'react';
import { fireEvent, render, screen } from 'src/__tests__/utils/render';

import { Checkbox } from '../../components/checkbox';

const sendGTMEvent = jest.fn();

jest.mock('@next/third-parties/google', () => ({
  sendGTMEvent: (...args: any[]) => sendGTMEvent(...args),
}));

// v3's Skeleton leaves no loading marker in the DOM, and jsdom does not apply
// the styles it hides its content with, so expose its `loading` prop.
jest.mock('@chakra-ui/react', () => ({
  ...jest.requireActual('@chakra-ui/react'),
  Skeleton: ({ loading, children }: any) => (
    <div data-skeleton-loading={String(loading)}>{children}</div>
  ),
}));

jest.mock('src/components/tooltip', () => ({
  __esModule: true,
  default: ({ children, label }: any) => (
    <div>
      <span data-testid='tooltip-label'>{String(label)}</span>
      {children}
    </div>
  ),
}));

describe('filters/components/checkbox', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders header row when isHeader is true', () => {
    render(
      <Checkbox
        term='header'
        label='Group A'
        count={0}
        isHeader
        loading={false}
        filterName='Source'
      />,
    );

    expect(screen.getByText('Group A')).toBeInTheDocument();
  });

  it('renders split labels and exists label formatting', () => {
    const { rerender } = render(
      <Checkbox
        term='scientific | common'
        label='scientific | common'
        count={3}
        loading={false}
        filterName='Species'
      />,
    );
    expect(screen.getByText('Common')).toBeInTheDocument();
    expect(screen.getByText('Scientific')).toBeInTheDocument();

    // With SHOW_FILTER_SPECIFIED_UNSPECIFIED_LABELS enabled (default outside
    // production), exists terms render as a single word without the filter name.
    rerender(
      <Checkbox
        term='_exists_'
        label='Any'
        count={4}
        loading={false}
        filterName='Keywords'
      />,
    );
    expect(screen.getByText('Specified')).toBeInTheDocument();

    rerender(
      <Checkbox
        term='-_exists_'
        label='No'
        count={4}
        loading={false}
        filterName='Keywords'
      />,
    );
    expect(screen.getByText('Unspecified')).toBeInTheDocument();
  });

  it('tracks GTM event for exists terms only', async () => {
    const { rerender } = render(
      <Checkbox
        term='_exists_'
        label='Any'
        count={1}
        loading={false}
        filterName='Date'
      />,
    );

    await userEvent.click(screen.getByRole('checkbox'));
    expect(sendGTMEvent).toHaveBeenCalledTimes(1);

    rerender(
      <Checkbox
        term='regular'
        label='Regular'
        count={1}
        loading={false}
        filterName='Date'
      />,
    );
    await userEvent.click(screen.getByRole('checkbox'));
    expect(sendGTMEvent).toHaveBeenCalledTimes(1);
  });

  // While the counts update, the option stays readable and selectable; only
  // its count, which may be out of date, is hidden.
  describe('loading states', () => {
    const renderOption = (state: { loading: boolean; isUpdating?: boolean }) =>
      render(
        <Checkbox
          term='Zenodo'
          label='Zenodo'
          count={315}
          filterName='Sources'
          {...state}
        />,
      );

    // Whether `text` is hidden by a loading skeleton around it.
    const isHidden = (text: string) => {
      let el: HTMLElement | null = screen.getByText(text);
      while (el) {
        if (el.getAttribute('data-skeleton-loading') === 'true') return true;
        el = el.parentElement;
      }
      return false;
    };

    it('shows the label and count once loaded', () => {
      renderOption({ loading: false, isUpdating: false });
      expect(isHidden('Zenodo')).toBe(false);
      expect(isHidden('315')).toBe(false);
    });

    it('hides only the count while the counts update', () => {
      renderOption({ loading: false, isUpdating: true });
      expect(isHidden('Zenodo')).toBe(false);
      expect(isHidden('315')).toBe(true);
    });

    it('hides the label and count on first load', () => {
      renderOption({ loading: true });
      expect(isHidden('Zenodo')).toBe(true);
      expect(isHidden('315')).toBe(true);
    });
  });
});
