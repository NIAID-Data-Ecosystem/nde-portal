import {
  Checkbox,
  Flex,
  HStack,
  Text as ChakraText,
  VisuallyHidden,
  VStack,
} from '@chakra-ui/react';
import { animated, useSpring } from '@react-spring/web';
import { Annotation, HtmlLabel } from '@visx/annotation';
import { localPoint } from '@visx/event';
import { Group } from '@visx/group';
import { PatternLines } from '@visx/pattern';
import { useParentSize } from '@visx/responsive';
import { scaleBand, scaleLinear, scaleLog } from '@visx/scale';
import { Bar } from '@visx/shape';
import {
  TooltipWithBounds,
  useTooltip,
  useTooltipInPortal,
} from '@visx/tooltip';
import DISEASES_COPY from 'configs/content/diseases.json';
import GLOBAL_COPY from 'configs/content/global.json';
import NextLink from 'next/link';
import React, { useId, useMemo, useState } from 'react';
import { InfoLabel } from 'src/components/info-label';
import { formatText, pluralForm } from 'src/components/rich-text';
import {
  customTooltipStyles,
  TooltipBody,
  TooltipSubtitle,
  TooltipTitle,
  TooltipWrapper,
} from 'src/components/visualizations/tooltip/index';
import { MetadataSource } from 'src/hooks/api/types';
import { system } from 'src/theme';
import { FacetTerm } from 'src/utils/api/types';
import { UrlObject } from 'url';

import { getFillColor } from '../../chart-utils';

export interface SourceFacet {
  term: FacetTerm['term'];
  count: FacetTerm['count'];
  type: string;
  info: Pick<
    MetadataSource['sourceInfo'],
    'abstract' | 'genre' | 'identifier' | 'name' | 'description'
  > | null;
}

interface BarChartProps {
  /** Unique identifier for the chart. */
  id: string;

  /** Accessibilty title for the chart. */
  title: string;

  /** Accessibility description for the chart. */
  description: string;

  /** Data for the chart. */
  data: { terms: SourceFacet[]; total: number };

  /** Default dimensions of the chart in pixels */
  defaultDimensions: {
    width: number;
    height: number;
    margin: { top: number; right: number; bottom: number; left: number };
  };

  /** State of the data loading. */
  loading?: boolean;

  /** Function to get the route for a given term. */
  getRoute: (term: string) => UrlObject;

  /** Callback for handling click events on a bar. */
  handleGATracking: (event: { label: string; count: number }) => void;

  /** Whether to apply logarithmic scaling to values. @default true */
  useLogScale?: boolean;
}

const { iid, generalist } = GLOBAL_COPY.researchDomains;

// The tooltip names a source's genres with the legend's labels.
const GENRE_LABELS: Record<string, string> = {
  IID: iid.label,
  Generalist: generalist.label,
};

const barStyles = { minHeight: 10, padding: 25, rx: 2.5 };
const domainStyles = {
  IID: {
    fillOpacity: 0.6,
    stroke: system.token('colors.text.placeholder'),
  },
  Generalist: {
    fill: system.token('colors.text.placeholder'),
    fillOpacity: 0.2,
  },
};

