import React from 'react';
import type {
  CharacterDescriptor,
  CharacterId,
  CharacterPackId,
  CutLineStyle,
  HostTier,
  LayoutDensity,
  PaperConfig,
  SheetMode,
  ThemeId,
} from '../types/print';
import {
  CHARACTER_PACKS,
  COLLAGE_THEME_PALETTES,
  THEME_OPTIONS,
} from '../data/collageThemes';
import {
  CHARACTER_VIEW_H,
  CHARACTER_VIEW_W,
  CharacterIllustration,
} from './CollageCharacters';
import {
  BACKDROP_BANNER_BAND_H,
  CollageBackdrop,
} from './CollageBackdrop';

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

export interface CollageCanvasProps {
  sheetMode: SheetMode;
  packId: CharacterPackId;
  layoutDensity: LayoutDensity;
  selectedCharacterIds: CharacterId[];
  cutLineStyle: CutLineStyle;
  showHeader: boolean;
  title: string;
  yearLabel: string;
  nameLine: string;
  showPlacementGuides: boolean;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function CollageCanvas({
  sheetMode,
  packId,
  layoutDensity,
  selectedCharacterIds,
  cutLineStyle,
  showHeader,
  title,
  yearLabel,
  nameLine,
  showPlacementGuides,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: CollageCanvasProps) {
  const palette = COLLAGE_THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const centerX = widthPt / 2;
  const footerY = innerY + innerH - 4;

  const pack = CHARACTER_PACKS[packId];
  const maxVisible = layoutDensity === '4-up' ? 4 : 6;
  const selectedSet = new Set<CharacterId>(selectedCharacterIds);
  const activeCharacters: CharacterDescriptor[] = pack.characters
    .filter((char) => selectedSet.has(char.id))
    .slice(0, maxVisible);

  // Fallback safeguard: always render at least the first character
  const piecesToRender =
    activeCharacters.length > 0 ? activeCharacters : [pack.characters[0]];

  const pageCount = sheetMode === 'kit' ? 2 : 1;
  const displayTitle = clampText(title || 'Happy New Year Cut & Paste', 46);
  const displayYear = clampText(yearLabel || '2027', 10);
  const trimmedNameLine = clampText(nameLine, 34);
  const hasNameFillBlank = trimmedNameLine.length > 0 && trimmedNameLine.endsWith(':');

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  // Grid geometry for Page 1 (Cutout Characters Sheet)
  const cols = 2;
  const rows = layoutDensity === '4-up' ? 2 : 3;
  const headerBlockH = showHeader ? 58 : 0;
  const gridTop = innerY + (showHeader ? headerBlockH + 8 : 4);
  const gridBottom = innerY + innerH - 22;
  const gridH = gridBottom - gridTop;
  const gapX = 16;
  const gapY = layoutDensity === '4-up' ? 16 : 10;
  const cellW = (innerW - gapX * (cols - 1)) / cols;
  const cellH = (gridH - gapY * (rows - 1)) / rows;
  const page1Scale = Math.min(cellW / CHARACTER_VIEW_W, cellH / CHARACTER_VIEW_H);

  // Backdrop scene rectangle for Page 2 & 1:1 shared physical cutout scale
  const sceneTop = innerY + (showHeader ? headerBlockH + 10 : 6);
  const sceneBottom = innerY + innerH - 24;
  const sceneH = sceneBottom - sceneTop;

  const scenePlayW = innerW - 20;
  const scenePlayH = sceneH - BACKDROP_BANNER_BAND_H - 12;
  const sceneMaxCols = layoutDensity === '4-up' ? 2 : 3;
  const sceneCols = Math.min(sceneMaxCols, piecesToRender.length);
  const sceneRows = piecesToRender.length <= sceneMaxCols ? 1 : 2;
  const sceneGapX = 8;
  const sceneGapY = 12;
  const sceneSlotW = (scenePlayW - sceneGapX * Math.max(0, sceneCols - 1)) / sceneCols;
  const sceneSlotH = (scenePlayH - sceneGapY * Math.max(0, sceneRows - 1)) / sceneRows;
  const page2Scale = Math.min(
    sceneSlotW / CHARACTER_VIEW_W,
    sceneSlotH / CHARACTER_VIEW_H
  );

  // In Full Kit mode, lock Page 1 and Page 2 to the exact same physical scale (1:1 match)
  const artScale = sheetMode === 'kit' ? Math.min(page1Scale, page2Scale) : page1Scale;
  const scaledW = CHARACTER_VIEW_W * artScale;
  const scaledH = CHARACTER_VIEW_H * artScale;

  // Center rows vertically if fewer rows are occupied than grid capacity
  const usedRows = Math.ceil(piecesToRender.length / cols);
  const usedGridH = usedRows * cellH + Math.max(0, usedRows - 1) * gapY;
  const verticalOffset = Math.max(0, (gridH - usedGridH) / 2);

  const renderSheetHeader = (subtitleCopy: string) => {
    if (!showHeader) {
      return null;
    }
    return (
      <g>
        <text
          x={innerX}
          y={innerY + 20}
          fill={palette.headingFill}
          fontFamily={palette.titleFont}
          fontSize={18}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          {displayTitle}
        </text>
        <text
          x={innerX}
          y={innerY + 37}
          fill={palette.subtitleFill}
          fontFamily={palette.bodyFont}
          fontSize={9.5}
          fontWeight={400}
          dominantBaseline="alphabetic"
        >
          {subtitleCopy}
        </text>

        {/* Right-aligned Year + Name/Class Line */}
        <text
          x={innerX + innerW}
          y={innerY + 19}
          fill={palette.headingFill}
          fontFamily={palette.titleFont}
          fontSize={14}
          fontWeight={700}
          textAnchor="end"
          dominantBaseline="alphabetic"
        >
          {displayYear}
        </text>

        {trimmedNameLine ? (
          hasNameFillBlank ? (
            <g>
              <text
                x={innerX + innerW - 116}
                y={innerY + 37}
                fill={palette.subtitleFill}
                fontFamily={palette.bodyFont}
                fontSize={9.5}
                fontWeight={400}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                {trimmedNameLine}
              </text>
              <line
                x1={innerX + innerW - 110}
                y1={innerY + 38}
                x2={innerX + innerW}
                y2={innerY + 38}
                stroke={palette.mutedTextFill}
                strokeWidth={0.85}
              />
            </g>
          ) : (
            <text
              x={innerX + innerW}
              y={innerY + 37}
              fill={palette.subtitleFill}
              fontFamily={palette.bodyFont}
              fontSize={9.5}
              fontWeight={400}
              textAnchor="end"
              dominantBaseline="alphabetic"
            >
              {trimmedNameLine}
            </text>
          )
        ) : null}

        {/* Minimal single hairline divider */}
        <line
          x1={innerX}
          y1={innerY + headerBlockH - 8}
          x2={innerX + innerW}
          y2={innerY + headerBlockH - 8}
          stroke={palette.frameStroke}
          strokeWidth={0.75}
        />
      </g>
    );
  };

  const renderFooter = (leftLabel: string, pageNumber: number) => (
    <g>
      <text
        x={innerX}
        y={footerY}
        fill={palette.mutedTextFill}
        fontFamily={palette.metaFont}
        fontSize={7.8}
        dominantBaseline="alphabetic"
      >
        {leftLabel}
      </text>

      {showFreeWatermark ? (
        <text
          x={centerX}
          y={footerY}
          fill="#999999"
          fontFamily={palette.bodyFont}
          fontSize={8}
          fontWeight={400}
          letterSpacing={0.4}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          PrintReadyTool.com
        </text>
      ) : null}

      <text
        x={innerX + innerW}
        y={footerY}
        fill={palette.mutedTextFill}
        fontFamily={palette.metaFont}
        fontSize={7.8}
        fontWeight={700}
        textAnchor="end"
        dominantBaseline="alphabetic"
      >
        {`Page ${pageNumber} of ${pageCount}`}
      </text>
    </g>
  );

  const pieceWord = piecesToRender.length === 1 ? 'cutout' : 'cutouts';
  const cutInstruction =
    cutLineStyle === 'none'
      ? sheetMode === 'kit'
        ? 'Color, cut out each winter friend, and glue them onto your New Year scene.'
        : 'Color and cut out each winter friend to craft cards, gifts, or collages.'
      : sheetMode === 'kit'
        ? 'Cut along the dashed lines and glue your characters onto the New Year scene.'
        : 'Cut carefully along the dashed lines to assemble your New Year collage.';

  return (
    <>
      {/* Page 1: Cutout Characters Sheet */}
      <div
        key={`${paper.id}-cutouts`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label={`${displayTitle} - Cutout Characters Sheet (Page 1 of ${pageCount})`}
        >
          {/* Full-bleed flat paper background */}
          <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

          {/* Optional clean worksheet header */}
          {renderSheetHeader(cutInstruction)}

          {/* Cutout characters grid */}
          <g>
            {piecesToRender.map((character, idx) => {
              const row = Math.floor(idx / cols);
              const col = idx % cols;
              const isLastRow = row === usedRows - 1;
              const itemsInThisRow = isLastRow
                ? piecesToRender.length - row * cols
                : cols;
              const rowWidth =
                itemsInThisRow * cellW + Math.max(0, itemsInThisRow - 1) * gapX;
              const rowStartX = innerX + (innerW - rowWidth) / 2;

              const cellX = rowStartX + col * (cellW + gapX);
              const cellY = gridTop + verticalOffset + row * (cellH + gapY);
              const tx = cellX + (cellW - scaledW) / 2;
              const ty = cellY + (cellH - scaledH) / 2;
              const slot = palette.slots[character.slotIndex % 6];

              return (
                <g
                  key={character.id}
                  transform={`translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${artScale.toFixed(4)})`}
                >
                  <CharacterIllustration
                    id={character.id}
                    slot={slot}
                    isOutlineOnly={palette.isOutlineOnly}
                    cutLineStyle={cutLineStyle}
                    cutLineStroke={palette.cutLineStroke}
                    yearLabel={displayYear}
                  />
                </g>
              );
            })}
          </g>

          {/* Footer metadata & conditional free watermark */}
          {renderFooter(
            `${pack.name} · ${piecesToRender.length} ${pieceWord} · ${paper.shortLabel}`,
            1
          )}
        </svg>
      </div>

      {/* Page 2: Matching New Year Winter Collage Scene Backdrop (Full Kit Mode) */}
      {sheetMode === 'kit' ? (
        <div
          key={`${paper.id}-backdrop`}
          className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
        >
          <svg
            ref={(el) => onRegisterSvg(1, el)}
            xmlns="http://www.w3.org/2000/svg"
            width={widthPt}
            height={heightPt}
            viewBox={`0 0 ${widthPt} ${heightPt}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-auto block"
            role="img"
            aria-label={`${displayTitle} - New Year Collage Scene Backdrop (Page 2 of ${pageCount})`}
          >
            {/* Full-bleed flat paper background */}
            <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

            {/* Optional clean worksheet header */}
            {renderSheetHeader(
              'Arrange and glue your cut-out characters across the snowy hills to build your scene.'
            )}

            {/* Pure-vector New Year collage scene backdrop */}
            <CollageBackdrop
              x={innerX}
              y={sceneTop}
              width={innerW}
              height={sceneH}
              yearLabel={displayYear}
              characters={piecesToRender}
              layoutDensity={layoutDensity}
              cutLineStyle={cutLineStyle}
              cutoutScale={artScale}
              showPlacementGuides={showPlacementGuides}
              palette={palette}
            />

            {/* Footer metadata & conditional free watermark */}
            {renderFooter(`Collage Scene Backdrop · ${paper.shortLabel}`, 2)}
          </svg>
        </div>
      ) : null}
    </>
  );
}
