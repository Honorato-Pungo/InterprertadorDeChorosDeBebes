import * as FileSystem from 'expo-file-system';

import desviosBundled from '../models/desvio.json';
import mediasBundled from '../models/media.json';

export interface ScalerParams {
  media: number[];
  desvio: number[];
}

export class NormalizacaoService {
  private scaler: ScalerParams | null = null;
  private scalerPath = `${FileSystem.documentDirectory}normalizador.json`;

  async carregarNormalizador(): Promise<ScalerParams> {
    try {
      console.log('NormalizacaoService: carregando medias e desvios bundled');

      this.scaler = this.validarScaler({
        media: this.validarVetor(mediasBundled, 'media'),
        desvio: this.validarVetor(desviosBundled, 'desvio'),
      });

      console.log(
        `NormalizacaoService: normalizador carregado com ${this.scaler.media.length} features`
      );
      return this.scaler;
    } catch (error) {
      console.error('NormalizacaoService: erro ao carregar normalizador:', error);
      throw error;
    }
  }

  async salvarNormalizador(scaler: ScalerParams): Promise<void> {
    const validScaler = this.validarScaler(scaler);
    const content = JSON.stringify(validScaler, null, 2);

    await FileSystem.writeAsStringAsync(this.scalerPath, content);
    this.scaler = validScaler;
    console.log('NormalizacaoService: normalizador salvo com sucesso');
  }

  normalizar(features: number[]): number[] {
    if (!this.scaler) {
      throw new Error('Normalizador nao foi carregado');
    }

    if (features.length !== this.scaler.media.length) {
      throw new Error(
        [
          'Quantidade de features incompativel com o normalizador.',
          `Recebido: ${features.length}`,
          `Esperado pelo scaler: ${this.scaler.media.length}`,
        ].join(' ')
      );
    }

    const normalized = features.map((value, index) => {
      const mean = this.scaler?.media[index] ?? 0;
      const rawStd = this.scaler?.desvio[index] ?? 1;
      const std = rawStd === 0 ? 1 : rawStd;

      return (value - mean) / std;
    });

    console.log(
      `NormalizacaoService: features normalizadas (${normalized.length}) sem alterar vetor original`
    );
    return normalized;
  }

  isLoaded(): boolean {
    return this.scaler !== null;
  }

  getScalerParams(): ScalerParams | null {
    return this.scaler;
  }

  getFeatureCount(): number | null {
    return this.scaler?.media.length ?? null;
  }

  resetScaler(): void {
    this.scaler = null;
    console.log('NormalizacaoService: normalizador resetado');
  }

  private validarVetor(raw: unknown, nome: 'media' | 'desvio'): number[] {
    if (!Array.isArray(raw)) {
      throw new Error(`${nome}.json invalido: esperado um array de numeros`);
    }

    return raw.map(Number);
  }

  private validarScaler(scaler: ScalerParams): ScalerParams {
    if (scaler.media.length === 0 || scaler.desvio.length === 0) {
      throw new Error('Normalizador invalido: arrays vazios');
    }

    if (scaler.media.length !== scaler.desvio.length) {
      throw new Error(
        `Normalizador invalido: media tem ${scaler.media.length}, desvio tem ${scaler.desvio.length}`
      );
    }

    const invalidMean = scaler.media.findIndex((value) => !Number.isFinite(value));
    const invalidStd = scaler.desvio.findIndex((value) => !Number.isFinite(value));

    if (invalidMean >= 0 || invalidStd >= 0) {
      throw new Error(
        `Normalizador invalido: valor nao-finito em media[${invalidMean}] ou desvio[${invalidStd}]`
      );
    }

    return scaler;
  }
}

export default new NormalizacaoService();
