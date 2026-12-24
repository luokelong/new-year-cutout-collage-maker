import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { CollageCanvas } from './components/CollageCanvas';
import {
  CHARACTER_PACKS,
  THEME_OPTIONS,
  getPackCharacterIds,
} from './data/collageThemes';
import type {
  CharacterId,
  CharacterPackId,
  CollageFormState,
  CutLineStyle,
  HostContext,
  HostTier,
  LayoutDensity,
  PaperSize,
  SheetMode,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'new-year-cutout-collage-maker';
const TOOL_TITLE = 'New Year Cutout Collage Maker';
const TOOL_SUBTITLE = 'Customize cutout characters, cut lines, scenes & print themes';

const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const DEFAULT_FORM_STATE: CollageFormState = {
  sheetMode: 'kit',
  packId: 'snowflake-friends',
  layoutDensity: '6-up',
  selectedCharacterIds: getPackCharacterIds('snowflake-friends'),
  cutLineStyle: 'contoured',
  showHeader: true,
  title: 'Happy New Year Cut & Paste',
  yearLabel: '2027',
  nameLine: 'Name:',
  showPlacementGuides: true,
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_PACK_IDS = new Set<CharacterPackId>([
  'snowflake-friends',
  'new-year-crew',
]);
const VALID_CUT_LINE_STYLES = new Set<CutLineStyle>([
  'contoured',
  'rounded-card',
  'wide-bubble',
  'none',
]);

const CUT_LINE_OPTIONS: Array<{ id: CutLineStyle; label: string; hint: string }> = [
  { id: 'contoured', label: 'Contoured', hint: 'Die-cut silhouette' },
  { id: 'rounded-card', label: 'Rounded Card', hint: 'Straight card cuts' },
  { id: 'wide-bubble', label: 'Wide Kid-Safe', hint: 'Extra scissor margin' },
  { id: 'none', label: 'None', hint: 'Borderless art' },
];

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: CollageFormState
): CollageFormState {
  const sheetMode: SheetMode =
    raw.sheetMode === 'kit' || raw.sheetMode === 'cutouts'
      ? raw.sheetMode
      : defaults.sheetMode;

  const packId: CharacterPackId =
    typeof raw.packId === 'string' && VALID_PACK_IDS.has(raw.packId as CharacterPackId)
      ? (raw.packId as CharacterPackId)
      : defaults.packId;

  const layoutDensity: LayoutDensity =
    raw.layoutDensity === '6-up' || raw.layoutDensity === '4-up'
      ? raw.layoutDensity
      : defaults.layoutDensity;

  const validIdsForPack = new Set<CharacterId>(getPackCharacterIds(packId));
  let selectedCharacterIds: CharacterId[] = getPackCharacterIds(packId);
  if (Array.isArray(raw.selectedCharacterIds)) {
    const filtered = raw.selectedCharacterIds.filter(
      (id): id is CharacterId =>
        typeof id === 'string' && validIdsForPack.has(id as CharacterId)
    );
    const unique = Array.from(new Set(filtered));
    if (unique.length > 0) {
      selectedCharacterIds = unique;
    }
  }

  const cutLineStyle: CutLineStyle =
    typeof raw.cutLineStyle === 'string' &&
    VALID_CUT_LINE_STYLES.has(raw.cutLineStyle as CutLineStyle)
      ? (raw.cutLineStyle as CutLineStyle)
      : defaults.cutLineStyle;

  const showHeader =
    typeof raw.showHeader === 'boolean' ? raw.showHeader : defaults.showHeader;

  const title =
    typeof raw.title === 'string' ? raw.title.slice(0, 60) : defaults.title;

  const yearLabel =
    typeof raw.yearLabel === 'string' ? raw.yearLabel.slice(0, 10) : defaults.yearLabel;

  const nameLine =
    typeof raw.nameLine === 'string' ? raw.nameLine.slice(0, 40) : defaults.nameLine;

  const showPlacementGuides =
    typeof raw.showPlacementGuides === 'boolean'
      ? raw.showPlacementGuides
      : defaults.showPlacementGuides;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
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
    paperSize,
    themeId,
  };
}

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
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
    paperSize,
    themeId,
  } = formState;

  const pageCount = sheetMode === 'kit' ? 2 : 1;
  const maxPieces = layoutDensity === '4-up' ? 4 : 6;
  const activePack = CHARACTER_PACKS[packId];

  const updateFormField = useCallback(
    <K extends keyof CollageFormState>(field: K, value: CollageFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const handleSelectPack = useCallback(
    (nextPackId: CharacterPackId) => {
      setFormState((prev) => {
        if (prev.packId === nextPackId) {
          return prev;
        }
        const allIds = getPackCharacterIds(nextPackId);
        const cap = prev.layoutDensity === '4-up' ? 4 : 6;
        return {
          ...prev,
          packId: nextPackId,
          selectedCharacterIds: allIds.slice(0, cap),
        };
      });
    },
    [setFormState]
  );

  const handleSelectDensity = useCallback(
    (nextDensity: LayoutDensity) => {
      setFormState((prev) => {
        if (prev.layoutDensity === nextDensity) {
          return prev;
        }
        const packIds = getPackCharacterIds(prev.packId);
        if (nextDensity === '4-up') {
          return {
            ...prev,
            layoutDensity: nextDensity,
            selectedCharacterIds: prev.selectedCharacterIds.slice(0, 4),
          };
        }
        // When expanding from 4-up to 6-up, if user still had all 4 default picks, fill all 6 cleanly
        const nextSelection =
          prev.selectedCharacterIds.length === 4
            ? packIds
            : prev.selectedCharacterIds;
        return {
          ...prev,
          layoutDensity: nextDensity,
          selectedCharacterIds: nextSelection,
        };
      });
    },
    [setFormState]
  );

  const handleToggleCharacter = useCallback(
    (charId: CharacterId) => {
      setFormState((prev) => {
        const current = prev.selectedCharacterIds;
        const exists = current.includes(charId);
        if (exists) {
          if (current.length <= 1) {
            return prev;
          }
          return {
            ...prev,
            selectedCharacterIds: current.filter((id) => id !== charId),
          };
        }
        const cap = prev.layoutDensity === '4-up' ? 4 : 6;
        if (current.length >= cap) {
          // Replace the last slot so clicking a new character always gives immediate response
          return {
            ...prev,
            selectedCharacterIds: [...current.slice(0, cap - 1), charId],
          };
        }
        return {
          ...prev,
          selectedCharacterIds: [...current, charId],
        };
      });
    },
    [setFormState]
  );

  const handleSelectAllCharacters = useCallback(() => {
    setFormState((prev) => {
      const allIds = getPackCharacterIds(prev.packId);
      const cap = prev.layoutDensity === '4-up' ? 4 : 6;
      return {
        ...prev,
        selectedCharacterIds: allIds.slice(0, cap),
      };
    });
  }, [setFormState]);

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Keep ref array trimmed cleanly when pageCount switches between 1 and 2
  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail:
        'Restored the 2-page Snowflake Friends kit, US Letter paper size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(title);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    // Wait two frames so the loading spinner and disabled button paint before synchronous
    // SVG serialization or window.print() runs.
    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (
                !isExportingRef.current ||
                activeExportRef.current?.requestId !== requestId
              ) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const visibleCount = Math.min(selectedCharacterIds.length, maxPieces);
  const canSelectMore = visibleCount < maxPieces;

  const controls = (
    <>
      {/* 1. Sheet & Character Pack */}
      <section aria-labelledby="section-layout" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-layout" className="text-xs font-semibold text-slate-900">
            1. Sheet &amp; Character Set
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Sheet Mode Switch */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">Sheet Mode</span>
            <span className="text-[11px] text-slate-400 font-tabular">
              {pageCount === 2 ? 'Cutouts + Backdrop' : 'Single cutout sheet'}
            </span>
          </div>
          <div
            role="group"
            aria-label="Sheet mode"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
          >
            {(
              [
                { id: 'kit', label: 'Full Kit (2 Pages)' },
                { id: 'cutouts', label: 'Cutouts Only' },
              ] as const
            ).map((mode) => {
              const active = sheetMode === mode.id;
              return (
                <button
                  key={mode.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => updateFormField('sheetMode', mode.id)}
                  className={`min-h-[36px] px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Character Pack Selector */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Character Pack</span>
          <div role="radiogroup" aria-label="Character pack" className="grid grid-cols-2 gap-2">
            {(['snowflake-friends', 'new-year-crew'] as const).map((id) => {
              const pack = CHARACTER_PACKS[id];
              const isSelected = packId === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectPack(id)}
                  className={`p-2.5 rounded-xl border-2 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <span className="block text-xs font-semibold text-slate-900 leading-snug">
                    {pack.name}
                  </span>
                  <span className="block mt-0.5 text-[11px] text-slate-500 leading-tight">
                    {id === 'snowflake-friends' ? '6 winter sprites' : '6 festive sprites'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Layout Density */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">Cutout Size</span>
            <span className="text-[11px] text-slate-400 font-tabular">
              {layoutDensity === '4-up' ? '2 × 2 · Larger for preschool' : '2 × 3 · Classic 6-up'}
            </span>
          </div>
          <div
            role="group"
            aria-label="Cutout grid density"
            className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
          >
            {(
              [
                { id: '6-up', label: '6-Up Standard' },
                { id: '4-up', label: '4-Up Large' },
              ] as const
            ).map((opt) => {
              const active = layoutDensity === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSelectDensity(opt.id)}
                  className={`min-h-[34px] px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Cutout Pieces & Cut Lines */}
      <section aria-labelledby="section-pieces" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-pieces" className="text-xs font-semibold text-slate-900">
            2. Cutout Pieces &amp; Cut Lines
          </h2>
          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-tabular">
            <span>
              {visibleCount}/{maxPieces} active
            </span>
            {canSelectMore ? (
              <>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <button
                  type="button"
                  onClick={handleSelectAllCharacters}
                  className="font-medium text-slate-700 hover:text-slate-900 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
                >
                  Fill all
                </button>
              </>
            ) : null}
          </div>
        </div>

        {/* Character Selection Grid */}
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Select cutout characters">
          {activePack.characters.map((character) => {
            const isSelected = selectedCharacterIds.slice(0, maxPieces).includes(character.id);
            return (
              <button
                key={character.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleToggleCharacter(character.id)}
                className={`min-h-[38px] px-3 py-2 rounded-xl border text-left text-xs font-medium transition-colors flex items-center justify-between gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{character.name}</span>
                <span
                  aria-hidden="true"
                  className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-white/15 text-white' : 'border border-slate-300 bg-white'
                  }`}
                >
                  {isSelected ? <Check className="w-3 h-3" /> : null}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scissor Cut-Line Style */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">Scissor Cut Lines</span>
          <div
            role="radiogroup"
            aria-label="Scissor cut-line style"
            className="grid grid-cols-2 gap-2"
          >
            {CUT_LINE_OPTIONS.map((option) => {
              const isSelected = cutLineStyle === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => updateFormField('cutLineStyle', option.id)}
                  className={`px-3 py-2 rounded-xl border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-50 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                  }`}
                >
                  <span className="block text-xs font-semibold text-slate-900 leading-tight">
                    {option.label}
                  </span>
                  <span className="block mt-0.5 text-[11px] text-slate-500 leading-tight">
                    {option.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Optional Backdrop Glue Guides Toggle (Full Kit only) */}
        {sheetMode === 'kit' ? (
          <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer select-none">
            <span className="text-xs text-slate-700 leading-snug">
              Show dashed glue guides on Page 2 scene
            </span>
            <input
              type="checkbox"
              checked={showPlacementGuides}
              onChange={(e) => updateFormField('showPlacementGuides', e.target.checked)}
              className="w-4 h-4 accent-slate-900 rounded cursor-pointer shrink-0"
            />
          </label>
        ) : null}
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Header & Personalization */}
      <section aria-labelledby="section-header" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-header" className="text-xs font-semibold text-slate-900">
            3. Header &amp; Personalization
          </h2>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
            <span>Show header</span>
            <input
              type="checkbox"
              checked={showHeader}
              onChange={(e) => updateFormField('showHeader', e.target.checked)}
              className="w-4 h-4 accent-slate-900 rounded cursor-pointer"
            />
          </label>
        </div>

        {showHeader ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sheet-title" className="text-xs font-medium text-slate-700">
                Sheet Title
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {title.length}/60
              </span>
            </div>
            <input
              id="sheet-title"
              type="text"
              value={title}
              maxLength={60}
              onChange={(e) => updateFormField('title', e.target.value)}
              placeholder="Happy New Year Cut & Paste"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
            />
          </div>
        ) : null}

        <div className={`grid gap-3 ${showHeader ? 'grid-cols-[112px_1fr]' : 'grid-cols-1'}`}>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="sheet-year" className="text-xs font-medium text-slate-700">
                New Year
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {yearLabel.length}/10
              </span>
            </div>
            <input
              id="sheet-year"
              type="text"
              value={yearLabel}
              maxLength={10}
              onChange={(e) => updateFormField('yearLabel', e.target.value)}
              placeholder="2027"
              className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors font-tabular"
            />
          </div>

          {showHeader ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sheet-name-line" className="text-xs font-medium text-slate-700">
                  Name / Class Line
                </label>
                <span className="text-[11px] text-slate-400 font-mono font-tabular">
                  {nameLine.length}/40
                </span>
              </div>
              <input
                id="sheet-name-line"
                type="text"
                value={nameLine}
                maxLength={40}
                onChange={(e) => updateFormField('nameLine', e.target.value)}
                placeholder="Name: (or Room 104)"
                className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
              />
            </div>
          ) : null}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Craft Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 28–65 lb (105–176 gsm) matte paper or light cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; in your PDF viewer so dashed cutting margins and
          scene proportions stay crisp within the 36 pt safe area.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Color, Cut &amp; Glue
          </strong>
          Choose <strong>Ink Saver</strong> for crayons and colored pencils, or pick a Pro
          color palette for ready-to-cut New Year craft stations.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Tailor for Age &amp; Skill
          </strong>
          Pair <strong>4-Up Large</strong> with <strong>Wide Kid-Safe</strong> or{' '}
          <strong>Rounded Card</strong> outlines for preschool scissor practice.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle={TOOL_TITLE}
      toolSubtitle={TOOL_SUBTITLE}
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <CollageCanvas
          sheetMode={sheetMode}
          packId={packId}
          layoutDensity={layoutDensity}
          selectedCharacterIds={selectedCharacterIds}
          cutLineStyle={cutLineStyle}
          showHeader={showHeader}
          title={title}
          yearLabel={yearLabel}
          nameLine={nameLine}
          showPlacementGuides={showPlacementGuides}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
