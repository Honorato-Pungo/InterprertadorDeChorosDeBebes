/**
 * Tipos TypeScript compartilhados
 */

export interface DetectionResult {
  classe: 'Choro' | 'Nao_Choro';
  probabilidadeChoro: number;
  confianca: number;
  timestamp: number;
}

export interface MFCCResult {
  means: number[];
  stds: number[];
  combined: number[];
}

export interface AudioConfig {
  sampleRate: number;
  numberOfChannels: number;
  bitRate: number;
}

export interface ScalerParams {
  media: number[];
  desvio: number[];
}
