import { Accordion } from '@chakra-ui/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { act, fireEvent, render, screen } from 'src/__tests__/utils/render';
import { formatText } from 'src/components/rich-text';

import { FiltersSection } from '../../components/section';
import FILTERS_COPY from '../../filters-copy.json';

jest.mock('src/components/tooltip', () => ({
  __esModule: true,
  default: ({ children }: any) => <>{children}</>,
}));

let mockSelectionControls = true;
jest.mock('src/utils/feature-flags', () => ({
  ...jest.requireActual('src/utils/feature-flags'),
  get SHOW_FILTER_SELECTION_CONTROLS() {
    return mockSelectionControls;
  },
}));

jest.mock('next/router', () => ({
  useRouter: () => ({ pathname: '/search' }),
}));

describe('filters/components/section', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSelectionControls = true;
  });

  it('renders and expands panel content', async () => {
    render(
      <Accordion.Root multiple>
        <FiltersSection id='topic' name='Topic' description='topic description'>
          <div>section-content</div>
        </FiltersSection>
      </Accordion.Root>,
    );

    // zag's accordion trigger responds to a real pointer sequence; a bare
    // fireEvent.click leaves the item closed. Content then mounts through the
    // presence machine, so the assertion has to be async too.
    await userEvent.click(screen.getByRole('button', { name: /topic/i }));
    expect(await screen.findByText('section-content')).toBeInTheDocument();
  });

  it('shows chart toggle in visual-summary mode and invokes callback', () => {
    const onToggleViz = jest.fn();
    render(
      <Accordion.Root multiple>
        <FiltersSection
          id='topic'
          name='Topic'
          description='topic description'
          filterId='topic'
          isVizActive={false}
          onToggleViz={onToggleViz}
        >
          <div>section-content</div>
        </FiltersSection>
      </Accordion.Root>,
    );

    fireEvent.click(
      screen.getByRole('button', {
        name: formatText(FILTERS_COPY.chartToggle.addLabel, { name: 'Topic' }),
      }),
    );
    expect(onToggleViz).toHaveBeenCalledWith('topic');
  });

  describe('selection count and Clear', () => {
    const renderSection = async (props: Record<string, any> = {}) => {
      const result = render(
        <Accordion.Root multiple defaultValue={props.open ? ['topic'] : []}>
          <FiltersSection
            id='topic'
            name='Topic'
            description='topic description'
            {...props}
          >
            <div>section-content</div>
          </FiltersSection>
        </Accordion.Root>,
      );
      await act(async () => {});
      return result;
    };
    const trigger = () => screen.getByRole('button', { name: /^Topic/ });
    const clearButton = () =>
      screen.queryByRole('button', { name: 'Clear Topic Filters' });

    it('shows nothing extra without a selection', async () => {
      await renderSection({ selectedCount: 0, onClear: jest.fn() });

      expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
      expect(clearButton()).not.toBeInTheDocument();
    });

    it('shows the count on the collapsed header, read with the filter name', async () => {
      await renderSection({ selectedCount: 3, onClear: jest.fn() });

      expect(trigger()).toHaveAttribute('aria-expanded', 'false');
      expect(trigger()).toHaveAccessibleName('Topic 3 selected');
    });

    it.each([
      ['collapsed', false],
      ['expanded', true],
    ])('clears without toggling the filter when %s', async (_, open) => {
      const onClear = jest.fn();
      await renderSection({ selectedCount: 2, onClear, open });

      await userEvent.click(clearButton()!);

      expect(onClear).toHaveBeenCalledTimes(1);
      expect(trigger()).toHaveAttribute('aria-expanded', String(open));
    });

    it('toggles the filter from the chevron at the end of the header', async () => {
      const { container } = await renderSection({
        selectedCount: 1,
        onClear: jest.fn(),
        filterId: 'topic',
        onToggleViz: jest.fn(),
      });
      const header = container.querySelector('h2')!;
      const chevron = header.querySelector('[data-part="item-indicator"]')!;

      // Last in the header, and outside the trigger.
      expect(header.lastElementChild).toContainElement(chevron as HTMLElement);
      expect(trigger()).not.toContainElement(chevron as HTMLElement);

      await userEvent.click(chevron);
      expect(trigger()).toHaveAttribute('aria-expanded', 'true');
      await userEvent.click(chevron);
      expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    });

    const chartToggle = () =>
      screen.getByRole('button', {
        name: formatText(FILTERS_COPY.chartToggle.addLabel, { name: 'Topic' }),
      });

    it('puts the chart toggle beside the filter, outside it', async () => {
      const { container } = await renderSection({
        filterId: 'topic',
        onToggleViz: jest.fn(),
      });
      const item = container.querySelector('[data-part="item"]')!;

      expect(item).not.toContainElement(chartToggle());
      expect(item.parentElement).toContainElement(chartToggle());
    });

    it('keeps the original header without SHOW_FILTER_SELECTION_CONTROLS', async () => {
      mockSelectionControls = false;
      const { container } = await renderSection({
        selectedCount: 3,
        onClear: jest.fn(),
        filterId: 'topic',
        onToggleViz: jest.fn(),
      });

      expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
      expect(clearButton()).not.toBeInTheDocument();
      expect(trigger()).toContainElement(
        document.querySelector('[data-part="item-indicator"]') as HTMLElement,
      );
      expect(container.querySelector('h2')).toContainElement(chartToggle());
    });

    it('can be cleared from the keyboard, keeping focus in the filter', async () => {
      const onClear = jest.fn();
      await renderSection({ selectedCount: 1, onClear });

      await userEvent.tab();
      expect(trigger()).toHaveFocus();
      await userEvent.tab();
      expect(clearButton()).toHaveFocus();
      expect(clearButton()).toHaveTextContent('Clear');

      await userEvent.keyboard('{Enter}');

      expect(onClear).toHaveBeenCalledTimes(1);
      // The button is removed once the selection is gone.
      expect(trigger()).toHaveFocus();
    });
  });
});
