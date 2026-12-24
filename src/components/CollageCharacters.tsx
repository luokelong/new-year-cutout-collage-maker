import React from 'react';
import type { CharacterId, CutLineStyle } from '../types/print';
import type { CharacterColorSlot } from '../data/collageThemes';

export const CHARACTER_VIEW_W = 232;
export const CHARACTER_VIEW_H = 218;
const ART_OFFSET_X = 16;
const ART_OFFSET_Y = 16;

/**
 * Hand-authored smooth contoured scissor-cut paths in local 232x218 artwork space,
 * providing a generous ~14-20 unit white cutting margin around every character + prop.
 */
export const CONTOUR_PATHS: Record<CharacterId, string> = {
  sweeper:
    'M 120 14 C 144 14 158 28 162 46 C 184 52 194 74 190 98 C 192 116 188 136 172 150 C 166 168 164 188 148 198 C 132 206 112 204 98 198 C 78 208 46 210 26 198 C 8 188 8 162 24 144 C 36 130 42 118 38 100 C 36 74 52 46 76 38 C 84 22 98 14 120 14 Z',
  shoveler:
    'M 112 14 C 136 14 150 28 154 46 C 176 52 188 74 184 98 C 196 114 212 134 218 158 C 224 178 218 200 198 202 L 32 202 C 12 200 8 178 22 158 C 34 142 42 128 38 106 C 36 76 50 48 74 38 C 80 22 94 14 112 14 Z',
  feeder:
    'M 84 14 C 104 14 118 24 126 34 C 150 24 188 26 210 40 C 224 50 224 72 214 86 C 216 106 218 132 214 160 C 210 182 194 196 170 198 C 150 200 132 192 118 196 C 100 208 54 208 34 194 C 16 180 14 152 16 122 C 12 92 22 56 46 42 C 54 24 66 14 84 14 Z',
  lantern:
    'M 98 14 C 122 14 136 28 142 46 C 164 52 184 68 198 86 C 214 104 218 132 214 164 C 210 186 190 198 168 196 C 150 194 140 186 130 196 C 112 208 62 208 42 194 C 24 178 22 152 22 122 C 18 90 32 56 56 44 C 64 24 78 14 98 14 Z',
  mailbox:
    'M 82 14 C 106 14 120 28 126 46 C 144 48 160 56 178 58 C 204 62 216 82 216 112 C 216 140 210 164 208 184 C 206 198 188 202 166 202 C 144 202 132 194 122 194 C 104 208 54 208 32 194 C 14 178 12 148 14 114 C 16 80 30 50 52 40 C 58 24 68 14 82 14 Z',
  sledder:
    'M 78 14 C 102 14 116 28 122 46 C 142 52 154 66 172 68 C 198 72 216 92 218 126 C 222 152 224 182 206 196 C 188 206 146 206 120 196 C 102 206 52 208 32 194 C 14 178 12 148 12 114 C 14 80 28 50 50 40 C 56 24 64 14 78 14 Z',
  clock:
    'M 86 14 C 110 14 124 28 130 44 C 152 44 174 48 196 62 C 214 74 220 102 218 136 C 218 168 206 196 180 200 C 156 204 132 196 116 198 C 96 208 52 208 34 194 C 16 176 14 146 16 114 C 18 80 34 50 56 40 C 62 24 72 14 86 14 Z',
  sparkler:
    'M 116 14 C 140 14 156 30 178 38 C 206 48 218 76 212 104 C 206 126 190 138 184 158 C 178 184 158 204 134 204 C 122 204 110 204 98 204 C 74 204 54 184 48 158 C 42 138 26 126 20 104 C 14 76 26 48 54 38 C 76 30 92 14 116 14 Z',
  'wish-lantern':
    'M 88 16 C 112 16 126 26 136 34 C 160 22 194 28 208 54 C 220 78 220 118 208 154 C 198 180 176 196 154 196 C 136 196 124 192 112 198 C 92 208 50 208 32 194 C 14 176 14 144 16 112 C 18 78 34 50 56 40 C 64 26 74 16 88 16 Z',
  balloons:
    'M 88 22 C 108 16 130 10 158 10 C 194 10 220 34 220 74 C 220 108 204 132 182 150 C 164 166 144 184 122 198 C 102 208 52 208 32 194 C 14 178 14 146 16 114 C 18 80 34 54 54 44 C 62 32 72 26 88 22 Z',
  cocoa:
    'M 84 14 C 108 14 122 28 128 44 C 150 44 176 50 198 70 C 216 88 222 122 218 156 C 214 184 194 200 166 200 C 140 200 124 194 110 198 C 90 208 50 208 32 194 C 14 178 12 148 16 114 C 18 80 32 50 54 40 C 60 24 70 14 84 14 Z',
  'party-gift':
    'M 82 14 C 106 14 120 28 128 44 C 152 40 184 44 206 64 C 222 82 222 120 218 156 C 214 184 196 200 168 200 C 142 200 126 194 112 198 C 92 208 50 208 32 194 C 14 178 12 146 16 114 C 18 80 32 50 54 40 C 60 24 68 14 82 14 Z',
};

export interface CutOutlineProps {
  id: CharacterId;
  cutLineStyle: CutLineStyle;
  stroke: string;
  fill?: string;
  strokeWidth?: number;
  dashArray?: string;
}

/**
 * Shared cut-line silhouette shape used on both Page 1 (actual scissor cut guide)
 * and Page 2 (exact 1:1 matching glue placement guide).
 */