export const BarChart = ({
  id,
  title,
  description,
  data,
  defaultDimensions,
  loading,
  getRoute,
  handleGATracking,
  useLogScale = false,
}: BarChartProps) => {
  // State: whether to apply log scale or raw counts
  const [applyLogScale, setApplyLogScale] = useState<boolean>(useLogScale);
  // The log-scale InfoLabel is the checkbox's label, so the checkbox carries
  // its description instead of a nested info button.
  const logScaleDescriptionId = useId();

  const { height, margin } = defaultDimensions;
  const { parentRef, width } = useParentSize({
    debounceTime: 150,
    initialSize: { width: defaultDimensions.width, height },
    ignoreDimensions: ['height'],
  });

  const xMax = useMemo(() => {
    return width - margin.left - margin.right;
  }, [width, margin]);

  // Adjusted full height based on minBarHeight
  const numBars = data.terms.length;
  const idealBarHeight = barStyles.minHeight + barStyles.padding;

  const yMax = idealBarHeight * numBars;

  // Calculate the usable chart area.
  const svgWidth = width + margin.left + margin.right;
  const svgHeight = yMax + margin.top + margin.bottom;

  // Scales
  const xScale = useMemo(() => {
    return applyLogScale
      ? scaleLog({
          range: [0, xMax],
          domain: [1, Math.max(...data.terms.map(d => d.count))],
        })
      : scaleLinear({
          range: [0, xMax],
          domain: [0, Math.max(...data.terms.map(d => d.count))],
        });
  }, [xMax, data, applyLogScale]);

  const yScale = useMemo(
    () =>
      scaleBand({
        range: [0, yMax],
        domain: data.terms.map(d => d.term),
        paddingInner: 0,
        paddingOuter: 0,
        round: true,
      }),
    [yMax, data],
  );

  // For the tooltip
  const { containerRef } = useTooltipInPortal({
    detectBounds: true,
    scroll: true,
  });

  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<SourceFacet>();

  const handlePointerMove = (
    event:
      | React.PointerEvent<SVGGElement>
      | React.FocusEvent<SVGGElement, Element>,
    datum: SourceFacet,
  ) => {
    const targetEl = (event.target as SVGPathElement)?.ownerSVGElement;
    if (!targetEl) return;
    const coords = localPoint(targetEl, event);

    showTooltip({
      tooltipLeft: coords?.x || 0,
      tooltipTop: coords?.y || 0,
      tooltipData: datum,
    });
  };

  return (
    <>
      <Flex justifyContent='space-between' alignItems='flex-end'>
        {/* Toggle for log scale */}
        <Checkbox.Root
          onCheckedChange={() => setApplyLogScale(!applyLogScale)}
          alignSelf='flex-end'
          checked={applyLogScale}
          // v2's default colorScheme; v3 leaves the control fill empty without a palette.
          colorPalette='blue'
        >
          <Checkbox.HiddenInput aria-describedby={logScaleDescriptionId} />
          <Checkbox.Control>
            <Checkbox.Indicator />
          </Checkbox.Control>
          <Checkbox.Label>
            <InfoLabel
              descriptionId={logScaleDescriptionId}
              tooltipProps={{
                content: DISEASES_COPY.common.logScale.tooltip,
              }}
            >
              {DISEASES_COPY.common.logScale.label}
            </InfoLabel>
          </Checkbox.Label>
        </Checkbox.Root>
        <Legend id={`${id}-iidpattern-swatch`} />
      </Flex>
      <div ref={parentRef} style={{ width: '100%', height: `${svgHeight}px` }}>
        <div
          ref={containerRef}
          style={{ position: 'relative', width: svgWidth, height: svgHeight }}
        >
          {/* Accessible title + description */}
          <VisuallyHidden>
            <p id={`${id}-chart-title`}>{title}</p>
            <p id={`${id}-chart-desc`}>{description}</p>
          </VisuallyHidden>
          {/* role="group" (not "img"): the chart contains focusable <a> bars,
              and a role="img" must not nest interactive controls
              (nested-interactive); a labelled group legitimately can. */}
          <svg
            role='group'
            width={svgWidth}
            height={svgHeight}
            aria-labelledby={`${id}-chart-title`}
            aria-describedby={`${id}-chart-desc`}
          >
            <IIDPattern id={`${id}-iidpattern`} />
            <Group top={margin.top} left={margin.left}>
              {data.terms.map(datum => {
                const { term, count } = datum;
                const barWidth = xScale(count) || 0;
                const barHeight = yScale.bandwidth() - barStyles.padding;
                const barX = 0;
                const barY = (yScale(term) || 0) + barStyles.padding;
                const fill = getFillColor(datum.type);
                return (
                  <NextLink
                    key={`bar-${term}`}
                    onClick={() =>
                      handleGATracking({
                        label: datum?.info?.name || term,
                        count,
                      })
                    }
                    href={getRoute(datum.term)}
                    passHref
                  >
                    <Group
                      onPointerMove={e => handlePointerMove(e, datum)}
                      onPointerLeave={hideTooltip}
                      onFocus={e => handlePointerMove(e, datum)}
                      onBlur={() => hideTooltip}
                    >
                      {/* filled default bar (rendered to fill the full width for hover purposes) */}
                      <Bar
                        x={barX}
                        y={barY}
                        width={xMax}
                        height={barHeight}
                        fill={domainStyles['Generalist'].fill}
                        fillOpacity={domainStyles['Generalist'].fillOpacity}
                        rx={barStyles.rx}
                      />

                      {/* bar with pattern (rendered to fill the full width for hover purposes) */}
                      {datum.info?.genre?.includes('IID') && (
                        <Bar
                          x={barX}
                          y={barY}
                          width={xMax}
                          height={barHeight}
                          fill={`url(#${id}-iidpattern)`}
                          fillOpacity={domainStyles['IID'].fillOpacity}
                          rx={barStyles.rx}
                        />
                      )}

                      {/* bar filled with color matching type */}
                      <AnimatedRect
                        bar={{
                          data: datum,
                          x: barX,
                          y: barY,
                          height: barHeight,
                          width: barWidth,
                          fill,
                          rx: barStyles.rx,
                        }}
                      />

                      {/* labels */}
                      <Annotation
                        x={barX}
                        y={barY}
                        dy={Math.max(0 - barStyles.padding / 2, 0 - 6)}
                      >
                        <HtmlLabel
                          showAnchorLine={false}
                          horizontalAnchor='start'
                          verticalAnchor='end'
                          containerStyle={{
                            overflow: 'hidden',
                            pointerEvents: 'none',
                            width: `${xMax}px`,
                          }}
                        >
                          <ChakraText
                            color='text.heading'
                            fontSize='xs'
                            lineHeight='normal'
                            maxWidth={`${xMax}px`}
                            lineClamp={1}
                            visibility={loading ? 'hidden' : 'visible'}
                          >
                            {datum?.info?.name || datum.term} |{' '}
                            {datum.count.toLocaleString()}
                          </ChakraText>
                        </HtmlLabel>
                      </Annotation>
                    </Group>
                  </NextLink>
                );
              })}
            </Group>
          </svg>

          {/* Tooltip */}
          {!loading && tooltipOpen && tooltipData && (
            <TooltipWithBounds
              key={Math.random()}
              data-testid='tooltip'
              left={tooltipLeft}
              top={tooltipTop}
              style={{
                ...customTooltipStyles,
                borderTopColor: getFillColor(tooltipData.type),
              }}
              aria-live='polite'
            >
              <TooltipWrapper showsSearchHint>
                <TooltipTitle>
                  {tooltipData.info?.name || tooltipData.term}
                </TooltipTitle>
                <TooltipSubtitle>
                  {tooltipData.info?.genre
                    ?.map(genre => GENRE_LABELS[genre] ?? genre)
                    .join(', ')}{' '}
                  |{' '}
                  {formatText(
                    pluralForm(
                      DISEASES_COPY.common.resultCount,
                      tooltipData.count,
                    ),
                    { count: tooltipData.count.toLocaleString() },
                  )}
                </TooltipSubtitle>

                <TooltipBody>{tooltipData.info?.abstract}</TooltipBody>
              </TooltipWrapper>
            </TooltipWithBounds>
          )}
        </div>
      </div>
    </>
  );
};

