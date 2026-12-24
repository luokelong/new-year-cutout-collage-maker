import React from 'react';
import type { CharacterDescriptor, CutLineStyle, LayoutDensity } from '../types/print';
import type { CollageThemePalette } from '../data/collageThemes';
import {
  CHARACTER_VIEW_H,
  CHARACTER_VIEW_W,
  CharacterCutOutline,
} from './CollageCharacters';

export const BACKDROP_BANNER_BAND_H = 128;

export interface CollageBackdropProps {
  x: number;
  y: number;
  width: number;
  height: number;
  yearLabel: string;
  characters: CharacterDescriptor[];
  layoutDensity: LayoutDensity;
  cutLineStyle: CutLineStyle;
  cutoutScale: number;
  showPlacementGuides: boolean;
  palette: CollageThemePalette;
}

function PineTree({
  x,
  y,
  scale,
  fill,
  stroke,
  isOutlineOnly,
}: {
  x: number;
  y: number;
  scale: number;
  fill: string;
  stroke: string;
  isOutlineOnly: boolean;
}) {
  const sw = isOutlineOnly ? 1.25 : 1.05;
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <rect
        x={-4}
        y={34}
        width={8}
        height={12}
        fill={isOutlineOnly ? '#FFFFFF' : '#7C5438'}
        stroke={stroke}
        strokeWidth={sw}
      />
      <polygon
        points="0,0 16,22 9,22 21,38 -21,38 -9,22 -16,22"
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <polygon
        points="0,-14 13,6 -13,6"
        fill={fill}
        stroke={stroke}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
    </g>
  );
}

function SkyStar({
  x,
  y,
  r,
  fill,
  stroke,
}: {
  x: number;
  y: number;
  r: number;
  fill: string;
  stroke: string;
}) {
  const inner = r * 0.38;
  const pts = [
    `${x},${y - r}`,
    `${x + inner},${y - inner}`,
    `${x + r},${y}`,
    `${x + inner},${y + inner}`,
    `${x},${y + r}`,
    `${x - inner},${y + inner}`,
    `${x - r},${y}`,
    `${x - inner},${y - inner}`,
  ].join(' ');
  return (
    <polygon
      points={pts}
      fill={fill}
      stroke={stroke}
      strokeWidth={1}
      strokeLinejoin="round"
    />
  );
}

function SkySnowflake({
  x,
  y,
  r,
  stroke,
}: {
  x: number;
  y: number;
  r: number;
  stroke: string;
}) {
  return (
    <g transform={`translate(${x}, ${y})`} stroke={stroke} strokeWidth={1.05} strokeLinecap="round">
      <line x1={0} y1={-r} x2={0} y2={r} />
      <line x1={-r * 0.86} y1={-r * 0.5} x2={r * 0.86} y2={r * 0.5} />
      <line x1={-r * 0.86} y1={r * 0.5} x2={r * 0.86} y2={-r * 0.5} />
    </g>
  );
}

/**
 * Page 2: Glue-ready New Year Winter Collage Scene Backdrop.
 * Renders exact 1:1 physical-scale dashed placement silhouettes matching the
 * cutouts on Page 1 so children can cut and paste each character cleanly into place.
 */
