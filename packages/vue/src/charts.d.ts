import type { GeckoComponent } from './core.js';

/** 'accent' | 'good' | 'warn' | 'bad', a palette name ('teal', 'rose', 'amber'…) or any CSS colour. */
export type ChartTone = 'accent' | 'good' | 'warn' | 'bad' | 'ink' | 'muted' | 'indigo' | 'teal' | 'rose' | 'amber' | 'violet' | 'green' | 'slate' | 'sky' | (string & {});

/* ---------- LineChart ---------- */
export interface LineSeries {
  name: string;
  /** Lines up with labels; null leaves a gap. */
  data: (number | null)[];
  tone?: ChartTone;
  /** Start hidden (its legend key turns it on). */
  hidden?: boolean;
}
export interface LineChartHandle {
  readonly labels: string[];
  readonly series: { name: string; data: (number | null)[]; shown: boolean }[];
  /** Points morph to the new values; added / removed series fade. */
  update(next: { labels?: string[]; series?: LineSeries[] }): LineChartHandle;
  /** Show the crosshair at a label (-1 hides it). */
  highlight(index: number | null): LineChartHandle;
  /** Hide or show a series; returns whether it is shown. */
  toggle(name: string, on?: boolean): boolean;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface LineChartProps {
  /** New labels morph in place. */
  labels: (string | number)[];
  /** New series morph in place (added / removed ones fade). */
  series: LineSeries[];
  /** Fill under each line (default true). */
  area?: boolean;
  /** Monotone curve (default true); false = straight segments. */
  smooth?: boolean;
  /** Each series sits on top of the ones before it. */
  stacked?: boolean;
  /** px (default 240); the width follows the element. */
  height?: number;
  /** Fix the bottom of the y-axis (default 0, or a nice value below the lowest point). */
  yMin?: number | null;
  /** Fix the top of the y-axis. */
  yMax?: number | null;
  /** About how many steps on the y-axis (default 4). */
  ticks?: number;
  /** Values in the tooltip, table and announcements. */
  format?: (v: number) => string;
  /** y-axis labels (default: format). */
  axisFormat?: (v: number) => string;
  /** Horizontal guide lines (default true). */
  grid?: boolean;
  /** Dots on hover only (default), always, or never. */
  dots?: 'hover' | boolean;
  /** The card that follows the crosshair (default true). */
  tooltip?: boolean;
  /** Keys that show / hide each series (default true). */
  legend?: boolean;
  /** Name for screen readers. */
  label?: string;
  words?: Record<string, string | ((...a: any[]) => string)>;
  /** The crosshair moved (index -1 when it hides). */
  onPoint?: (index: number, info: { label: string; values: (number | null)[] } | null, chart: LineChartHandle) => void;
}
/** <LineChart :labels="months" :series="[{ name: 'Income', data: [...] }]" /> — template ref → LineChartHandle */
export const LineChart: GeckoComponent<LineChartProps>;

/* ---------- Donut ---------- */
export interface DonutItem { label: string; value: number; tone?: ChartTone }
export interface DonutHandle {
  readonly data: { label: string; value: number; share: number }[];
  readonly total: number;
  /** The picked slice (-1 = none). */
  readonly selected: number;
  /** Slices morph to the new shares (matched by label). */
  set(data: DonutItem[]): void;
  /** Pick a slice by index or label (-1 clears); no @select. */
  select(which: number | string | null): DonutHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface DonutProps {
  /** New data morphs the slices (matched by label). */
  data: DonutItem[];
  /** px across (default 200; shrinks with a narrow parent). */
  size?: number;
  /** px, width of the ring (default 26). */
  thickness?: number;
  /** px between slices (default 3). */
  gap?: number;
  /** 'right' (default; drops below when there is no room) | 'bottom' | false. */
  legend?: 'right' | 'bottom' | false;
  /** Biggest first ('desc' or true) or smallest first ('asc'). */
  sort?: boolean | 'desc' | 'asc';
  /** Values in the middle, legend, table and read-outs. */
  format?: (v: number) => string;
  /** The line under the total (default "Total"); false = no text in the middle. */
  centre?: string | false | null;
  /** Name for screen readers. */
  label?: string;
  words?: Record<string, string | ((...a: any[]) => string)>;
  /** A slice was picked (index -1 when cleared). */
  onSelect?: (index: number, item: { label: string; value: number; share: number } | null, donut: DonutHandle) => void;
}
/** <Donut :data="[{ label: 'Scooters', value: 48 }]" /> — template ref → DonutHandle */
export const Donut: GeckoComponent<DonutProps>;

/* ---------- Gauge ---------- */
export interface GaugeHandle {
  readonly value: number;
  /** Swings from where it is now. */
  set(value: number): GaugeHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface GaugeProps {
  /** The number shown; a new value swings the needle from where it is now. */
  value: number;
  min?: number;
  /** Default 100. */
  max?: number;
  /** A tick on the arc + "Goal 1,000" under the number. */
  goal?: number | null;
  /** Each zone runs from the one before (or min) up to `to`. */
  zones?: { to: number; tone?: ChartTone; label?: string }[] | null;
  /** Colour of the filled arc when there are no zones (default 'accent'). */
  tone?: ChartTone;
  /** The number, the ends and the read-out. */
  format?: (v: number) => string;
  /** Shown under the number, and the meter's name. */
  label?: string;
  /** px across (default 240; shrinks with a narrow parent). */
  size?: number;
  /** false = no needle; the number moves up inside the arc. */
  needle?: boolean;
  /** min and max under the two ends (default true). */
  ends?: boolean;
  words?: { label?: string; goal?: (goal: string) => string; reached?: string; valuetext?: (value: string, goal: string, zone: string) => string };
}
/** <Gauge :value="864" :max="1200" :goal="1000" label="Today's sales" /> — template ref → GaugeHandle */
export const Gauge: GeckoComponent<GaugeProps>;

/* ---------- Leaderboard ---------- */
export interface LeaderboardItem {
  id?: string | number;
  label: string;
  value: number;
  sub?: string;
  /** A person for av(): { name, ini, tone }. */
  avatar?: { name?: string; ini?: string; tone?: string; [k: string]: unknown } | null;
  [key: string]: unknown;
}
export interface LeaderboardHandle {
  /** Every item in rank order, with its rank. */
  readonly items: (LeaderboardItem & { rank: number })[];
  /** Rows glide to their new ranks, bars stretch, numbers count. */
  set(items: LeaderboardItem[]): LeaderboardHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface LeaderboardProps {
  /** New items glide to their new ranks. */
  items: LeaderboardItem[];
  /** Rows shown (0 = all). */
  max?: number;
  /** The number on each row (also gets in-between values while it counts). */
  format?: (v: number) => string;
  /** A bar under each row, the leader = full width (default true). */
  bars?: boolean;
  /** Gold, silver and bronze on the top three (default true). */
  medals?: boolean;
  /** Name for screen readers. */
  label?: string;
  words?: Record<string, string | ((...a: any[]) => string)>;
}
/** <Leaderboard :items="[{ id: 'malee', label: 'Malee', value: 42 }]" /> — template ref → LeaderboardHandle */
export const Leaderboard: GeckoComponent<LeaderboardProps>;

/* ---------- Heatmap ---------- */
export type HeatmapDate = string | Date;
export interface HeatmapDay { date: Date; value: number | null; level: number }
export interface HeatmapHandle {
  /** The picked day, or null. */
  readonly value: Date | null;
  /** New numbers: every square re-shades in a ripple. */
  set(data: HeatmapProps['data']): HeatmapHandle;
  /** Pick a day (no @select); null clears. */
  select(date: HeatmapDate | null): HeatmapHandle;
  destroy(): void;
  readonly el: HTMLElement;
}
export interface HeatmapProps {
  /** [{ date: 'YYYY-MM-DD' | Date, value }] (a missing day counts as 0, null = no data), or a function read once at the start. */
  data: { date: HeatmapDate; value: number | null }[] | ((date: Date) => number | null);
  /** The picked day (v-model); a new value picks it in place. A click sets it to 'YYYY-MM-DD'. */
  modelValue?: HeatmapDate | null;
  /** The picked day at the start (no v-model). */
  defaultValue?: HeatmapDate | null;
  'onUpdate:modelValue'?: (day: string | null) => void;
  /** The last day on show (default today). */
  end?: HeatmapDate | null;
  /** Columns (default 26). */
  weeks?: number;
  /** 1 = Monday on top (default), 0 = Sunday. */
  weekStart?: number;
  /** Shades above "nothing" (default 4), or thresholds like [1, 5, 10, 20]. */
  levels?: number | number[];
  tone?: ChartTone;
  /** The number in the card and labels. */
  format?: (v: number) => string;
  /** Day and month names through Intl (default 'en'). */
  locale?: string;
  words?: Record<string, string | ((...a: any[]) => string)>;
  /** A day was clicked or picked with Enter / Space. */
  onSelect?: (day: HeatmapDay, heatmap: HeatmapHandle) => void;
}
/** <Heatmap v-model="day" :data="[{ date: '2026-12-03', value: 14 }]" /> — template ref → HeatmapHandle */
export const Heatmap: GeckoComponent<HeatmapProps>;

/* ---------- AdStats ---------- */
type DayLike = Date | string | number;
export interface AdDay { date: DayLike; impressions: number; clicks: number; spend?: number }
export type AdAction = 'pause' | 'extend' | { id: string; label?: string; icon?: string; primary?: boolean };
export interface AdTotals { impressions: number; clicks: number; ctr: number; spend?: number; cpc?: number }
export interface AdStatsHandle {
  readonly el: HTMLElement;
  readonly totals: AdTotals;
  readonly status: 'running' | 'paused' | 'ended' | 'scheduled';
  /** Change options: numbers count on from where they were, the chart morphs. */
  update(options: Partial<AdStatsProps>): AdStatsHandle;
  destroy(): void;
}
export interface AdStatsProps {
  title?: string;
  sub?: string;
  daily?: AdDay[];
  /** Totals of the period before (for ▲ / ▼). */
  previous?: { impressions: number; clicks: number; spend?: number } | null;
  /** Or the rows of the period before. */
  compare?: AdDay[] | null;
  /** Total spent (else the sum of daily spend); null = no money tiles. */
  spend?: number | null;
  /** Campaign days. */
  start?: DayLike | null;
  end?: DayLike | null;
  /** Default: now. */
  today?: DayLike | null;
  /** null = from the dates. */
  status?: 'running' | 'paused' | 'ended' | 'scheduled' | null;
  actions?: AdAction[];
  clicksAs?: 'bars' | 'line';
  /** The daily chart (true). */
  chart?: boolean;
  /** Money. */
  format?: (n: number) => string;
  /** Counts. */
  number?: (n: number) => string;
  date?: (d: Date) => string;
  words?: { status?: Record<string, string>; actions?: Record<string, string>; [key: string]: string | ((...a: any[]) => string) | Record<string, string> | undefined };
  /** May return a promise (the button is busy; 'pause' / 'resume' then flip the status; false = don't). */
  onAction?: (id: string, ad: AdStatsHandle) => unknown;
}
/** <AdStats :daily="rows" :previous="lastWeek" /> — template ref → AdStatsHandle */
export const AdStats: GeckoComponent<AdStatsProps>;

export {};
