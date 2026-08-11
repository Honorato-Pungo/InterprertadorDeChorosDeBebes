import { CLASSES_CHORO, ClasseChoro, InferenciaResult } from '@services/inferenciaService';

type LogData = unknown;

export const logger = {
  log: (module: string, message: string, data?: LogData) => {
    const timestamp = new Date().toLocaleTimeString();
    console.log(`[${timestamp}] [${module}] ${message}`, data ?? '');
  },

  error: (module: string, message: string, error?: LogData) => {
    const timestamp = new Date().toLocaleTimeString();
    console.error(`[${timestamp}] [${module}] ${message}`, error ?? '');
  },

  warn: (module: string, message: string, data?: LogData) => {
    const timestamp = new Date().toLocaleTimeString();
    console.warn(`[${timestamp}] [${module}] ${message}`, data ?? '');
  },

  info: (module: string, message: string, data?: LogData) => {
    const timestamp = new Date().toLocaleTimeString();
    console.log(`[${timestamp}] [${module}] ${message}`, data ?? '');
  },
};

export const converter = {
  secondsToMs: (seconds: number): number => seconds * 1000,
  msToSeconds: (ms: number): number => ms / 1000,
  linearToDb: (linear: number): number => 20 * Math.log10(linear),
  dbToLinear: (db: number): number => Math.pow(10, db / 20),
};

export const math = {
  clamp: (value: number, min: number, max: number): number => {
    return Math.max(min, Math.min(max, value));
  },

  normalize: (value: number, min: number, max: number): number => {
    return (value - min) / (max - min);
  },

  mean: (values: number[]): number => {
    return values.reduce((a, b) => a + b, 0) / values.length;
  },

  std: (values: number[], mean?: number): number => {
    const average = mean ?? math.mean(values);
    const variance =
      values.reduce((total, value) => total + Math.pow(value - average, 2), 0) /
      values.length;
    return Math.sqrt(variance);
  },

  percentile: (values: number[], p: number): number => {
    const sorted = [...values].sort((a, b) => a - b);
    const index = (p / 100) * (sorted.length - 1);
    const lower = Math.floor(index);
    const upper = Math.ceil(index);
    const weight = index % 1;

    if (lower === upper) {
      return sorted[lower];
    }

    return sorted[lower] * (1 - weight) + sorted[upper] * weight;
  },
};

export const validators = {
  isValidProbability: (value: number): boolean => {
    return Number.isFinite(value) && value >= 0 && value <= 100;
  },

  isValidAudioDuration: (duration: number): boolean => {
    return duration >= 4.0 && duration <= 6.5;
  },

  isValidMFCC: (mfcc: number[]): boolean => {
    return (
      Array.isArray(mfcc) &&
      mfcc.length === 101 &&
      mfcc.every((value) => Number.isFinite(value))
    );
  },

  isValidResult: (result: unknown): result is InferenciaResult => {
    if (!result || typeof result !== 'object') {
      return false;
    }

    const candidate = result as Partial<InferenciaResult>;

    return (
      typeof candidate.classe === 'string' &&
      (CLASSES_CHORO as readonly string[]).includes(candidate.classe) &&
      typeof candidate.probabilidade === 'number' &&
      validators.isValidProbability(candidate.probabilidade)
    );
  },
};

export const formatter = {
  percentage: (value: number, decimals: number = 2): string => {
    return `${value.toFixed(decimals)}%`;
  },

  seconds: (value: number, decimals: number = 1): string => {
    return `${value.toFixed(decimals)}s`;
  },

  timestamp: (date: Date = new Date()): string => {
    return date.toLocaleTimeString();
  },

  className: (classe: ClasseChoro): string => {
    return classe.toUpperCase();
  },
};