export function CollageBackdrop({
  x,
  y,
  width,
  height,
  yearLabel,
  characters,
  layoutDensity,
  cutLineStyle,
  cutoutScale,
  showPlacementGuides,
  palette,
}: CollageBackdropProps) {
  const { backdrop, isOutlineOnly, frameStroke, titleFont, bodyFont } = palette;
  const cleanYear = yearLabel.trim().slice(0, 10) || '2027';
  const cx = x + width / 2;

  const hillBackY = y + BACKDROP_BANNER_BAND_H + 26;
  const hillMidY = y + height * 0.54;
  const hillFrontY = y + height * 0.76;
  const bottomY = y + height;
  const rightX = x + width;

  // Festive bunting pennants across the compact top sky band
  const pennantCount = 9;
  const buntingLeft = x + 18;
  const buntingRight = rightX - 18;
  const buntingSpan = buntingRight - buntingLeft;
  const buntingTopY = y + 16;
  const buntingSag = 20;

  const pennants = Array.from({ length: pennantCount }, (_, idx) => {
    const t0 = idx / pennantCount;
    const t1 = (idx + 1) / pennantCount;
    const tm = (t0 + t1) / 2;
    const x0 = buntingLeft + buntingSpan * t0;
    const x1 = buntingLeft + buntingSpan * t1;
    const xm = buntingLeft + buntingSpan * tm;
    const sagAt = (t: number) => buntingTopY + 4 * buntingSag * t * (1 - t);
    const y0 = sagAt(t0);
    const y1 = sagAt(t1);
    const tipY = sagAt(tm) + 20;
    return {
      idx,
      points: `${x0.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${xm.toFixed(1)},${tipY.toFixed(1)}`,
      fill: idx % 2 === 0 ? backdrop.bannerFill : backdrop.bannerAltFill,
    };
  });

  // Compute exact 1:1 physical cutout placement positions inside the snowy hills
  const pieceW = CHARACTER_VIEW_W * cutoutScale;
  const pieceH = CHARACTER_VIEW_H * cutoutScale;
  const playTop = y + BACKDROP_BANNER_BAND_H;
  const playBottom = bottomY - 12;
  const playH = playBottom - playTop;
  const playPadX = 10;
  const playW = width - playPadX * 2;

  const count = characters.length;
  const maxCols = layoutDensity === '4-up' ? 2 : 3;
  const rowsCount = count <= maxCols ? 1 : 2;
  const topRowCount = rowsCount === 1 ? count : Math.ceil(count / 2);

  // Split characters cleanly into 1 or 2 rows across mid-ground hill & foreground snow
  const rowLists: CharacterDescriptor[][] =
    rowsCount === 1
      ? [characters]
      : [characters.slice(0, topRowCount), characters.slice(topRowCount)];

  const rowGapY = Math.max(12, Math.min(34, (playH - rowsCount * pieceH) / (rowsCount + 1)));
  const totalStackH = rowsCount * pieceH + Math.max(0, rowsCount - 1) * rowGapY;
  const startY = playTop + Math.max(4, (playH - totalStackH) / 2);

  const guideOutlineStyle: CutLineStyle =
    cutLineStyle === 'none' ? 'contoured' : cutLineStyle;

  const placements: Array<{
    character: CharacterDescriptor;
    tx: number;
    ty: number;
    centerX: number;
    centerY: number;
  }> = [];

  rowLists.forEach((rowChars, rowIdx) => {
    const itemsInRow = rowChars.length;
    const gapX =
      itemsInRow > 1
        ? Math.max(8, Math.min(28, (playW - itemsInRow * pieceW) / (itemsInRow + 1)))
        : 0;
    const rowSpanW = itemsInRow * pieceW + Math.max(0, itemsInRow - 1) * gapX;
    const rowStartX = x + playPadX + (playW - rowSpanW) / 2;

    rowChars.forEach((character, colIdx) => {
      // Gentle natural hill stagger (+-6 pt) only when room permits so scene feels lively
      const staggerRoom = Math.max(0, (playH - totalStackH) / 2 - 4);
      const staggerAmt = Math.min(7, staggerRoom);
      const staggerY =
        itemsInRow === 3
          ? colIdx === 1
            ? -staggerAmt
            : staggerAmt * 0.5
          : itemsInRow === 2
            ? colIdx === 0
              ? -staggerAmt * 0.4
              : staggerAmt * 0.4
            : 0;

      const tx = rowStartX + colIdx * (pieceW + gapX);
      const ty = startY + rowIdx * (pieceH + rowGapY) + staggerY;
      placements.push({
        character,
        tx,
        ty,
        centerX: tx + pieceW / 2,
        centerY: ty + pieceH / 2,
      });
    });
  });

  return (
    <g>
      {/* Sky background inside scene rectangle */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={backdrop.skyFill}
        stroke={frameStroke}
        strokeWidth={1.15}
      />

      {/* Subtle lower sky horizon band (flat fill, skipped in ink-saver) */}
      {!isOutlineOnly ? (
        <rect
          x={x + 0.6}
          y={y + BACKDROP_BANNER_BAND_H * 0.58}
          width={width - 1.2}
          height={BACKDROP_BANNER_BAND_H * 0.72}
          fill={backdrop.skyBandFill}
          stroke="none"
        />
      ) : null}

      {/* Distant twinkling stars & gentle snowflakes in upper sky */}
      <SkyStar x={x + width * 0.11} y={y + 72} r={7} fill={backdrop.starFill} stroke={backdrop.starStroke} />
      <SkyStar x={x + width * 0.89} y={y + 74} r={7} fill={backdrop.starFill} stroke={backdrop.starStroke} />
      <SkyStar x={x + width * 0.22} y={y + 106} r={4.5} fill={backdrop.starFill} stroke={backdrop.starStroke} />
      <SkyStar x={x + width * 0.78} y={y + 104} r={4.5} fill={backdrop.starFill} stroke={backdrop.starStroke} />

      <SkySnowflake x={x + width * 0.07} y={y + 114} r={6} stroke={backdrop.stringStroke} />
      <SkySnowflake x={x + width * 0.93} y={y + 112} r={6} stroke={backdrop.stringStroke} />

      {/* Festive curved pennant bunting string */}
      <path
        d={`M ${buntingLeft} ${buntingTopY} Q ${cx} ${buntingTopY + buntingSag * 2} ${buntingRight} ${buntingTopY}`}
        fill="none"
        stroke={backdrop.stringStroke}
        strokeWidth={1.25}
      />
      {pennants.map((p) => (
        <polygon
          key={p.idx}
          points={p.points}
          fill={p.fill}
          stroke={backdrop.stringStroke}
          strokeWidth={1}
          strokeLinejoin="round"
        />
      ))}

      {/* Central New Year Celebration Banner Medallion */}
      <g transform={`translate(${cx}, ${y + 84})`}>
        <rect
          x={-124}
          y={-23}
          width={248}
          height={46}
          rx={23}
          fill={backdrop.bannerFill}
          stroke={backdrop.stringStroke}
          strokeWidth={1.25}
        />
        <text
          x={0}
          y={-4}
          fill={backdrop.bannerTextFill}
          fontFamily={bodyFont}
          fontSize={9}
          fontWeight={700}
          letterSpacing={2.2}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          HAPPY NEW YEAR
        </text>
        <text
          x={0}
          y={16}
          fill={backdrop.bannerTextFill}
          fontFamily={titleFont}
          fontSize={19}
          fontWeight={700}
          letterSpacing={1.4}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {cleanYear}
        </text>
      </g>

      {/* Back snow hill */}
      <path
        d={`M ${x} ${hillBackY + 12} Q ${x + width * 0.28} ${hillBackY - 22} ${cx} ${hillBackY + 4} Q ${x + width * 0.76} ${hillBackY + 24} ${rightX} ${hillBackY - 10} L ${rightX} ${bottomY} L ${x} ${bottomY} Z`}
        fill={backdrop.hillBackFill}
        stroke={isOutlineOnly ? frameStroke : backdrop.guideStroke}
        strokeWidth={1.05}
      />

      {/* Evergreen pine clusters framing the far left & right horizon */}
      <PineTree
        x={x + width * 0.06}
        y={hillBackY - 34}
        scale={0.92}
        fill={backdrop.pineDarkFill}
        stroke={backdrop.stringStroke}
        isOutlineOnly={isOutlineOnly}
      />
      <PineTree
        x={x + width * 0.13}
        y={hillBackY - 24}
        scale={0.68}
        fill={backdrop.pineLightFill}
        stroke={backdrop.stringStroke}
        isOutlineOnly={isOutlineOnly}
      />
      <PineTree
        x={x + width * 0.87}
        y={hillBackY - 24}
        scale={0.7}
        fill={backdrop.pineLightFill}
        stroke={backdrop.stringStroke}
        isOutlineOnly={isOutlineOnly}
      />
      <PineTree
        x={x + width * 0.94}
        y={hillBackY - 36}
        scale={0.95}
        fill={backdrop.pineDarkFill}
        stroke={backdrop.stringStroke}
        isOutlineOnly={isOutlineOnly}
      />

      {/* Mid-ground gentle snow slope */}
      <path
        d={`M ${x} ${hillMidY - 8} Q ${x + width * 0.34} ${hillMidY + 24} ${x + width * 0.64} ${hillMidY - 8} Q ${x + width * 0.86} ${hillMidY - 22} ${rightX} ${hillMidY + 4} L ${rightX} ${bottomY} L ${x} ${bottomY} Z`}
        fill={backdrop.hillMidFill}
        stroke={isOutlineOnly ? frameStroke : backdrop.guideStroke}
        strokeWidth={1.05}
      />

      {/* Open snowy foreground meadow */}
      <path
        d={`M ${x} ${hillFrontY + 6} Q ${x + width * 0.3} ${hillFrontY - 16} ${cx} ${hillFrontY + 4} Q ${x + width * 0.78} ${hillFrontY + 20} ${rightX} ${hillFrontY - 6} L ${rightX} ${bottomY} L ${x} ${bottomY} Z`}
        fill={backdrop.hillFrontFill}
        stroke={isOutlineOnly ? frameStroke : backdrop.guideStroke}
        strokeWidth={1.05}
      />

      {/* Exact 1:1 Scale Dashed Cutout Placement Zones */}
      {showPlacementGuides ? (
        <g>
          {placements.map(({ character, tx, ty, centerX, centerY }) => (
            <g key={character.id}>
              <g
                transform={`translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${cutoutScale.toFixed(4)})`}
              >
                <CharacterCutOutline
                  id={character.id}
                  cutLineStyle={guideOutlineStyle}
                  stroke={backdrop.guideStroke}
                  fill={isOutlineOnly ? '#FAFAFA' : backdrop.guideFill}
                  strokeWidth={1.15 / cutoutScale}
                  dashArray={`${(4.5 / cutoutScale).toFixed(2)} ${(3.4 / cutoutScale).toFixed(2)}`}
                />
              </g>
              <text
                x={centerX}
                y={centerY - 3}
                fill={backdrop.guideTextFill}
                fontFamily={bodyFont}
                fontSize={8.5}
                fontWeight={600}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {character.name}
              </text>
              <text
                x={centerX}
                y={centerY + 10}
                fill={backdrop.guideTextFill}
                fontFamily={bodyFont}
                fontSize={7.5}
                fontWeight={400}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                Glue here
              </text>
            </g>
          ))}
        </g>
      ) : null}

      {/* Crisp clean scene outer border redraw to keep hill edges razor-sharp */}
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill="none"
        stroke={frameStroke}
        strokeWidth={1.25}
      />
    </g>
  );
}
