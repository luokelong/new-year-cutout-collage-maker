export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'winter-pastel'
  | 'nordic-berry'
  | 'midnight-gold';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type SheetMode = 'kit' | 'cutouts';

export type CharacterPackId = 'snowflake-friends' | 'new-year-crew';

export type LayoutDensity = '6-up' | '4-up';

export type CutLineStyle = 'contoured' | 'rounded-card' | 'wide-bubble' | 'none';

export type SnowflakeCharacterId =
  | 'sweeper'
  | 'shoveler'
  | 'feeder'
  | 'lantern'
  | 'mailbox'
  | 'sledder';

export type NewYearCharacterId =
  | 'clock'
  | 'sparkler'
  | 'wish-lantern'
  | 'balloons'
  | 'cocoa'
  | 'party-gift';

export type CharacterId = SnowflakeCharacterId | NewYearCharacterId;

export interface CharacterDescriptor {
  id: CharacterId;
  packId: CharacterPackId;
  name: string;
  shortLabel: string;
  slotIndex: number;
}

export interface CollageFormState extends Record<string, unknown> {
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
  paperSize: PaperSize;
  themeId: ThemeId;
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}
