export type Cls = "underdense" | "overdense" | "head_echo" | "fragment" | "aircraft" | "interference" | "carrier";

export type Summary = {
  biggest_today_mm: number | null;
  brightest_today: number | null;
  by_class_today: Partial<Record<Cls, number>>;
  last_hour: number;
  longest_today: number | null;
  median_doppler_7d: number | null;
  ppm_hint: number | null;
  showers: { days_to_peak: number; name: string; peak: string; velocity_kms: number }[];
  status: {
    antenna?: string; clip_pct?: number; fs_out?: number; ifgr?: number; rfgr?: number; in_event?: boolean;
    location?: string; mode?: string; noise_db?: number | null; overflows?: number; ppm?: number;
    station?: string; time?: number; uptime_s?: number | null;
  };
  status_age: number | null;
  today: number;
  total: number;
  station?: { id: string; name: string; location: string | null };
};

export type Rate = { counts: Partial<Record<Cls, number[]>>; hours: number; start: number };
export type Daily = { start: number; days: number; counts: Partial<Record<Cls, number[]>>; showers: { name: string; from: string; peak: string; to: string; velocity_kms: number }[] };
export type Heat = { labels: string[]; matrix: number[][] };
export type Hist = { counts: number[]; edges: number[] };
export type Stats = {
  n: number; doppler: Hist; log_diam: Hist; log_duration: Hist; mag: Hist; noise: [number, number][];
};

export type Ev = {
  id: number; class: Cls; ts_start: number; duration: number | null; peak_snr: number | null;
  doppler_peak: number | null; doppler_drift: number | null; tau: number | null; decay_r2: number | null;
  fading: number | null; mag: number | null; mass_g: number | null; diam_mm: number | null;
};
export type EvFull = Ev & {
  energy?: number; doppler_span?: number; width?: number; rise?: number; plateau?: number | null; q?: number | null;
  shower?: string | null; v_assumed?: number | null; ts_peak: number;
  lightcurve?: number[]; lc_dt?: number; lc_t0: number;
  wf?: string; wf_rows: number; wf_cols: number; wf_f0: number; wf_df: number; wf_dt?: number;
};

export type Live = {
  seq: number; age: number; n: number; nn: number; nw: number; narrow: string; wide: string;
  fs: number; fs_d: number; center: number; target: number; error?: string;
};
