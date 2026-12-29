import { Box, Icon, Stack, Text, VisuallyHidden } from '@chakra-ui/react';
import { Group } from '@visx/group';
import { PatternLines } from '@visx/pattern';
import { scaleLinear } from '@visx/scale';
import { useTooltip, useTooltipInPortal } from '@visx/tooltip';
import SOURCES_COPY from 'configs/content/sources.json';
import React, { useCallback, useMemo } from 'react';
import { FaCircleCheck, FaRegCircleUp } from 'react-icons/fa6';
import { getTooltipDetails } from 'src/components/metadata-completeness-badge/helpers';
import { formatText, RichText } from 'src/components/rich-text';
import Tooltip from 'src/components/tooltip';
import { MetadataSource } from 'src/hooks/api/types';
import { system } from 'src/theme';

const COPY = SOURCES_COPY.compatibilityBadge;

// Names used instead of the schema's label, by field. Temporary, until the
// schema's `dateProcessed` label is fixed: it says "Date the sample was
// collected".
const FIELD_LABELS: Record<string, string> = COPY.fieldLabels;

interface Bin {
  count: number;
  field: string;
  label: string;
  type: string;
  augmented: number | null;
}

const primary2 = system.token('colors.pink.500');
const secondary2 = system.token('colors.secondary.500');

const colorMax = (bins: Bin[]) =>
  bins.reduce((m, b) => Math.max(m, b.count), 0);

const rectColorScale = (bins: Bin[], type?: string) => {
  const colorPalette = !type
    ? [primary2, primary2]
    : type === 'required'
    ? [primary2, primary2]
    : [secondary2, secondary2];

  return scaleLinear<string>({
    range: colorPalette,
    domain: [0, colorMax(bins)],
  });
};

export type HeatmapProps = {
  width: number;
  height?: number;
  data: MetadataSource['sourceInfo']['metadata_completeness'];
  margin?: { top: number; right: number; bottom: number; left: number };
};

export const defaultMargin = { top: 0, left: 0, right: 0, bottom: 0 };

// Fixed bin sizing — bins wrap to the next row when they exceed the parent width.
const BIN_SIZE = 14;
const BIN_GAP = 2;
const LABEL_HEIGHT = 18;
const CATEGORY_GAP = 10;
const RADIUS = 2;
const ICON_SIZE = 10;

let tooltipTimeout: number;

interface ToolTipData extends Bin {
  categoryLabel: string;
  theme: string;
}

// One bin per scored field, sorted alphabetically so they read left-to-right,
// top-to-bottom. The labels are Dataset's: most sources hold datasets, and the
// scored fields have the same label for every type.
const getBins = (
  type: 'required' | 'recommended',
  fields: Record<string, number>,
  augmented: Record<string, number>,
): Bin[] =>
  getTooltipDetails(Object.keys(fields), 'Dataset')
    .map(({ label, subLabel, property }) => ({
      label:
        FIELD_LABELS[property] ?? (subLabel ? `${label} (${subLabel})` : label),
      field: property,
      count: fields[property],
      augmented: augmented[property] || null,
      type,
    }))
    .sort((a, b) => a.label.localeCompare(b.label));

// Field names, for the screen-reader summary.
const listFields = (bins: Bin[]) =>
  bins
    .map(bin => bin.label)
    .filter(Boolean)
    .join(', ');

