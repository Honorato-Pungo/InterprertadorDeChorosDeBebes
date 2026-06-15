/**
 * Serviço de Extração de MFCC
 * Responsável por extrair características MFCC (Mel-Frequency Cepstral Coefficients)
 */

export interface MFCCConfig {
  sampleRate: number;
  nMfcc: number;
  nFft: number;
  hopLength: number;
  nMels: number;
  fMin: number;
  fMax: number;
}

export interface MFCCFeatures {
  means: number[];
  stds: number[];
  combined: number[]; // [means, stds] = 26 características
}

export class MFCCService {
  private readonly defaultConfig: MFCCConfig = {
    sampleRate: 16000,
    nMfcc: 13,
    nFft: 2048,
    hopLength: 512,
    nMels: 128,
    fMin: 0,
    fMax: 8000,
  };

  /**
   * Extrair características MFCC do áudio
   * @param audioData Array de áudio normalizado [-1, 1]
   * @param config Configuração de MFCC (opcional)
   * @returns Features MFCC com médias, desvios e combinação
   */
  extractMFCC(
    audioData: Float32Array,
    config?: Partial<MFCCConfig>
  ): MFCCFeatures {
    try {
      const cfg = { ...this.defaultConfig, ...config };

      console.log('MFCCService: Extraindo MFCC');
      console.log(`MFCCService: Amostras de entrada: ${audioData.length}`);

      // Pré-processamento: aplicar janela de Hann
      const windowed = this.applyHannWindow(audioData);

      // Calcular Mel Spectrogram
      const melSpectrogram = this.computeMelSpectrogram(windowed, cfg);

      // Calcular MFCC usando logaritmo
      const mfccMatrix = this.computeMFCC(melSpectrogram, cfg.nMfcc);

      // Calcular estatísticas: média e desvio padrão
      const means = this.calculateMeans(mfccMatrix);
      const stds = this.calculateStds(mfccMatrix, means);

      // Combinar médias e desvios para 26 características
      const combined = [...means, ...stds];

      if (combined.length !== 26) {
        throw new Error(
          `MFCC resultou em ${combined.length} características, esperado 26`
        );
      }

      console.log(
        'MFCCService: MFCC extraído com sucesso (26 características)'
      );
      console.log(`MFCCService: Médias: ${means.length}, Desvios: ${stds.length}`);

      return {
        means,
        stds,
        combined,
      };
    } catch (error) {
      console.error('MFCCService: Erro ao extrair MFCC:', error);
      throw error;
    }
  }

  /**
   * Aplicar janela de Hann ao áudio
   */
  private applyHannWindow(audioData: Float32Array): Float32Array {
    const windowSize = audioData.length;
    const windowed = new Float32Array(windowSize);

    for (let i = 0; i < windowSize; i++) {
      const window =
        0.5 * (1 - Math.cos((2 * Math.PI * i) / (windowSize - 1)));
      windowed[i] = audioData[i] * window;
    }

    return windowed;
  }

  /**
   * Computar Mel Spectrogram
   */
  private computeMelSpectrogram(
    audioData: Float32Array,
    config: MFCCConfig
  ): number[][] {
    // Implementação simplificada usando FFT
    const spectrogram = this.computeSpectrogram(audioData, config);
    const melBanks = this.createMelBanks(
      config.nMels,
      config.nFft,
      config.sampleRate,
      config.fMin,
      config.fMax
    );

    const melSpec: number[][] = [];

    for (let i = 0; i < spectrogram.length; i++) {
      const melFrame: number[] = [];
      for (let j = 0; j < melBanks.length; j++) {
        let melEnergy = 0;
        for (let k = 0; k < melBanks[j].length; k++) {
          melEnergy += spectrogram[i][k] * melBanks[j][k];
        }
        melFrame.push(Math.max(melEnergy, 1e-10)); // Evitar log(0)
      }
      melSpec.push(melFrame);
    }

    return melSpec;
  }

  /**
   * Computar Spectrogram usando FFT simplificado
   */
  private computeSpectrogram(
    audioData: Float32Array,
    config: MFCCConfig
  ): number[][] {
    const spectrogram: number[][] = [];
    const nFrames = Math.max(
      1,
      Math.floor((audioData.length - config.nFft) / config.hopLength) + 1
    );

    for (let i = 0; i < nFrames; i++) {
      const start = i * config.hopLength;
      const end = start + config.nFft;
      const frame = new Float32Array(config.nFft);
      frame.set(audioData.slice(start, Math.min(end, audioData.length)));

      // Aplicar FFT simplificado
      const fftResult = this.simpleFft(frame);
      const magnitude = fftResult.map(
        (c) => Math.sqrt(c.real ** 2 + c.imag ** 2) / config.nFft
      );

      spectrogram.push(magnitude);
    }

    return spectrogram;
  }

