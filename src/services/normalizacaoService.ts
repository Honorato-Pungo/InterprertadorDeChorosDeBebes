/**
 * Serviço de Normalização
 * Responsável por normalizar características usando StandardScaler
 */

import * as FileSystem from 'expo-file-system';

import normalizadorBundled from '../models/normalizador.json';

export interface ScalerParams {
  media: number[];
  desvio: number[];
}

export class NormalizacaoService {
  private scaler: ScalerParams | null = null;
  private scalerPath: string = `${FileSystem.documentDirectory}normalizador.json`;

  /**
   * Carregar parâmetros do normalizador
   */
  async carregarNormalizador(): Promise<ScalerParams> {
    try {
      console.log('NormalizacaoService: Carregando normalizador');

      // Verificar se arquivo existe
      const fileInfo = await FileSystem.getInfoAsync(this.scalerPath);

      if (!fileInfo.exists) {
        // Se não existir, usar valores padrão
        console.warn(
          'NormalizacaoService: Arquivo normalizador não encontrado, usando defaults'
        );
        this.scaler = this.validarScaler(normalizadorBundled as ScalerParams);
        return this.scaler;
      }

      // Ler arquivo JSON
      const content = await FileSystem.readAsStringAsync(this.scalerPath);
      this.scaler = this.validarScaler(JSON.parse(content) as ScalerParams);

      console.log('NormalizacaoService: Normalizador carregado com sucesso');
      return this.scaler;
    } catch (error) {
      console.error('NormalizacaoService: Erro ao carregar normalizador:', error);
      this.scaler = this.getDefaultScaler();
      return this.scaler;
    }
  }

  /**
   * Salvar parâmetros do normalizador
   */
  async salvarNormalizador(scaler: ScalerParams): Promise<void> {
    try {
      console.log('NormalizacaoService: Salvando normalizador');

      const content = JSON.stringify(scaler, null, 2);
      await FileSystem.writeAsStringAsync(this.scalerPath, content);

      this.scaler = scaler;
      console.log('NormalizacaoService: Normalizador salvo com sucesso');
    } catch (error) {
      console.error('NormalizacaoService: Erro ao salvar normalizador:', error);
      throw error;
    }
  }

  /**
   * Normalizar características usando StandardScaler
   * @param features Array de 26 características
   * @returns Array normalizado
   */
  normalizar(features: number[]): number[] {
    try {
      if (!this.scaler) {
        throw new Error('Normalizador não foi carregado');
      }

      if (features.length !== 26) {
        throw new Error(
          `Esperado 26 características, recebido ${features.length}`
        );
      }

      const normalized = features.map((valor, i) => {
        const media = this.scaler!.media[i];
        const desvio = this.scaler!.desvio[i];

        // StandardScaler: (x - media) / desvio
        if (desvio === 0) {
          console.warn(
            `NormalizacaoService: Desvio zero na característica ${i}`
          );
          return 0;
        }

        return (valor - media) / desvio;
      });

      return normalized;
    } catch (error) {
      console.error('NormalizacaoService: Erro ao normalizar:', error);
      throw error;
    }
  }

  /**
   * Obter scaler padrão (valores de exemplo)
   * Esses valores devem ser substituídos pelos reais após treinamento
   */
  private getDefaultScaler(): ScalerParams {
    return {
      media: Array(13).fill(0).concat(Array(13).fill(0)), // 26 zeros
      desvio: Array(13).fill(1).concat(Array(13).fill(1)), // 26 uns
    };
  }

  /**
   * Verificar se normalizador está carregado
   */
  isLoaded(): boolean {
    return this.scaler !== null;
  }

  /**
   * Obter parâmetros atuais do normalizador
   */
  getScalerParams(): ScalerParams | null {
    return this.scaler;
  }

  /**
   * Resetar normalizador
   */
  resetScaler(): void {
    this.scaler = null;
    console.log('NormalizacaoService: Normalizador resetado');
  }

  private validarScaler(scaler: ScalerParams): ScalerParams {
    if (scaler.media.length !== 26 || scaler.desvio.length !== 26) {
      console.warn(
        'NormalizacaoService: normalizador invalido, usando defaults'
      );
      return this.getDefaultScaler();
    }

    return scaler;
  }
}

export default new NormalizacaoService();