export function CharacterCutOutline({
  id,
  cutLineStyle,
  stroke,
  fill = 'none',
  strokeWidth = 1.2,
  dashArray,
}: CutOutlineProps) {
  if (cutLineStyle === 'rounded-card') {
    return (
      <rect
        x={4}
        y={4}
        width={CHARACTER_VIEW_W - 8}
        height={CHARACTER_VIEW_H - 8}
        rx={22}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dashArray ?? '5 3.6'}
        strokeLinecap="round"
      />
    );
  }
  if (cutLineStyle === 'wide-bubble') {
    return (
      <rect
        x={3}
        y={3}
        width={CHARACTER_VIEW_W - 6}
        height={CHARACTER_VIEW_H - 6}
        rx={68}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dashArray ?? '6 4'}
        strokeLinecap="round"
      />
    );
  }
  return (
    <path
      d={CONTOUR_PATHS[id]}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeDasharray={dashArray ?? '4.4 3.2'}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

interface SnowflakeBodyProps {
  cx: number;
  cy: number;
  slot: CharacterColorSlot;
  isOutlineOnly: boolean;
  hatStyle?: 'beanie' | 'party';
  walkPose?: boolean;
}

/**
 * Pure-vector 6-pointed snowflake sprite with expressive storybook face,
 * ribbed knit beanie (or festive party hat), cozy fringed scarf, and winter boots.
 */
function SnowflakeSpriteBase({
  cx,
  cy,
  slot,
  isOutlineOnly,
  hatStyle = 'beanie',
  walkPose = false,
}: SnowflakeBodyProps) {
  const strokeW = isOutlineOnly ? 1.55 : 1.35;
  const armAngles = [-90, -30, 30, 90, 150, 210];

  return (
    <g>
      {/* 6-pointed faceted snowflake crystal behind face */}
      <g transform={`translate(${cx}, ${cy})`}>
        {armAngles.map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            {/* Main pointed crystal petal */}
            <polygon
              points="0,0 7,-16 14,-24 9,-29 14,-38 5,-34 0,-46 -5,-34 -14,-38 -9,-29 -14,-24 -7,-16"
              fill={slot.crystalFill}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {/* Inner highlight rib */}
            {!isOutlineOnly ? (
              <polygon
                points="0,-10 3.5,-24 0,-40 -3.5,-24"
                fill={slot.crystalLight}
                stroke="none"
              />
            ) : (
              <line
                x1={0}
                y1={-16}
                x2={0}
                y2={-38}
                stroke={slot.inkStroke}
                strokeWidth={0.75}
                strokeLinecap="round"
              />
            )}
          </g>
        ))}
      </g>

      {/* Legs & fur-trimmed winter boots */}
      {walkPose ? (
        <g>
          {/* Back leg */}
          <path
            d={`M ${cx - 10} ${cy + 28} L ${cx - 17} ${cy + 52}`}
            fill="none"
            stroke={slot.crystalFill}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 10} ${cy + 28} L ${cx - 17} ${cy + 52}`}
            fill="none"
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
            strokeLinecap="round"
          />
          {/* Front leg */}
          <path
            d={`M ${cx + 10} ${cy + 28} L ${cx + 18} ${cy + 53}`}
            fill="none"
            stroke={slot.crystalFill}
            strokeWidth={7}
            strokeLinecap="round"
          />
          <path
            d={`M ${cx + 10} ${cy + 28} L ${cx + 18} ${cy + 53}`}
            fill="none"
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
            strokeLinecap="round"
          />
          {/* Left walking boot */}
          <g transform={`translate(${cx - 19}, ${cy + 55}) rotate(12)`}>
            <rect
              x={-9}
              y={-6}
              width={16}
              height={7}
              rx={3.5}
              fill={slot.bootCuff}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
            />
            <path
              d="M -8 0 L 6 0 L 9 9 C 10 12 8 14 4 14 L -9 14 C -12 14 -12 10 -10 7 Z"
              fill={slot.bootFill}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
          </g>
          {/* Right walking boot */}
          <g transform={`translate(${cx + 21}, ${cy + 56}) rotate(-8)`}>
            <rect
              x={-8}
              y={-6}
              width={16}
              height={7}
              rx={3.5}
              fill={slot.bootCuff}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
            />
            <path
              d="M -7 0 L 7 0 L 12 8 C 14 11 12 14 7 14 L -8 14 C -10 14 -10 10 -9 6 Z"
              fill={slot.bootFill}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
          </g>
        </g>
      ) : (
        <g>
          {/* Standing legs */}
          <rect
            x={cx - 15}
            y={cy + 28}
            width={7}
            height={24}
            rx={3.5}
            fill={slot.crystalFill}
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
          />
          <rect
            x={cx + 8}
            y={cy + 28}
            width={7}
            height={24}
            rx={3.5}
            fill={slot.crystalFill}
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
          />
          {/* Left boot */}
          <g transform={`translate(${cx - 12}, ${cy + 53})`}>
            <rect
              x={-8}
              y={-5}
              width={15}
              height={6.5}
              rx={3}
              fill={slot.bootCuff}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
            />
            <path
              d="M -7 1 L 6 1 L 7 10 C 7 13 5 14 2 14 L -11 14 C -14 14 -14 10 -11 7 Z"
              fill={slot.bootFill}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
          </g>
          {/* Right boot */}
          <g transform={`translate(${cx + 12}, ${cy + 53})`}>
            <rect
              x={-7}
              y={-5}
              width={15}
              height={6.5}
              rx={3}
              fill={slot.bootCuff}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
            />
            <path
              d="M -6 1 L 7 1 L 11 7 C 14 10 14 14 11 14 L -2 14 C -5 14 -7 13 -7 10 Z"
              fill={slot.bootFill}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
          </g>
        </g>
      )}

      {/* Round smiling head */}
      <circle
        cx={cx}
        cy={cy}
        r={26}
        fill={slot.faceFill}
        stroke={slot.inkStroke}
        strokeWidth={strokeW}
      />
      {!isOutlineOnly ? (
        <ellipse
          cx={cx - 6}
          cy={cy - 10}
          rx={12}
          ry={7}
          fill={slot.crystalLight}
          stroke="none"
        />
      ) : null}

      {/* Delicate forehead snow-star mark */}
      <g transform={`translate(${cx}, ${cy - 15})`}>
        <line
          x1={0}
          y1={-3.5}
          x2={0}
          y2={3.5}
          stroke={isOutlineOnly ? slot.inkStroke : slot.crystalLight}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
        <line
          x1={-3}
          y1={-1.8}
          x2={3}
          y2={1.8}
          stroke={isOutlineOnly ? slot.inkStroke : slot.crystalLight}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
        <line
          x1={-3}
          y1={1.8}
          x2={3}
          y2={-1.8}
          stroke={isOutlineOnly ? slot.inkStroke : slot.crystalLight}
          strokeWidth={1.1}
          strokeLinecap="round"
        />
      </g>

      {/* Expressive eyebrows */}
      <path
        d={`M ${cx - 15} ${cy - 10} Q ${cx - 10} ${cy - 13} ${cx - 6} ${cy - 10}`}
        fill="none"
        stroke={slot.inkStroke}
        strokeWidth={1.3}
        strokeLinecap="round"
      />
      <path
        d={`M ${cx + 6} ${cy - 10} Q ${cx + 10} ${cy - 13} ${cx + 15} ${cy - 10}`}
        fill="none"
        stroke={slot.inkStroke}
        strokeWidth={1.3}
        strokeLinecap="round"
      />

      {/* Big storybook eyes with crisp catchlights */}
      {[-10, 10].map((dx) => (
        <g key={dx} transform={`translate(${cx + dx}, ${cy - 1})`}>
          <ellipse
            cx={0}
            cy={0}
            rx={5.3}
            ry={6.3}
            fill="#FFFFFF"
            stroke={slot.inkStroke}
            strokeWidth={1.2}
          />
          <ellipse cx={0} cy={0.5} rx={3.7} ry={4.6} fill={slot.inkStroke} />
          <circle cx={-1.5} cy={-1.8} r={1.8} fill="#FFFFFF" />
          <circle cx={1.6} cy={1.6} r={0.9} fill="#FFFFFF" />
        </g>
      ))}

      {/* Rosy cheeks */}
      <ellipse
        cx={cx - 16}
        cy={cy + 6.5}
        rx={5}
        ry={3.2}
        fill={slot.cheekFill}
        stroke={isOutlineOnly ? slot.inkStroke : 'none'}
        strokeWidth={isOutlineOnly ? 0.75 : 0}
      />
      <ellipse
        cx={cx + 16}
        cy={cy + 6.5}
        rx={5}
        ry={3.2}
        fill={slot.cheekFill}
        stroke={isOutlineOnly ? slot.inkStroke : 'none'}
        strokeWidth={isOutlineOnly ? 0.75 : 0}
      />

      {/* Joyful smile */}
      <path
        d={`M ${cx - 6.5} ${cy + 9} Q ${cx} ${cy + 16.5} ${cx + 6.5} ${cy + 9} Z`}
        fill={isOutlineOnly ? '#FFFFFF' : '#B84452'}
        stroke={slot.inkStroke}
        strokeWidth={1.25}
        strokeLinejoin="round"
      />

      {/* Cozy wrapped winter scarf with fringed tail */}
      <g>
        {/* Hanging scarf tail */}
        <path
          d={`M ${cx + 8} ${cy + 21} L ${cx + 21} ${cy + 25} L ${cx + 25} ${cy + 47} L ${cx + 11} ${cy + 46} Z`}
          fill={slot.scarfFill}
          stroke={slot.inkStroke}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
        {/* Scarf stripes on tail */}
        <line
          x1={cx + 11}
          y1={cy + 40}
          x2={cx + 24}
          y2={cy + 41}
          stroke={slot.scarfDark}
          strokeWidth={2}
        />
        {/* Fringe lines */}
        {[12.5, 16, 19.5, 23].map((fx) => (
          <line
            key={fx}
            x1={cx + fx}
            y1={cy + 46.5}
            x2={cx + fx + 0.5}
            y2={cy + 51.5}
            stroke={slot.inkStroke}
            strokeWidth={1.2}
            strokeLinecap="round"
          />
        ))}
        {/* Wrapped neck collar */}
        <path
          d={`M ${cx - 24} ${cy + 18} Q ${cx} ${cy + 29} ${cx + 24} ${cy + 18} C ${cx + 26} ${cy + 26} ${cx + 18} ${cy + 32} ${cx} ${cy + 33} C ${cx - 18} ${cy + 32} ${cx - 26} ${cy + 26} ${cx - 24} ${cy + 18} Z`}
          fill={slot.scarfFill}
          stroke={slot.inkStroke}
          strokeWidth={strokeW}
          strokeLinejoin="round"
        />
        <path
          d={`M ${cx - 14} ${cy + 25} Q ${cx} ${cy + 30} ${cx + 14} ${cy + 25}`}
          fill="none"
          stroke={slot.scarfDark}
          strokeWidth={1.3}
          strokeLinecap="round"
        />
      </g>

      {/* Hat: Ribbed Knit Beanie OR Festive Striped Party Hat */}
      {hatStyle === 'party' ? (
        <g>
          {/* Conical New Year Party Hat */}
          <path
            d={`M ${cx - 24} ${cy - 17} L ${cx} ${cy - 62} L ${cx + 24} ${cy - 17} Q ${cx} ${cy - 24} ${cx - 24} ${cy - 17} Z`}
            fill={slot.hatFill}
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          {/* Festive diagonal stripes */}
          <path
            d={`M ${cx - 16} ${cy - 31} Q ${cx} ${cy - 36} ${cx + 16} ${cy - 31}`}
            fill="none"
            stroke={slot.propAccent}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <path
            d={`M ${cx - 9} ${cy - 44} Q ${cx} ${cy - 48} ${cx + 9} ${cy - 44}`}
            fill="none"
            stroke={slot.propAccent}
            strokeWidth={3}
            strokeLinecap="round"
          />
          {/* Fluffy trim band */}
          <path
            d={`M ${cx - 26} ${cy - 16} Q ${cx} ${cy - 25} ${cx + 26} ${cy - 16} C ${cx + 27} ${cy - 10} ${cx + 16} ${cy - 11} ${cx} ${cy - 13} C ${cx - 16} ${cy - 11} ${cx - 27} ${cy - 10} ${cx - 26} ${cy - 16} Z`}
            fill={slot.bootCuff}
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          {/* Top pom-pom */}
          <circle
            cx={cx}
            cy={cy - 64}
            r={8}
            fill={slot.propAccent}
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
          />
        </g>
      ) : (
        <g>
          {/* Top fluffy pom-pom */}
          <circle
            cx={cx}
            cy={cy - 58}
            r={10.5}
            fill={slot.hatFill}
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
          />
          {!isOutlineOnly ? (
            <circle cx={cx - 3} cy={cy - 61} r={3.5} fill={slot.crystalLight} opacity={0.45} />
          ) : null}
          {/* Knit beanie crown */}
          <path
            d={`M ${cx - 25} ${cy - 18} C ${cx - 26} ${cy - 43} ${cx - 14} ${cy - 53} ${cx} ${cy - 53} C ${cx + 14} ${cy - 53} ${cx + 26} ${cy - 43} ${cx + 25} ${cy - 18} Z`}
            fill={slot.hatFill}
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          {/* Knit rib lines on crown */}
          {[-13, -5, 5, 13].map((rx) => (
            <path
              key={rx}
              d={`M ${cx + rx * 0.55} ${cy - 51} Q ${cx + rx * 1.15} ${cy - 36} ${cx + rx * 1.1} ${cy - 21}`}
              fill="none"
              stroke={slot.hatDark}
              strokeWidth={1.35}
              strokeLinecap="round"
            />
          ))}
          {/* Thick folded knit cuff */}
          <path
            d={`M ${cx - 27} ${cy - 17} Q ${cx} ${cy - 27} ${cx + 27} ${cy - 17} C ${cx + 29} ${cy - 10} ${cx + 24} ${cy - 7} ${cx + 19} ${cy - 9} Q ${cx} ${cy - 17} ${cx - 19} ${cy - 9} C ${cx - 24} ${cy - 7} ${cx - 29} ${cy - 10} ${cx - 27} ${cy - 17} Z`}
            fill={slot.hatFill}
            stroke={slot.inkStroke}
            strokeWidth={strokeW}
            strokeLinejoin="round"
          />
          {/* Vertical cuff rib ticks */}
          {[-18, -11, -4, 4, 11, 18].map((tx) => (
            <line
              key={tx}
              x1={cx + tx}
              y1={cy - 20 + Math.abs(tx) * 0.14}
              x2={cx + tx}
              y2={cy - 13 + Math.abs(tx) * 0.18}
              stroke={slot.hatDark}
              strokeWidth={1.25}
              strokeLinecap="round"
            />
          ))}
        </g>
      )}
    </g>
  );
}

interface MittenProps {
  x: number;
  y: number;
  slot: CharacterColorSlot;
  isOutlineOnly: boolean;
  rotate?: number;
}

function Mitten({ x, y, slot, isOutlineOnly, rotate = 0 }: MittenProps) {
  const strokeW = isOutlineOnly ? 1.45 : 1.3;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate})`}>
      <ellipse
        cx={0}
        cy={0}
        rx={6.5}
        ry={5.5}
        fill={slot.hatFill}
        stroke={slot.inkStroke}
        strokeWidth={strokeW}
      />
      <circle
        cx={-4.5}
        cy={-3}
        r={2.5}
        fill={slot.hatFill}
        stroke={slot.inkStroke}
        strokeWidth={strokeW}
      />
    </g>
  );
}