  /**
   * FFT Cooley-Tukey simplificado
   */
  private simpleFft(frame: Float32Array): Array<{ real: number; imag: number }> {
    const n = frame.length;
    const result: Array<{ real: number; imag: number }> = Array(n).fill(0);

    // FFT simplificada usando transformação discreta de Fourier (DFT)
    for (let k = 0; k < n; k++) {
      let real = 0;
      let imag = 0;

      for (let n_idx = 0; n_idx < n; n_idx++) {
        const angle = (-2 * Math.PI * k * n_idx) / n;
        real += frame[n_idx] * Math.cos(angle);
        imag += frame[n_idx] * Math.sin(angle);
      }

      result[k] = { real, imag };
    }

    return result;
  }

  /**
   * Criar bancos de filtros Mel
   */
  private createMelBanks(
    nMels: number,
    nFft: number,
    sampleRate: number,
    fMin: number,
    fMax: number
  ): number[][] {
    const melBanks: number[][] = [];
    const binFreqs = new Array(nFft / 2 + 1)
      .fill(0)
      .map((_, i) => (i * sampleRate) / nFft);

    const melMin = this.hzToMel(fMin);
    const melMax = this.hzToMel(fMax);

    const melPoints = new Array(nMels + 2)
      .fill(0)
      .map((_, i) => this.melToHz(melMin + (i / (nMels + 1)) * (melMax - melMin)));

    for (let i = 1; i <= nMels; i++) {
      const bank = new Array(binFreqs.length).fill(0);
      const fLeft = melPoints[i - 1];
      const fCenter = melPoints[i];
      const fRight = melPoints[i + 1];

      for (let j = 0; j < binFreqs.length; j++) {
        const f = binFreqs[j];

        if (f >= fLeft && f <= fRight) {
          if (f <= fCenter) {
            bank[j] = (f - fLeft) / (fCenter - fLeft);
          } else {
            bank[j] = (fRight - f) / (fRight - fCenter);
          }
        }
      }

      melBanks.push(bank);
    }

    return melBanks;
  }

  /**
   * Converter Hz para Mel
   */
  private hzToMel(hz: number): number {
    return 2595 * Math.log10(1 + hz / 700);
  }

  /**
   * Converter Mel para Hz
   */
  private melToHz(mel: number): number {
    return 700 * (Math.pow(10, mel / 2595) - 1);
  }

  /**
   * Computar MFCC
   */
  private computeMFCC(melSpectrogram: number[][], nMfcc: number): number[][] {
    const mfccMatrix: number[][] = [];

    for (let i = 0; i < melSpectrogram.length; i++) {
      const melFrame = melSpectrogram[i];
      const logMel = melFrame.map((x) => Math.log(x));

      // Aplicar DCT simplificado
      const mfcc = this.dct(logMel).slice(0, nMfcc);
      mfccMatrix.push(mfcc);
    }

    return mfccMatrix;
  }

  /**
   * Discrete Cosine Transform simplificado
   */
  private dct(input: number[]): number[] {
    const n = input.length;
    const output = new Array(n).fill(0);
    const pi = Math.PI;

    for (let k = 0; k < n; k++) {
      let sum = 0;
      for (let n_idx = 0; n_idx < n; n_idx++) {
        sum += input[n_idx] * Math.cos((pi * k * (2 * n_idx + 1)) / (2 * n));
      }

      const scale = k === 0 ? Math.sqrt(1 / n) : Math.sqrt(2 / n);
      output[k] = scale * sum;
    }

    return output;
  }

  /**
   * Calcular média de cada coeficiente
   */
  private calculateMeans(mfccMatrix: number[][]): number[] {
    const nMfcc = mfccMatrix[0].length;
    const means = new Array(nMfcc).fill(0);

    for (let i = 0; i < mfccMatrix.length; i++) {
      for (let j = 0; j < nMfcc; j++) {
        means[j] += mfccMatrix[i][j];
      }
    }

    return means.map((m) => m / mfccMatrix.length);
  }

  /**
   * Calcular desvio padrão de cada coeficiente
   */
  private calculateStds(mfccMatrix: number[][], means: number[]): number[] {
    const nMfcc = mfccMatrix[0].length;
    const stds = new Array(nMfcc).fill(0);

    for (let i = 0; i < mfccMatrix.length; i++) {
      for (let j = 0; j < nMfcc; j++) {
        stds[j] += (mfccMatrix[i][j] - means[j]) ** 2;
      }
    }

    return stds.map((s) => Math.sqrt(s / mfccMatrix.length));
  }
}

export default new MFCCService();
