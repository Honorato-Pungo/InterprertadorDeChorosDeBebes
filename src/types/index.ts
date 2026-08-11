import type { ClasseChoro, ClasseProbabilidade } from '@services/inferenciaService';

export interface DetectionResult {
  classe: ClasseChoro;
  classeMaisProvavel: ClasseChoro;
  indiceClasse: number;
  probabilidade: number;
  probabilidades: ClasseProbabilidade[];
  confianca: number;
  timestamp: number;
}

export interface AudioFeatureResult {
  mfccMeans: number[];
  mfccStds: number[];
  chromaMeans: number[];
  spectralContrastMeans: number[];
  zcr: number;
  rms: number;
  names: string[];
  combined: number[];
}

export type MFCCResult = AudioFeatureResult;

export interface AudioConfig {
  sampleRate: number;
  numberOfChannels: number;
  bitRate: number;
}

export interface ScalerParams {
  media: number[];
  desvio: number[];
}
