import { Accordion } from '@chakra-ui/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { act, fireEvent, render, screen } from 'src/__tests__/utils/render';
import { formatText } from 'src/components/rich-text';

import { FiltersSection } from '../../components/section';
import FILTERS_COPY from '../../filters-copy.json';

// Puts a text tooltip's content on its trigger, as `data-tooltip`.
jest.mock('src/components/tooltip', () => ({
  __esModule: true,
  default: ({ children, content }: any) =>
    React.isValidElement(children) && typeof content === 'string' ? (
      React.cloneElement(children as React.ReactElement<any>, {
        'data-tooltip': content,
      })
    ) : (
      <>{children}</>
    ),
}));

let mockSelectionControls = true;
let mockTagOption = true;
jest.mock('src/utils/feature-flags', () => ({
  ...jest.requireActual('src/utils/feature-flags'),
  get SHOW_FILTER_SELECTION_CONTROLS() {
    return mockSelectionControls;
  },
  get SHOW_FILTER_SELECTION_TAG_OPTION() {
    return mockTagOption;
  },
}));

jest.mock('next/router', () => ({
  useRouter: () => ({ pathname: '/search' }),
}));

describe('filters/components/section', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSelectionControls = true;
    mockTagOption = true;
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

  describe('selection count and Clear Selection', () => {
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
      screen.queryByRole('button', { name: 'Clear Selection in Topic' });
    const chartToggle = () =>
      screen.getByRole('button', {
        name: formatText(FILTERS_COPY.chartToggle.addLabel, { name: 'Topic' }),
      });

    it('hides the count without a selection', async () => {
      await renderSection({ selectedCount: 0, onClear: jest.fn() });

      expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
    });

    it('disables Clear Selection without a selection', async () => {
      await renderSection({ selectedCount: 0, onClear: jest.fn(), open: true });

      expect(clearButton()).toBeDisabled();
    });

    it('shows the count on the collapsed header, read with the filter name', async () => {
      await renderSection({ selectedCount: 3, onClear: jest.fn() });

      expect(trigger()).toHaveAttribute('aria-expanded', 'false');
      expect(trigger()).toHaveAccessibleName('Topic 3 selected');
    });

    it('puts Clear Selection in the filter body, not the header', async () => {
      const { container } = await renderSection({
        selectedCount: 2,
        onClear: jest.fn(),
        filterId: 'topic',
        onToggleViz: jest.fn(),
      });

      // The body only mounts while the filter is open.
      expect(clearButton()).not.toBeInTheDocument();

      await userEvent.click(trigger());
      const button = await screen.findByRole('button', {
        name: 'Clear Selection in Topic',
      });

      expect(button).toHaveTextContent('Clear Selection');
      expect(
        container.querySelector('[data-part="item-content"]'),
      ).toContainElement(button);
      expect(container.querySelector('h2')).not.toContainElement(button);
    });

    it('clears without closing the filter', async () => {
      const onClear = jest.fn();
      await renderSection({ selectedCount: 2, onClear, open: true });

      await userEvent.click(clearButton()!);

      expect(onClear).toHaveBeenCalledTimes(1);
      expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    });

    it('keeps the original header without SHOW_FILTER_SELECTION_CONTROLS', async () => {
      mockSelectionControls = false;
      const { container } = await renderSection({
        selectedCount: 3,
        onClear: jest.fn(),
        filterId: 'topic',
        onToggleViz: jest.fn(),
        open: true,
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
      await renderSection({ selectedCount: 1, onClear, open: true });

      await userEvent.tab();
      expect(trigger()).toHaveFocus();
      await userEvent.tab();
      expect(clearButton()).toHaveFocus();

      await userEvent.keyboard('{Enter}');

      expect(onClear).toHaveBeenCalledTimes(1);
      // The button is disabled once the selection is gone, so focus moves to
      // the trigger.
      expect(trigger()).toHaveFocus();
    });

    describe('tag style', () => {
      const follows = (a: Node, b: Node) =>
        !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

      it('shows the count as a closable tag between the name and the chevron, in place of Clear Selection', async () => {
        const { container } = await renderSection({
          selectedCount: 3,
          onClear: jest.fn(),
          selectionStyle: 'tag',
          filterId: 'topic',
          onToggleViz: jest.fn(),
          open: true,
        });
        const header = container.querySelector('h2')!;
        const chevron = header.querySelector('[data-part="item-indicator"]')!;
        const tag = screen.getByText('3 selected');

        // Beside the trigger, not in it: its close button is a button.
        expect(trigger()).not.toContainElement(tag);
        expect(trigger()).not.toContainElement(chevron as HTMLElement);
        expect(trigger()).toHaveAccessibleName('Topic');
        expect(trigger()).toHaveAccessibleDescription('3 selected');
        expect(follows(screen.getByText('Topic'), tag)).toBe(true);
        expect(follows(tag, chevron)).toBe(true);
        expect(follows(chevron, chartToggle())).toBe(true);
        // The tag's close button is the only Clear, and it's in the header.
        expect(
          screen.getAllByRole('button', { name: 'Clear Selection in Topic' }),
        ).toHaveLength(1);
        expect(header).toContainElement(clearButton());
        expect(clearButton()).toHaveAttribute(
          'data-tooltip',
          'Clear Selection',
        );
      });

      it('toggles the filter from the tag and the chevron, as from the trigger', async () => {
        const { container } = await renderSection({
          selectedCount: 2,
          onClear: jest.fn(),
          selectionStyle: 'tag',
        });
        const chevron = container.querySelector(
          'h2 [data-part="item-indicator"]',
        )!;

        await userEvent.click(screen.getByText('2 selected'));
        expect(trigger()).toHaveAttribute('aria-expanded', 'true');
        await userEvent.click(chevron);
        expect(trigger()).toHaveAttribute('aria-expanded', 'false');
      });

      it('clears from the tag without toggling the filter, keeping focus in it', async () => {
        const onClear = jest.fn();
        await renderSection({
          selectedCount: 2,
          onClear,
          selectionStyle: 'tag',
        });

        await userEvent.click(clearButton()!);

        expect(onClear).toHaveBeenCalledTimes(1);
        expect(trigger()).toHaveAttribute('aria-expanded', 'false');
        expect(trigger()).toHaveFocus();
      });

      it('shows no tag and no Clear without a selection', async () => {
        await renderSection({
          selectedCount: 0,
          onClear: jest.fn(),
          selectionStyle: 'tag',
          open: true,
        });

        expect(screen.queryByText(/selected/)).not.toBeInTheDocument();
        expect(clearButton()).not.toBeInTheDocument();
      });

      it('is ignored without SHOW_FILTER_SELECTION_TAG_OPTION', async () => {
        mockTagOption = false;
        await renderSection({
          selectedCount: 3,
          onClear: jest.fn(),
          selectionStyle: 'tag',
          open: true,
        });

        expect(trigger()).toHaveAccessibleName('Topic 3 selected');
        expect(clearButton()).toHaveTextContent('Clear Selection');
      });
    });
  });
});