export const CompatibilityBadge = ({
  width,
  data,
  margin = defaultMargin,
}: HeatmapProps) => {
  const {
    tooltipData,
    tooltipLeft,
    tooltipTop,
    tooltipOpen,
    showTooltip,
    hideTooltip,
  } = useTooltip<ToolTipData>();

  const { containerRef, TooltipInPortal } = useTooltipInPortal({
    detectBounds: false,
    scroll: true,
  });

  const required = getBins(
    'required',
    data.required_fields || {},
    data.required_augmented_fields_coverage || {},
  );

  const recommended = getBins(
    'recommended',
    data.recommended_fields || {},
    data.recommended_augmented_fields_coverage || {},
  );

  const innerWidth = Math.max(0, width - margin.left - margin.right);
  const binsPerRow = Math.max(
    1,
    Math.floor((innerWidth + BIN_GAP) / (BIN_SIZE + BIN_GAP)),
  );

  const requiredRows = Math.max(1, Math.ceil(required.length / binsPerRow));
  const recommendedRows = Math.max(
    1,
    Math.ceil(recommended.length / binsPerRow),
  );

  const requiredHeight =
    LABEL_HEIGHT + requiredRows * BIN_SIZE + (requiredRows - 1) * BIN_GAP;
  const recommendedHeight =
    LABEL_HEIGHT + recommendedRows * BIN_SIZE + (recommendedRows - 1) * BIN_GAP;

  const requiredTop = margin.top;
  const recommendedTop = requiredTop + requiredHeight + CATEGORY_GAP;
  const totalHeight = recommendedTop + recommendedHeight + margin.bottom;

  const requiredColor = useMemo(
    () => rectColorScale(required, 'required'),
    [required],
  );
  const recommendedColor = useMemo(
    () => rectColorScale(recommended, 'recommended'),
    [recommended],
  );

  const handleMouseMove = useCallback(
    (
      _: React.MouseEvent | React.TouchEvent,
      { x, y, data }: { x: number; y: number; data: Bin },
    ) => {
      if (tooltipTimeout) clearTimeout(tooltipTimeout);
      const theme = data.type === 'required' ? 'pink' : 'secondary';
      showTooltip({
        tooltipLeft: x,
        tooltipTop: y,
        tooltipData: {
          ...data,
          categoryLabel:
            data.type === 'required'
              ? COPY.categories.fundamental
              : COPY.categories.recommended,
          theme,
        },
      });
    },
    [showTooltip],
  );

  const handleMouseLeave = useCallback(() => {
    tooltipTimeout = window.setTimeout(() => {
      hideTooltip();
    }, 300);
  }, [hideTooltip]);

  const renderBins = (
    bins: Bin[],
    color: (n: number) => string,
    patternId: string,
    groupTop: number,
  ) =>
    bins.map((bin, idx) => {
      const col = idx % binsPerRow;
      const row = Math.floor(idx / binsPerRow);
      const x = col * (BIN_SIZE + BIN_GAP);
      const y = LABEL_HEIGHT + row * (BIN_SIZE + BIN_GAP);
      const fieldIsCompatible = bin.count > 0;
      const fill = fieldIsCompatible ? color(bin.count) : `url(#${patternId})`;

      // Geometry stays as SVG attributes on the raw elements: Chakra v3 treats
      // `x`/`y`/`rx`/`ry` as CSS style props and would swallow them.
      return (
        <g
          key={`heatmap-rect-${bin.type}-${idx}`}
          className='visx-heatmap-rect'
          onMouseMove={(e: React.MouseEvent | React.TouchEvent) =>
            handleMouseMove(e, {
              x: margin.left + x + BIN_SIZE / 2,
              y: groupTop + y + BIN_SIZE,
              data: bin,
            })
          }
          onTouchMove={(e: React.MouseEvent | React.TouchEvent) =>
            handleMouseMove(e, {
              x: margin.left + x + BIN_SIZE / 2,
              y: groupTop + y + BIN_SIZE,
              data: bin,
            })
          }
          onMouseLeave={handleMouseLeave}
        >
          <rect
            width={BIN_SIZE}
            height={BIN_SIZE}
            x={x}
            y={y}
            rx={RADIUS}
            ry={RADIUS}
            fill={fill}
            fillOpacity={1}
          />
          {bin.augmented && (
            <FaRegCircleUp
              x={x + (BIN_SIZE - ICON_SIZE) / 2}
              y={y + (BIN_SIZE - ICON_SIZE) / 2}
              size={ICON_SIZE}
              color={fieldIsCompatible ? 'white' : color(0)}
            />
          )}
        </g>
      );
    });

  // The heatmap and its tooltips are mouse- and touch-only, so screen readers
  // get the same information as text instead.
  const summaryCategories = [
    {
      label: COPY.categories.fundamental,
      percent: Math.round(data.percent_required_fields * 100),
      bins: required,
    },
    {
      label: COPY.categories.recommended,
      percent: Math.round(data.percent_recommended_fields * 100),
      bins: recommended,
    },
  ];

  return width < 10 ? null : (
    <Box
      width={`${width}px`}
      height={`${totalHeight}px`}
      position='relative'
      css={{
        '& .visx-heatmap-rect:hover': {
          strokeWidth: 2,
          stroke: system.token('colors.warning'),
        },
      }}
      onMouseLeave={handleMouseLeave}
    >
      <VisuallyHidden as='div'>
        {summaryCategories.map(({ label, percent, bins }) => {
          const collected = listFields(bins.filter(bin => bin.count > 0));
          const missing = listFields(bins.filter(bin => !(bin.count > 0)));
          const augmented = listFields(bins.filter(bin => bin.augmented));
          return (
            <p key={label}>
              {[
                formatText(COPY.summary.category, { label, percent }),
                collected &&
                  formatText(COPY.summary.collected, { fields: collected }),
                missing &&
                  formatText(COPY.summary.missing, { fields: missing }),
                augmented &&
                  formatText(COPY.summary.augmented, { fields: augmented }),
              ]
                .filter(Boolean)
                .join(' ')}
            </p>
          );
        })}
      </VisuallyHidden>
      <svg
        ref={containerRef}
        width={width}
        height={totalHeight}
        aria-hidden='true'
      >
        <PatternLines
          id='fundamental-lines'
          height={5}
          width={5}
          stroke={system.token('colors.pink.400')}
          strokeWidth={1}
          orientation={['diagonal']}
        />
        <PatternLines
          id='secondary-lines'
          height={5}
          width={5}
          stroke={system.token('colors.secondary.500')}
          strokeWidth={1}
          orientation={['diagonal']}
        />

        <Group
          className='recommended-fields'
          top={recommendedTop}
          left={margin.left}
        >
          <Tooltip
            content={formatText(COPY.categoryTooltip, {
              label: COPY.categories.recommended,
            })}
            positioning={{ placement: 'top-start' }}
          >
            <Box fontSize='12px' fill='gray.600' asChild>
              <text x={0} y={LABEL_HEIGHT - 4}>
                {formatText(COPY.categoryLabel, {
                  label: COPY.categories.recommended,
                  percent: Math.round(data.percent_recommended_fields * 100),
                })}
              </text>
            </Box>
          </Tooltip>
          {renderBins(
            recommended,
            recommendedColor,
            'secondary-lines',
            recommendedTop,
          )}
        </Group>

        <Group className='required-fields' top={requiredTop} left={margin.left}>
          <Tooltip
            content={formatText(COPY.categoryTooltip, {
              label: COPY.categories.fundamental,
            })}
            positioning={{ placement: 'top-start' }}
          >
            <Box fontSize='12px' fill='gray.600' asChild>
              <text x={0} y={LABEL_HEIGHT - 4}>
                {formatText(COPY.categoryLabel, {
                  label: COPY.categories.fundamental,
                  percent: Math.round(data.percent_required_fields * 100),
                })}
              </text>
            </Box>
          </Tooltip>
          {renderBins(
            required,
            requiredColor,
            'fundamental-lines',
            requiredTop,
          )}
        </Group>
      </svg>
      {tooltipOpen &&
        tooltipData &&
        tooltipLeft != null &&
        tooltipTop != null && (
          <TooltipInPortal
            key={Math.random()}
            left={tooltipLeft - 10}
            top={tooltipTop}
            style={{
              position: 'absolute',
              backgroundColor: 'white',
              color: '#666666',
              borderRadius: '3px',
              fontSize: '14px',
              boxShadow: '0 1px 2px rgba(33,33,33,0.2)',
              lineHeight: '1em',
              pointerEvents: 'none',
              overflow: 'hidden',
            }}
          >
            <Box minW='100px' maxW='220px'>
              <Text
                fontWeight='medium'
                bg={`${tooltipData.theme}.500`}
                color='white'
                px={2}
                py={1.5}
              >
                {tooltipData.categoryLabel}
              </Text>
              <Stack p={2} gap={1} fontSize='sm'>
                {tooltipData.count ? (
                  <>
                    <Text lineHeight='shorter'>
                      <Icon
                        as={FaCircleCheck}
                        color='green.500'
                        boxSize={3}
                        mr={0.5}
                      />
                      <RichText
                        text={COPY.field.collected}
                        values={{ field: tooltipData.label }}
                      />
                    </Text>
                    {tooltipData.augmented ? (
                      <Text mt={1} lineHeight='shorter'>
                        <Icon
                          as={FaRegCircleUp}
                          color='green.500'
                          boxSize={3}
                          mr={0.5}
                        />
                        <RichText
                          text={COPY.field.augmented}
                          values={{ field: tooltipData.label }}
                        />
                      </Text>
                    ) : (
                      <></>
                    )}
                  </>
                ) : (
                  <Text lineHeight='moderate'>
                    {tooltipData.augmented ? (
                      <Text as='span' mt={1}>
                        <Icon
                          as={FaRegCircleUp}
                          color='green.500'
                          boxSize={3}
                          mr={0.5}
                        />
                        <RichText
                          text={COPY.field.missingButAugmented}
                          values={{ field: tooltipData.label }}
                        />
                      </Text>
                    ) : (
                      <Text as='span' mt={1}>
                        <RichText
                          text={COPY.field.missing}
                          values={{ field: tooltipData.label }}
                        />
                      </Text>
                    )}
                  </Text>
                )}
              </Stack>
            </Box>
          </TooltipInPortal>
        )}
    </Box>
  );
};