export const AnimatedRect = ({
  bar,
}: {
  bar: {
    data: SourceFacet;
    x: number;
    y: number;
    height: number;
    width: number;
    fill: string;
    rx: number;
  };
}) => {
  const spring = useSpring({
    width: bar.width,
  });
  return (
    <animated.rect
      x={bar.x}
      y={bar.y}
      width={spring.width}
      height={bar.height}
      fill={bar.fill}
      rx={barStyles.rx}
    />
  );
};

const IIDPattern = ({ id }: { id: string }) => {
  return (
    <PatternLines
      id={id}
      width={6}
      height={6}
      // stroke='black'
      stroke={system.token('colors.text.placeholder')}
      strokeWidth={1}
      orientation={['diagonal']}
    />
  );
};

const Legend = ({ id }: { id: string }) => {
  const swatchSize = 16;
  return (
    <VStack alignItems='flex-start' gap={1}>
      {/* IID Pattern Swatch */}
      <HStack>
        <svg width={swatchSize} height={swatchSize}>
          <IIDPattern id={id} />
          <rect
            width={swatchSize}
            height={swatchSize}
            fill={`url(#${id})`}
            fillOpacity={domainStyles['IID'].fillOpacity}
            stroke={domainStyles['IID'].stroke}
          />
        </svg>
        <InfoLabel tooltipProps={{ content: iid.description }} fontSize='xs'>
          {iid.label}
        </InfoLabel>
      </HStack>
      {/* Generalist Plain Placeholder */}
      <HStack>
        <svg width={swatchSize} height={swatchSize}>
          <rect
            width={swatchSize}
            height={swatchSize}
            fill={domainStyles['Generalist'].fill}
            fillOpacity={domainStyles['Generalist'].fillOpacity}
          />
        </svg>
        <InfoLabel
          tooltipProps={{ content: generalist.description }}
          fontSize='xs'
        >
          {generalist.label}
        </InfoLabel>
      </HStack>
    </VStack>
  );
};