function MiniStar({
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
      strokeWidth={1.1}
      strokeLinejoin="round"
    />
  );
}

export interface CharacterIllustrationProps {
  id: CharacterId;
  slot: CharacterColorSlot;
  isOutlineOnly: boolean;
  cutLineStyle: CutLineStyle;
  cutLineStroke: string;
  yearLabel: string;
}

export function CharacterIllustration({
  id,
  slot,
  isOutlineOnly,
  cutLineStyle,
  cutLineStroke,
  yearLabel,
}: CharacterIllustrationProps) {
  const strokeW = isOutlineOnly ? 1.5 : 1.35;
  const shortYear = yearLabel.trim().slice(0, 6) || '2027';

  const renderCutLine = () => {
    if (cutLineStyle === 'none') {
      return null;
    }
    return (
      <CharacterCutOutline
        id={id}
        cutLineStyle={cutLineStyle}
        stroke={cutLineStroke}
        strokeWidth={1.25}
      />
    );
  };

  const renderCharacterArt = () => {
    switch (id) {
      case 'sweeper': {
        const cx = 104;
        const cy = 90;
        return (
          <g>
            {/* Subtle snow wisps near broom tip */}
            <path
              d="M 28 160 Q 44 150 62 158 Q 72 162 76 164 L 24 164 Z"
              fill={slot.snowFill}
              stroke={slot.inkStroke}
              strokeWidth={1.1}
              strokeLinejoin="round"
            />
            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
            />
            {/* Diagonal wooden broom handle */}
            <line
              x1={144}
              y1={84}
              x2={64}
              y2={136}
              stroke={slot.inkStroke}
              strokeWidth={7.5}
              strokeLinecap="round"
            />
            <line
              x1={144}
              y1={84}
              x2={64}
              y2={136}
              stroke={slot.woodFill}
              strokeWidth={4.8}
              strokeLinecap="round"
            />
            {/* Tied straw broom bristles */}
            <g transform="translate(62, 137) rotate(33)">
              <path
                d="M -6 -4 L 6 -4 L 18 32 L -18 32 Z"
                fill={slot.propPrimary}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              {/* Straw texture lines */}
              {[-10, -4, 2, 8].map((bx) => (
                <line
                  key={bx}
                  x1={bx * 0.35}
                  y1={2}
                  x2={bx * 1.45}
                  y2={31}
                  stroke={slot.woodDark}
                  strokeWidth={1.1}
                  strokeLinecap="round"
                />
              ))}
              {/* Broom binding band */}
              <rect
                x={-8}
                y={-5}
                width={16}
                height={6}
                rx={2.5}
                fill={slot.hatFill}
                stroke={slot.inkStroke}
                strokeWidth={1.2}
              />
            </g>
            {/* Mittens gripping broom */}
            <Mitten x={88} y={120} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-25} />
            <Mitten x={132} y={92} slot={slot} isOutlineOnly={isOutlineOnly} rotate={20} />
          </g>
        );
      }

      case 'shoveler': {
        const cx = 96;
        const cy = 88;
        return (
          <g>
            {/* Right rolling snowdrift */}
            <path
              d="M 106 164 C 116 146 134 140 150 144 C 160 132 178 134 184 150 L 184 164 Z"
              fill={slot.snowFill}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {!isOutlineOnly ? (
              <path
                d="M 116 163 C 130 153 152 152 178 158 L 182 163 Z"
                fill={slot.snowShade}
                stroke="none"
              />
            ) : null}
            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
            />
            {/* Shovel handle */}
            <line
              x1={134}
              y1={102}
              x2={74}
              y2={140}
              stroke={slot.inkStroke}
              strokeWidth={7.2}
              strokeLinecap="round"
            />
            <line
              x1={134}
              y1={102}
              x2={74}
              y2={140}
              stroke={slot.woodFill}
              strokeWidth={4.5}
              strokeLinecap="round"
            />
            {/* Red shovel handle grip */}
            <circle
              cx={136}
              cy={101}
              r={5}
              fill={slot.hatFill}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
            />
            {/* Metal shovel scoop blade */}
            <g transform="translate(65, 145) rotate(32)">
              <path
                d="M -14 -10 L 14 -10 L 17 16 C 17 20 13 22 0 22 C -13 22 -17 20 -17 16 Z"
                fill={slot.propPrimary}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              <line
                x1={-5}
                y1={-6}
                x2={-6}
                y2={17}
                stroke={slot.inkStroke}
                strokeWidth={1}
              />
              <line
                x1={5}
                y1={-6}
                x2={6}
                y2={17}
                stroke={slot.inkStroke}
                strokeWidth={1}
              />
            </g>
            {/* Fluffy snow pile at shovel tip */}
            <path
              d="M 24 164 C 24 152 36 146 48 150 C 56 144 70 148 76 164 Z"
              fill={slot.snowFill}
              stroke={slot.inkStroke}
              strokeWidth={strokeW}
              strokeLinejoin="round"
            />
            {/* Mittens holding shovel */}
            <Mitten x={88} y={131} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-22} />
            <Mitten x={122} y={110} slot={slot} isOutlineOnly={isOutlineOnly} rotate={20} />
          </g>
        );
      }

      case 'feeder': {
        const cx = 68;
        const cy = 90;
        return (
          <g>
            {/* Overhead snowy winter branch */}
            <path
              d="M 108 42 Q 144 46 184 56"
              fill="none"
              stroke={slot.woodDark}
              strokeWidth={6}
              strokeLinecap="round"
            />
            <path
              d="M 140 46 Q 154 36 170 34"
              fill="none"
              stroke={slot.woodDark}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
            {/* Snow strip along branch */}
            <path
              d="M 110 38 Q 144 41 182 51 C 180 55 144 47 110 43 Z"
              fill={slot.snowFill}
              stroke={slot.inkStroke}
              strokeWidth={1.1}
              strokeLinejoin="round"
            />
            {/* Hanging rope to feeder */}
            <line
              x1={148}
              y1={48}
              x2={148}
              y2={94}
              stroke={slot.inkStroke}
              strokeWidth={1.4}
            />

            {/* Wooden Birdhouse Feeder */}
            <g transform="translate(148, 122)">
              {/* Feeder base tray */}
              <rect
                x={-26}
                y={19}
                width={52}
                height={7}
                rx={2}
                fill={slot.woodFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              {/* Seed mound */}
              <path
                d="M -16 19 Q 0 10 16 19 Z"
                fill={slot.woodDark}
                stroke={slot.inkStroke}
                strokeWidth={1.1}
              />
              {/* Support posts */}
              <rect
                x={-20}
                y={-8}
                width={5}
                height={27}
                fill={slot.woodFill}
                stroke={slot.inkStroke}
                strokeWidth={1.2}
              />
              <rect
                x={15}
                y={-8}
                width={5}
                height={27}
                fill={slot.woodFill}
                stroke={slot.inkStroke}
                strokeWidth={1.2}
              />
              {/* Gabled roof */}
              <polygon
                points="0,-29 31,-5 24,-2 0,-21 -24,-2 -31,-5"
                fill={slot.woodFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              {/* Snow blanket on roof */}
              <path
                d="M -30 -8 L 0 -32 L 30 -8 C 28 -3 20 -6 0 -22 C -20 -6 -28 -3 -30 -8 Z"
                fill={slot.snowFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
            </g>

            {/* Cute plump Red-Bellied Bullfinch perched on roof */}
            <g transform="translate(148, 80)">
              {/* Tail feathers */}
              <polygon
                points="10,4 23,12 18,16 7,9"
                fill={slot.inkStroke}
                stroke={slot.inkStroke}
                strokeWidth={1}
                strokeLinejoin="round"
              />
              {/* Round body */}
              <ellipse
                cx={0}
                cy={3}
                rx={12.5}
                ry={10.5}
                fill={slot.propPrimary}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              {/* Gray folded wing */}
              <path
                d="M -2 -2 C 6 -4 13 0 13 7 C 7 10 -2 8 -4 3 Z"
                fill={slot.propSecondary}
                stroke={slot.inkStroke}
                strokeWidth={1.15}
              />
              {/* Black crown */}
              <path
                d="M -11 -2 C -10 -10 2 -11 6 -4 C 1 -3 -6 -2 -11 -2 Z"
                fill={slot.inkStroke}
              />
              {/* Little beak */}
              <polygon
                points="-11,0 -17,2 -11,5"
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1}
                strokeLinejoin="round"
              />
              {/* Bright eye */}
              <circle cx={-6.5} cy={-3.5} r={1.6} fill="#FFFFFF" />
              <circle cx={-6.8} cy={-3.5} r={0.8} fill={slot.inkStroke} />
            </g>

            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
            />

            {/* Tied seed pouch in sprite's hand */}
            <g transform="translate(106, 126)">
              <path
                d="M -4 -10 L 4 -10 L 10 8 C 10 13 6 16 0 16 C -6 16 -10 13 -10 8 Z"
                fill={slot.snowFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              <path
                d="M -8 5 Q 0 2 8 5 L 8 10 C 8 13 4 15 0 15 C -4 15 -8 13 -8 10 Z"
                fill={slot.woodDark}
                stroke="none"
              />
              <line
                x1={-5}
                y1={-7}
                x2={5}
                y2={-7}
                stroke={slot.hatFill}
                strokeWidth={2.2}
                strokeLinecap="round"
              />
            </g>
            <Mitten x={99} y={116} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-10} />
          </g>
        );
      }

      case 'lantern': {
        const cx = 82;
        const cy = 90;
        return (
          <g>
            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
              walkPose
            />
            {/* Left arm mitten swinging */}
            <Mitten x={50} y={120} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-25} />
            {/* Wooden lantern stick */}
            <line
              x1={108}
              y1={120}
              x2={164}
              y2={84}
              stroke={slot.inkStroke}
              strokeWidth={6.5}
              strokeLinecap="round"
            />
            <line
              x1={108}
              y1={120}
              x2={164}
              y2={84}
              stroke={slot.woodFill}
              strokeWidth={4}
              strokeLinecap="round"
            />
            {/* Mitten gripping stick */}
            <Mitten x={122} y={111} slot={slot} isOutlineOnly={isOutlineOnly} rotate={18} />

            {/* Hanging Warm Winter Lantern */}
            <g transform="translate(154, 126)">
              {/* Hanging ring */}
              <line
                x1={0}
                y1={-35}
                x2={0}
                y2={-24}
                stroke={slot.inkStroke}
                strokeWidth={1.6}
              />
              <circle
                cx={0}
                cy={-24}
                r={3.5}
                fill="none"
                stroke={slot.inkStroke}
                strokeWidth={1.5}
              />
              {/* Lantern cap */}
              <polygon
                points="0,-22 14,-11 -14,-11"
                fill={slot.woodDark}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              {/* Glowing glass lantern body */}
              <polygon
                points="-12,-11 12,-11 10,16 -10,16"
                fill={slot.glowFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              {/* Inner candle flame */}
              <path
                d="M 0 -5 C 4 1 4 7 0 9 C -4 7 -4 1 0 -5 Z"
                fill={slot.propPrimary}
                stroke={slot.inkStroke}
                strokeWidth={1}
              />
              {/* Mullion bars */}
              <line
                x1={-5}
                y1={-11}
                x2={-4}
                y2={16}
                stroke={slot.inkStroke}
                strokeWidth={1.1}
              />
              <line
                x1={5}
                y1={-11}
                x2={4}
                y2={16}
                stroke={slot.inkStroke}
                strokeWidth={1.1}
              />
              {/* Lantern base */}
              <rect
                x={-13}
                y={16}
                width={26}
                height={5}
                rx={2}
                fill={slot.woodDark}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              {/* Crisp flat light rays */}
              {!isOutlineOnly ? (
                <g stroke={slot.propPrimary} strokeWidth={1.4} strokeLinecap="round">
                  <line x1={-20} y1={2} x2={-16} y2={2} />
                  <line x1={16} y1={2} x2={20} y2={2} />
                  <line x1={-17} y1={-6} x2={-14} y2={-4} />
                  <line x1={14} y1={-4} x2={17} y2={-6} />
                </g>
              ) : null}
            </g>
          </g>
        );
      }

      case 'mailbox': {
        const cx = 66;
        const cy = 92;
        return (
          <g>
            {/* Snowy Post Mailbox */}
            <g transform="translate(150, 114)">
              {/* Snow mound at post base */}
              <path
                d="M -22 49 C -18 39 -6 37 0 40 C 8 36 20 39 22 49 Z"
                fill={slot.snowFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              {/* Wooden post */}
              <rect
                x={-5.5}
                y={6}
                width={11}
                height={38}
                fill={slot.woodFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              {/* Red mailbox body */}
              <path
                d="M -22 8 L -22 -24 C -22 -38 22 -38 22 -24 L 22 8 Z"
                fill={slot.propPrimary}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              {/* Mail slot */}
              <rect
                x={-15}
                y={-18}
                width={18}
                height={5.5}
                rx={2}
                fill={slot.propSecondary}
                stroke={slot.inkStroke}
                strokeWidth={1.1}
              />
              {/* Mailbox flag */}
              <line
                x1={14}
                y1={-16}
                x2={14}
                y2={-30}
                stroke={slot.inkStroke}
                strokeWidth={2}
                strokeLinecap="round"
              />
              <rect
                x={14}
                y={-30}
                width={8}
                height={5}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1.1}
              />
              {/* Snow cap on top */}
              <path
                d="M -24 -23 C -22 -42 22 -42 24 -23 C 16 -18 8 -23 0 -20 C -8 -23 -16 -18 -24 -23 Z"
                fill={slot.snowFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
            </g>

            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
            />

            {/* Left mitten */}
            <Mitten x={38} y={118} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-30} />

            {/* Crisp white envelope held toward mail slot */}
            <g transform="translate(112, 108) rotate(-14)">
              <rect
                x={-13}
                y={-8.5}
                width={26}
                height={17}
                rx={2}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              <polyline
                points="-12,-7.5 0,2 12,-7.5"
                fill="none"
                stroke={slot.inkStroke}
                strokeWidth={1.2}
                strokeLinejoin="round"
              />
              <circle
                cx={0}
                cy={2}
                r={2.4}
                fill={slot.propPrimary}
                stroke={slot.inkStroke}
                strokeWidth={0.9}
              />
            </g>
            {/* Right mitten holding envelope */}
            <Mitten x={97} y={113} slot={slot} isOutlineOnly={isOutlineOnly} rotate={12} />
          </g>
        );
      }

      case 'sledder': {
        const cx = 62;
        const cy = 92;
        return (
          <g>
            {/* Pull ropes from sprite to sled */}
            <path
              d="M 86 122 Q 100 144 120 151"
              fill="none"
              stroke={slot.woodDark}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <path
              d="M 88 125 Q 104 148 124 155"
              fill="none"
              stroke={slot.woodDark}
              strokeWidth={1.6}
              strokeLinecap="round"
            />

            {/* Wooden Sled & Stacked Gift Boxes */}
            <g transform="translate(150, 152)">
              {/* Bottom-left gift box */}
              <g transform="translate(-14, -22)">
                <rect
                  x={-14}
                  y={-12}
                  width={28}
                  height={24}
                  rx={2.5}
                  fill={slot.propSecondary}
                  stroke={slot.inkStroke}
                  strokeWidth={strokeW}
                />
                <rect
                  x={-3.5}
                  y={-12}
                  width={7}
                  height={24}
                  fill={slot.hatFill}
                  stroke={slot.inkStroke}
                  strokeWidth={1}
                />
                <rect
                  x={-14}
                  y={-3}
                  width={28}
                  height={6}
                  fill={slot.hatFill}
                  stroke={slot.inkStroke}
                  strokeWidth={1}
                />
              </g>
              {/* Bottom-right gift box */}
              <g transform="translate(15, -20)">
                <rect
                  x={-11}
                  y={-14}
                  width={22}
                  height={26}
                  rx={2.5}
                  fill={slot.propPrimary}
                  stroke={slot.inkStroke}
                  strokeWidth={strokeW}
                />
                <rect
                  x={-3}
                  y={-14}
                  width={6}
                  height={26}
                  fill={slot.propAccent}
                  stroke={slot.inkStroke}
                  strokeWidth={1}
                />
              </g>
              {/* Middle gift box */}
              <g transform="translate(-8, -45)">
                <rect
                  x={-12}
                  y={-11}
                  width={24}
                  height={22}
                  rx={2.5}
                  fill={slot.hatFill}
                  stroke={slot.inkStroke}
                  strokeWidth={strokeW}
                />
                <rect
                  x={-3}
                  y={-11}
                  width={6}
                  height={22}
                  fill={slot.propAccent}
                  stroke={slot.inkStroke}
                  strokeWidth={1}
                />
              </g>
              {/* Small gold gift box on right */}
              <g transform="translate(14, -44)">
                <rect
                  x={-9}
                  y={-10}
                  width={18}
                  height={20}
                  rx={2}
                  fill={slot.propAccent}
                  stroke={slot.inkStroke}
                  strokeWidth={strokeW}
                />
                <rect
                  x={-2.5}
                  y={-10}
                  width={5}
                  height={20}
                  fill={slot.propPrimary}
                  stroke={slot.inkStroke}
                  strokeWidth={1}
                />
              </g>
              {/* Top gift box with bow */}
              <g transform="translate(3, -65)">
                <rect
                  x={-11}
                  y={-10}
                  width={22}
                  height={20}
                  rx={2.5}
                  fill={slot.propPrimary}
                  stroke={slot.inkStroke}
                  strokeWidth={strokeW}
                />
                <rect
                  x={-3}
                  y={-10}
                  width={6}
                  height={20}
                  fill={slot.hatFill}
                  stroke={slot.inkStroke}
                  strokeWidth={1}
                />
                {/* Ribbon bow */}
                <ellipse
                  cx={-6}
                  cy={-13}
                  rx={5.5}
                  ry={3.5}
                  fill={slot.hatFill}
                  stroke={slot.inkStroke}
                  strokeWidth={1.1}
                />
                <ellipse
                  cx={6}
                  cy={-13}
                  rx={5.5}
                  ry={3.5}
                  fill={slot.hatFill}
                  stroke={slot.inkStroke}
                  strokeWidth={1.1}
                />
                <circle
                  cx={0}
                  cy={-12}
                  r={2.5}
                  fill={slot.propAccent}
                  stroke={slot.inkStroke}
                  strokeWidth={1}
                />
              </g>

              {/* Sled deck */}
              <rect
                x={-30}
                y={-10}
                width={60}
                height={6}
                rx={3}
                fill={slot.woodFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              {/* Sled struts */}
              <line x1={-18} y1={-4} x2={-18} y2={8} stroke={slot.inkStroke} strokeWidth={2.5} />
              <line x1={18} y1={-4} x2={18} y2={8} stroke={slot.inkStroke} strokeWidth={2.5} />
              {/* Curved runner */}
              <path
                d="M -34 -3 C -36 7 -30 10 -22 10 L 28 10 C 33 10 35 7 35 4"
                fill="none"
                stroke={slot.woodDark}
                strokeWidth={3.2}
                strokeLinecap="round"
              />
            </g>

            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
              walkPose
            />
            <Mitten x={32} y={118} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-30} />
            <Mitten x={88} y={122} slot={slot} isOutlineOnly={isOutlineOnly} rotate={20} />
          </g>
        );
      }

      case 'clock': {
        const cx = 70;
        const cy = 92;
        return (
          <g>
            {/* Vintage Snowy Midnight Countdown Clock */}
            <g transform="translate(148, 114)">
              {/* Clock body */}
              <path
                d="M -24 44 L -24 -22 C -24 -40 24 -40 24 -22 L 24 44 Z"
                fill={slot.woodFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              {/* Base plinth */}
              <rect
                x={-28}
                y={40}
                width={56}
                height={9}
                rx={3}
                fill={slot.woodDark}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              {/* Clock face */}
              <circle
                cx={0}
                cy={-6}
                r={17}
                fill="#FFFFFF"
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              {/* 12 / 3 / 6 / 9 ticks */}
              <line x1={0} y1={-20} x2={0} y2={-17} stroke={slot.inkStroke} strokeWidth={1.6} />
              <line x1={14} y1={-6} x2={11} y2={-6} stroke={slot.inkStroke} strokeWidth={1.4} />
              <line x1={0} y1={8} x2={0} y2={5} stroke={slot.inkStroke} strokeWidth={1.4} />
              <line x1={-14} y1={-6} x2={-11} y2={-6} stroke={slot.inkStroke} strokeWidth={1.4} />
              {/* Midnight hands pointing to 12:00 */}
              <line
                x1={0}
                y1={-6}
                x2={0}
                y2={-16}
                stroke={slot.hatFill}
                strokeWidth={2}
                strokeLinecap="round"
              />
              <line
                x1={0}
                y1={-6}
                x2={3.5}
                y2={-14}
                stroke={slot.inkStroke}
                strokeWidth={1.6}
                strokeLinecap="round"
              />
              <circle cx={0} cy={-6} r={2.2} fill={slot.inkStroke} />
              {/* Pendulum window with year plaque */}
              <rect
                x={-16}
                y={18}
                width={32}
                height={15}
                rx={3}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1.1}
              />
              <text
                x={0}
                y={28.5}
                fill={slot.inkStroke}
                fontFamily='"Helvetica", Arial, sans-serif'
                fontSize={9}
                fontWeight={700}
                textAnchor="middle"
              >
                {shortYear}
              </text>
              {/* Top chime bells */}
              <circle
                cx={-17}
                cy={-36}
                r={6.5}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1.2}
              />
              <circle
                cx={17}
                cy={-36}
                r={6.5}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1.2}
              />
              {/* Ringing arc ticks */}
              <path
                d="M -28 -44 Q -24 -50 -16 -50"
                fill="none"
                stroke={slot.inkStroke}
                strokeWidth={1.3}
                strokeLinecap="round"
              />
              <path
                d="M 16 -50 Q 24 -50 28 -44"
                fill="none"
                stroke={slot.inkStroke}
                strokeWidth={1.3}
                strokeLinecap="round"
              />
            </g>

            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
            />
            <Mitten x={40} y={118} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-25} />
            {/* Tiny celebration handbell */}
            <g transform="translate(106, 114) rotate(18)">
              <path
                d="M -7 5 C -7 -4 -4 -8 0 -8 C 4 -8 7 -4 7 5 L 10 9 L -10 9 Z"
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1.25}
                strokeLinejoin="round"
              />
              <circle cx={0} cy={10.5} r={2} fill={slot.inkStroke} />
            </g>
            <Mitten x={100} y={118} slot={slot} isOutlineOnly={isOutlineOnly} rotate={15} />
          </g>
        );
      }

      case 'sparkler': {
        const cx = 100;
        const cy = 96;
        return (
          <g>
            {/* Sparkler wand sticks */}
            <line
              x1={66}
              y1={116}
              x2={42}
              y2={74}
              stroke={slot.woodDark}
              strokeWidth={3}
              strokeLinecap="round"
            />
            <line
              x1={134}
              y1={116}
              x2={158}
              y2={74}
              stroke={slot.woodDark}
              strokeWidth={3}
              strokeLinecap="round"
            />
            {/* Bursting geometric stars around both wands */}
            <MiniStar x={42} y={70} r={13} fill={slot.glowFill} stroke={slot.inkStroke} />
            <MiniStar x={158} y={70} r={13} fill={slot.glowFill} stroke={slot.inkStroke} />
            <MiniStar x={30} y={50} r={6} fill={slot.propAccent} stroke={slot.inkStroke} />
            <MiniStar x={170} y={50} r={6} fill={slot.propAccent} stroke={slot.inkStroke} />
            <MiniStar x={60} y={46} r={5} fill={slot.hatFill} stroke={slot.inkStroke} />
            <MiniStar x={140} y={46} r={5} fill={slot.hatFill} stroke={slot.inkStroke} />

            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
              hatStyle="party"
            />
            <Mitten x={66} y={116} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-28} />
            <Mitten x={134} y={116} slot={slot} isOutlineOnly={isOutlineOnly} rotate={28} />
          </g>
        );
      }

      case 'wish-lantern': {
        const cx = 72;
        const cy = 94;
        return (
          <g>
            {/* Glowing Scalloped New Year Wish Lantern */}
            <g transform="translate(148, 86)">
              {/* Stick / string */}
              <line
                x1={-46}
                y1={28}
                x2={0}
                y2={-42}
                stroke={slot.woodDark}
                strokeWidth={2.5}
                strokeLinecap="round"
              />
              {/* Top cap */}
              <rect
                x={-11}
                y={-36}
                width={22}
                height={6}
                rx={2}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1.2}
              />
              {/* Lantern globe */}
              <ellipse
                cx={0}
                cy={-4}
                rx={26}
                ry={29}
                fill={slot.hatFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              {/* Decorative vertical ribs */}
              <ellipse
                cx={0}
                cy={-4}
                rx={13}
                ry={29}
                fill={slot.glowFill}
                stroke={slot.inkStroke}
                strokeWidth={1.15}
              />
              {/* Center star */}
              <MiniStar x={0} y={-4} r={9} fill={slot.propAccent} stroke={slot.inkStroke} />
              {/* Bottom cap */}
              <rect
                x={-11}
                y={22}
                width={22}
                height={6}
                rx={2}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1.2}
              />
              {/* Hanging tassel */}
              <line x1={0} y1={28} x2={0} y2={48} stroke={slot.hatDark} strokeWidth={2.4} />
              <line x1={-4} y1={34} x2={-6} y2={47} stroke={slot.hatDark} strokeWidth={1.5} />
              <line x1={4} y1={34} x2={6} y2={47} stroke={slot.hatDark} strokeWidth={1.5} />
              <circle cx={0} cy={31} r={3} fill={slot.propAccent} stroke={slot.inkStroke} strokeWidth={1} />
            </g>

            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
            />
            <Mitten x={42} y={120} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-25} />
            <Mitten x={102} y={114} slot={slot} isOutlineOnly={isOutlineOnly} rotate={15} />
          </g>
        );
      }

      case 'balloons': {
        const cx = 72;
        const cy = 96;
        return (
          <g>
            {/* Balloon strings */}
            <path
              d="M 102 118 Q 118 96 126 76"
              fill="none"
              stroke={slot.inkStroke}
              strokeWidth={1.3}
            />
            <path
              d="M 102 118 Q 134 92 148 64"
              fill="none"
              stroke={slot.inkStroke}
              strokeWidth={1.3}
            />
            <path
              d="M 102 118 Q 148 104 164 84"
              fill="none"
              stroke={slot.inkStroke}
              strokeWidth={1.3}
            />

            {/* Back-right balloon */}
            <g transform="translate(165, 68) rotate(12)">
              <ellipse
                cx={0}
                cy={0}
                rx={16}
                ry={20}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              <polygon points="-3,20 3,20 0,24" fill={slot.propAccent} stroke={slot.inkStroke} strokeWidth={1} />
              <MiniStar x={0} y={-2} r={5.5} fill="#FFFFFF" stroke={slot.inkStroke} />
            </g>
            {/* Center-top tall balloon */}
            <g transform="translate(146, 44)">
              <ellipse
                cx={0}
                cy={0}
                rx={19}
                ry={24}
                fill={slot.hatFill}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              <polygon points="-3,24 3,24 0,28" fill={slot.hatFill} stroke={slot.inkStroke} strokeWidth={1} />
              <text
                x={0}
                y={4}
                fill={isOutlineOnly ? slot.inkStroke : '#FFFFFF'}
                fontFamily='"Helvetica", Arial, sans-serif'
                fontSize={10}
                fontWeight={700}
                textAnchor="middle"
              >
                {shortYear}
              </text>
            </g>
            {/* Front-left balloon */}
            <g transform="translate(124, 62) rotate(-14)">
              <ellipse
                cx={0}
                cy={0}
                rx={16}
                ry={20}
                fill={slot.propPrimary}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              <polygon points="-3,20 3,20 0,24" fill={slot.propPrimary} stroke={slot.inkStroke} strokeWidth={1} />
              {!isOutlineOnly ? (
                <ellipse cx={-5} cy={-7} rx={3} ry={5} fill="#FFFFFF" opacity={0.55} />
              ) : null}
            </g>

            {/* Little confetti diamonds */}
            <polygon points="116,28 120,33 116,38 112,33" fill={slot.propAccent} stroke={slot.inkStroke} strokeWidth={0.9} />
            <polygon points="178,36 182,40 178,44 174,40" fill={slot.hatFill} stroke={slot.inkStroke} strokeWidth={0.9} />

            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
              walkPose
            />
            <Mitten x={42} y={122} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-25} />
            <Mitten x={102} y={118} slot={slot} isOutlineOnly={isOutlineOnly} rotate={18} />
          </g>
        );
      }

      case 'cocoa': {
        const cx = 68;
        const cy = 92;
        return (
          <g>
            {/* Cozy Oversized Hot Cocoa Mug */}
            <g transform="translate(142, 128)">
              {/* Steam swirls */}
              <path
                d="M -12 -40 Q -17 -50 -10 -58"
                fill="none"
                stroke={slot.inkStroke}
                strokeWidth={1.4}
                strokeLinecap="round"
              />
              <path
                d="M 2 -44 Q -3 -55 4 -64"
                fill="none"
                stroke={slot.inkStroke}
                strokeWidth={1.4}
                strokeLinecap="round"
              />
              <path
                d="M 16 -38 Q 12 -48 18 -56"
                fill="none"
                stroke={slot.inkStroke}
                strokeWidth={1.4}
                strokeLinecap="round"
              />
              {/* Candy-striped straw */}
              <line
                x1={10}
                y1={-22}
                x2={24}
                y2={-48}
                stroke={slot.inkStroke}
                strokeWidth={6}
                strokeLinecap="round"
              />
              <line
                x1={10}
                y1={-22}
                x2={24}
                y2={-48}
                stroke={slot.hatFill}
                strokeWidth={3.6}
                strokeLinecap="round"
              />
              {/* Mug handle */}
              <path
                d="M 22 -14 C 36 -14 36 12 22 12"
                fill="none"
                stroke={slot.inkStroke}
                strokeWidth={6.5}
                strokeLinecap="round"
              />
              <path
                d="M 22 -14 C 36 -14 36 12 22 12"
                fill="none"
                stroke={slot.propPrimary}
                strokeWidth={3.8}
                strokeLinecap="round"
              />
              {/* Mug body */}
              <path
                d="M -24 -22 L 24 -22 L 21 20 C 20 27 12 31 0 31 C -12 31 -20 27 -21 20 Z"
                fill={slot.propPrimary}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
                strokeLinejoin="round"
              />
              {/* Decorative cream band */}
              <rect
                x={-22.5}
                y={-2}
                width={45}
                height={12}
                fill={slot.bootCuff}
                stroke={slot.inkStroke}
                strokeWidth={1.1}
              />
              <MiniStar x={0} y={4} r={4.8} fill={slot.hatFill} stroke={slot.inkStroke} />
              {/* Whipped cream & marshmallows */}
              <ellipse
                cx={-11}
                cy={-24}
                rx={8}
                ry={6.5}
                fill="#FFFFFF"
                stroke={slot.inkStroke}
                strokeWidth={1.25}
              />
              <ellipse
                cx={11}
                cy={-24}
                rx={8}
                ry={6.5}
                fill="#FFFFFF"
                stroke={slot.inkStroke}
                strokeWidth={1.25}
              />
              <ellipse
                cx={0}
                cy={-28}
                rx={10}
                ry={7.5}
                fill="#FFFFFF"
                stroke={slot.inkStroke}
                strokeWidth={1.25}
              />
            </g>

            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
            />
            <Mitten x={40} y={120} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-25} />
            <Mitten x={115} y={120} slot={slot} isOutlineOnly={isOutlineOnly} rotate={10} />
          </g>
        );
      }

      case 'party-gift': {
        const cx = 66;
        const cy = 94;
        return (
          <g>
            {/* Bursting New Year Surprise Gift Box */}
            <g transform="translate(148, 130)">
              {/* Popping stars & confetti */}
              <MiniStar x={-8} y={-58} r={8} fill={slot.glowFill} stroke={slot.inkStroke} />
              <MiniStar x={14} y={-64} r={6.5} fill={slot.propAccent} stroke={slot.inkStroke} />
              <MiniStar x={24} y={-44} r={5.5} fill={slot.hatFill} stroke={slot.inkStroke} />
              <path
                d="M 2 -32 Q -6 -48 -18 -50"
                fill="none"
                stroke={slot.hatFill}
                strokeWidth={2}
                strokeLinecap="round"
              />
              <path
                d="M 8 -32 Q 16 -46 28 -48"
                fill="none"
                stroke={slot.propAccent}
                strokeWidth={2}
                strokeLinecap="round"
              />
              {/* Box base */}
              <rect
                x={-26}
                y={-18}
                width={52}
                height={46}
                rx={3}
                fill={slot.propSecondary}
                stroke={slot.inkStroke}
                strokeWidth={strokeW}
              />
              {/* Vertical & horizontal ribbon */}
              <rect
                x={-6}
                y={-18}
                width={12}
                height={46}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1.15}
              />
              <rect
                x={-26}
                y={0}
                width={52}
                height={10}
                fill={slot.propAccent}
                stroke={slot.inkStroke}
                strokeWidth={1.15}
              />
              {/* Tilted open lid */}
              <g transform="translate(4, -27) rotate(14)">
                <rect
                  x={-29}
                  y={-7}
                  width={58}
                  height={13}
                  rx={3}
                  fill={slot.propPrimary}
                  stroke={slot.inkStroke}
                  strokeWidth={strokeW}
                />
                <rect
                  x={-6}
                  y={-7}
                  width={12}
                  height={13}
                  fill={slot.propAccent}
                  stroke={slot.inkStroke}
                  strokeWidth={1.1}
                />
                {/* Bow on lid */}
                <ellipse
                  cx={-9}
                  cy={-11}
                  rx={7}
                  ry={4.5}
                  fill={slot.hatFill}
                  stroke={slot.inkStroke}
                  strokeWidth={1.2}
                />
                <ellipse
                  cx={9}
                  cy={-11}
                  rx={7}
                  ry={4.5}
                  fill={slot.hatFill}
                  stroke={slot.inkStroke}
                  strokeWidth={1.2}
                />
                <circle
                  cx={0}
                  cy={-10}
                  r={3.2}
                  fill={slot.propAccent}
                  stroke={slot.inkStroke}
                  strokeWidth={1.1}
                />
              </g>
            </g>

            <SnowflakeSpriteBase
              cx={cx}
              cy={cy}
              slot={slot}
              isOutlineOnly={isOutlineOnly}
              hatStyle="party"
            />
            <Mitten x={38} y={120} slot={slot} isOutlineOnly={isOutlineOnly} rotate={-25} />
            <Mitten x={108} y={118} slot={slot} isOutlineOnly={isOutlineOnly} rotate={15} />
          </g>
        );
      }
    }
  };

  return (
    <g>
      {renderCutLine()}
      <g transform={`translate(${ART_OFFSET_X}, ${ART_OFFSET_Y})`}>
        {renderCharacterArt()}
      </g>
    </g>
  );
}
