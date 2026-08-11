import AudioValidationService from './audioValidationService';

export interface MFCCConfig {
  sampleRate: number;
  nMfcc: number;
  nFft: number;
  hopLength: number;
  nMels: number;
  fMin: number;
  fMax: number;
  rolloffPercent: number;
}

export interface AudioFeatures {
  mfccMeans: number[];
  mfccStds: number[];
  chromaMeans: number[];
  spectralContrastMeans: number[];
  zcr: number;
  rms: number;
  names: string[];
  combined: number[];
}

export type MFCCFeatures = AudioFeatures;

type SpectralFrame = {
  power: number[];
  frequencies: number[];
  samples: Float32Array;
};

export class MFCCService {
  private readonly defaultConfig: MFCCConfig = {
    sampleRate: 16000,
    nMfcc: 40,
    nFft: 2048,
    hopLength: 512,
    nMels: 128,
    fMin: 0,
    fMax: 8000,
    rolloffPercent: 0.85,
  };
  private readonly hannWindows = new Map<number, Float32Array>();
  private readonly melBanks = new Map<string, number[][]>();
  private readonly dctBases = new Map<string, number[][]>();

  extractFeatures(
    audioData: Float32Array,
    config?: Partial<MFCCConfig>,
    sampleRate?: number
  ): AudioFeatures {
    const cfg = { ...this.defaultConfig, ...config };
    const actualSampleRate = sampleRate ?? cfg.sampleRate;

    console.log('FeatureExtractionService: iniciando extracao de features');
    console.log(`FeatureExtractionService: sampleRate=${actualSampleRate}`);

    const validationResult = AudioValidationService.validateAndProcess(
      audioData,
      actualSampleRate
    );
    const processedAudio = validationResult.audioData;
    const processedSampleRate = validationResult.processing.sampleRate;
    const effectiveConfig = {
      ...cfg,
      sampleRate: processedSampleRate,
      fMax: Math.min(cfg.fMax, processedSampleRate / 2),
    };

    const frames = this.computeSpectralFrames(processedAudio, effectiveConfig);
    const melSpectrogram = this.computeMelSpectrogram(frames, effectiveConfig);
    const mfccMatrix = this.computeMFCC(melSpectrogram, effectiveConfig.nMfcc);
    const mfccMeans = this.calculateMeans(mfccMatrix);
    const mfccStds = this.calculateStds(mfccMatrix, mfccMeans);
    const chromaMatrix = this.computeChroma(frames);
    const chromaMeans = this.calculateMeans(chromaMatrix);
    const spectralContrastMatrix = this.computeSpectralContrast(frames);
    const spectralContrastMeans = this.calculateMeans(spectralContrastMatrix);

    const zcrFrames = frames.map((frame) => this.computeZcr(frame.samples));
    const rmsFrames = frames.map((frame) => this.computeRms(frame.samples));

    const zcr = this.mean(zcrFrames);
    const rms = this.mean(rmsFrames);

    const names = [
      ...Array.from({ length: effectiveConfig.nMfcc }, (_, index) => `mfcc_${index + 1}_mean`),
      ...Array.from({ length: effectiveConfig.nMfcc }, (_, index) => `mfcc_${index + 1}_std`),
      ...Array.from({ length: 12 }, (_, index) => `chroma_${index + 1}_mean`),
      ...Array.from({ length: 7 }, (_, index) => `spectral_contrast_${index + 1}_mean`),
      'zcr_mean',
      'rms_mean',
    ];

    const combined = [
      ...mfccMeans,
      ...mfccStds,
      ...chromaMeans,
      ...spectralContrastMeans,
      zcr,
      rms,
    ];

    if (!combined.every(Number.isFinite)) {
      throw new Error('Features extraidas contem valores nao-finitos');
    }

    console.log(`FeatureExtractionService: features extraidas=${combined.length}`);
    console.log(`FeatureExtractionService: nomes=${JSON.stringify(names)}`);
    console.log(
      `FeatureExtractionService: valores=${JSON.stringify(
        combined.map((value) => Number(value.toFixed(6)))
      )}`
    );

    return {
      mfccMeans,
      mfccStds,
      chromaMeans,
      spectralContrastMeans,
      zcr,
      rms,
      names,
      combined,
    };
  }

  extractMFCC(
    audioData: Float32Array,
    config?: Partial<MFCCConfig>,
    sampleRate?: number
  ): AudioFeatures {
    return this.extractFeatures(audioData, config, sampleRate);
  }

  private computeSpectralFrames(
    audioData: Float32Array,
    config: MFCCConfig
  ): SpectralFrame[] {
    const frames: SpectralFrame[] = [];
    const paddedAudio = this.centerPad(audioData, config.nFft);
    const hannWindow = this.getHannWindow(config.nFft);
    const frequencies = this.getFrequencies(config.nFft, config.sampleRate);
    const nFrames = Math.max(
      1,
      Math.floor((paddedAudio.length - config.nFft) / config.hopLength) + 1
    );

    for (let i = 0; i < nFrames; i++) {
      const start = i * config.hopLength;
      const frame = new Float32Array(config.nFft);
      frame.set(paddedAudio.subarray(start, start + config.nFft));

      const windowed = new Float32Array(config.nFft);
      for (let j = 0; j < frame.length; j++) {
        windowed[j] = frame[j] * hannWindow[j];
      }

      const power = this.computePowerSpectrum(windowed);
      frames.push({ power, frequencies, samples: frame });
    }

    return frames;
  }

  private computeMelSpectrogram(frames: SpectralFrame[], config: MFCCConfig): number[][] {
    const melBanks = this.getMelBanks(
      config.nMels,
      config.nFft,
      config.sampleRate,
      config.fMin,
      config.fMax
    );

    const melSpec = frames.map((frame) =>
      melBanks.map((bank) => {
        let melEnergy = 0;
        for (let i = 0; i < bank.length; i++) {
          melEnergy += frame.power[i] * bank[i];
        }
        return Math.max(melEnergy, 1e-10);
      })
    );

    return this.powerToDb(melSpec);
  }

  private computePowerSpectrum(frame: Float32Array): number[] {
    const n = frame.length;
    const real = Array.from(frame);
    const imag = new Array(n).fill(0);

    this.fft(real, imag);

    const bins = n / 2 + 1;
    const power = new Array<number>(bins);
    for (let i = 0; i < bins; i++) {
      power[i] = real[i] ** 2 + imag[i] ** 2;
    }

    return power;
  }

  private computeZcr(frame: Float32Array): number {
    if (frame.length < 2) {
      return 0;
    }

    let crossings = 0;
    for (let i = 1; i < frame.length; i++) {
      const previous = frame[i - 1];
      const current = frame[i];
      if ((previous >= 0 && current < 0) || (previous < 0 && current >= 0)) {
        crossings++;
      }
    }

    return crossings / (frame.length - 1);
  }

  private computeRms(frame: Float32Array): number {
    if (frame.length === 0) {
      return 0;
    }

    let sumSquares = 0;
    for (let i = 0; i < frame.length; i++) {
      sumSquares += frame[i] ** 2;
    }

    return Math.sqrt(sumSquares / frame.length);
  }

  private centerPad(audioData: Float32Array, nFft: number): Float32Array {
    const pad = Math.floor(nFft / 2);
    const padded = new Float32Array(audioData.length + pad * 2);
    padded.set(audioData, pad);
    return padded;
  }

  private createHannWindow(size: number): Float32Array {
    const window = new Float32Array(size);

    for (let i = 0; i < size; i++) {
      window[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / size);
    }

    return window;
  }

  private getHannWindow(size: number): Float32Array {
    let window = this.hannWindows.get(size);
    if (!window) {
      window = this.createHannWindow(size);
      this.hannWindows.set(size, window);
    }
    return window;
  }

  private getFrequencies(nFft: number, sampleRate: number): number[] {
    return Array.from({ length: nFft / 2 + 1 }, (_, bin) => (bin * sampleRate) / nFft);
  }

  private fft(real: number[], imag: number[]): void {
    const n = real.length;

    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) {
        j ^= bit;
      }
      j ^= bit;

      if (i < j) {
        [real[i], real[j]] = [real[j], real[i]];
        [imag[i], imag[j]] = [imag[j], imag[i]];
      }
    }

    for (let len = 2; len <= n; len <<= 1) {
      const angle = (-2 * Math.PI) / len;
      const wLenReal = Math.cos(angle);
      const wLenImag = Math.sin(angle);

      for (let i = 0; i < n; i += len) {
        let wReal = 1;
        let wImag = 0;

        for (let j = 0; j < len / 2; j++) {
          const even = i + j;
          const odd = even + len / 2;
          const oddReal = real[odd] * wReal - imag[odd] * wImag;
          const oddImag = real[odd] * wImag + imag[odd] * wReal;

          real[odd] = real[even] - oddReal;
          imag[odd] = imag[even] - oddImag;
          real[even] += oddReal;
          imag[even] += oddImag;

          const nextWReal = wReal * wLenReal - wImag * wLenImag;
          wImag = wReal * wLenImag + wImag * wLenReal;
          wReal = nextWReal;
        }
      }
    }
  }

  private createMelBanks(
    nMels: number,
    nFft: number,
    sampleRate: number,
    fMin: number,
    fMax: number
  ): number[][] {
    const binFreqs = new Array(nFft / 2 + 1)
      .fill(0)
      .map((_, i) => (i * sampleRate) / nFft);
    const melMin = this.hzToMelSlaney(fMin);
    const melMax = this.hzToMelSlaney(fMax);
    const melPoints = new Array(nMels + 2)
      .fill(0)
      .map((_, i) =>
        this.melToHzSlaney(melMin + (i / (nMels + 1)) * (melMax - melMin))
      );

    return Array.from({ length: nMels }, (_, melIndex) => {
      const bank = new Array(binFreqs.length).fill(0);
      const fLeft = melPoints[melIndex];
      const fCenter = melPoints[melIndex + 1];
      const fRight = melPoints[melIndex + 2];

      for (let bin = 0; bin < binFreqs.length; bin++) {
        const frequency = binFreqs[bin];

        if (frequency >= fLeft && frequency <= fRight) {
          bank[bin] =
            frequency <= fCenter
              ? (frequency - fLeft) / (fCenter - fLeft)
              : (fRight - frequency) / (fRight - fCenter);
        }
      }

      const enorm = 2 / (fRight - fLeft);
      return bank.map((value) => value * enorm);
    });
  }

  private getMelBanks(
    nMels: number,
    nFft: number,
    sampleRate: number,
    fMin: number,
    fMax: number
  ): number[][] {
    const key = `${nMels}:${nFft}:${sampleRate}:${fMin}:${fMax}`;
    let banks = this.melBanks.get(key);
    if (!banks) {
      banks = this.createMelBanks(nMels, nFft, sampleRate, fMin, fMax);
      this.melBanks.set(key, banks);
    }
    return banks;
  }

  private powerToDb(melSpectrogram: number[][]): number[][] {
    const amin = 1e-10;
    const topDb = 80;
    let maxDb = -Infinity;
    const dbSpectrogram = melSpectrogram.map((frame) =>
      frame.map((power) => {
        const db = 10 * Math.log10(Math.max(amin, power));
        maxDb = Math.max(maxDb, db);
        return db;
      })
    );

    const minDb = maxDb - topDb;
    return dbSpectrogram.map((frame) => frame.map((db) => Math.max(db, minDb)));
  }

  private hzToMelSlaney(hz: number): number {
    const fSp = 200 / 3;
    const minLogHz = 1000;
    const minLogMel = minLogHz / fSp;
    const logStep = Math.log(6.4) / 27;

    return hz >= minLogHz ? minLogMel + Math.log(hz / minLogHz) / logStep : hz / fSp;
  }

  private melToHzSlaney(mel: number): number {
    const fSp = 200 / 3;
    const minLogHz = 1000;
    const minLogMel = minLogHz / fSp;
    const logStep = Math.log(6.4) / 27;

    return mel >= minLogMel ? minLogHz * Math.exp(logStep * (mel - minLogMel)) : mel * fSp;
  }

  private computeMFCC(melSpectrogram: number[][], nMfcc: number): number[][] {
    return melSpectrogram.map((frame) => this.dct(frame, nMfcc));
  }

  private computeChroma(frames: SpectralFrame[]): number[][] {
    return frames.map((frame) => {
      const chroma = new Array<number>(12).fill(0);

      for (let i = 1; i < frame.power.length; i++) {
        const frequency = frame.frequencies[i];
        if (frequency <= 0) {
          continue;
        }

        const midi = 69 + 12 * Math.log2(frequency / 440);
        const pitchClass = ((Math.round(midi) % 12) + 12) % 12;
        chroma[pitchClass] += frame.power[i];
      }

      const max = Math.max(...chroma);
      return max > 0 ? chroma.map((value) => value / max) : chroma;
    });
  }

  private computeSpectralContrast(frames: SpectralFrame[]): number[][] {
    const quantile = 0.02;
    const bands = [
      [0, 200],
      [200, 400],
      [400, 800],
      [800, 1600],
      [1600, 3200],
      [3200, 6400],
      [6400, Infinity],
    ];

    return frames.map((frame) =>
      bands.map(([low, high]) => {
        const bandPower: number[] = [];

        for (let i = 1; i < frame.power.length; i++) {
          const frequency = frame.frequencies[i];
          if (frequency >= low && frequency < high) {
            bandPower.push(frame.power[i]);
          }
        }

        if (bandPower.length === 0) {
          return 0;
        }

        bandPower.sort((a, b) => a - b);
        const count = Math.max(1, Math.floor(bandPower.length * quantile));
        const valley = this.mean(bandPower.slice(0, count));
        const peak = this.mean(bandPower.slice(-count));

        return 10 * Math.log10(Math.max(peak, 1e-10)) - 10 * Math.log10(Math.max(valley, 1e-10));
      })
    );
  }

  private dct(input: number[], coefficientCount: number): number[] {
    const n = input.length;
    const basis = this.getDctBasis(n, coefficientCount);
    const output = new Array<number>(coefficientCount);

    for (let k = 0; k < coefficientCount; k++) {
      let sum = 0;
      for (let i = 0; i < n; i++) {
        sum += input[i] * basis[k][i];
      }

      output[k] = (k === 0 ? Math.sqrt(1 / n) : Math.sqrt(2 / n)) * sum;
    }

    return output;
  }

  private getDctBasis(size: number, coefficientCount: number): number[][] {
    const key = `${size}:${coefficientCount}`;
    let basis = this.dctBases.get(key);
    if (!basis) {
      basis = Array.from({ length: coefficientCount }, (_, k) =>
        Array.from({ length: size }, (_, i) =>
          Math.cos((Math.PI * k * (2 * i + 1)) / (2 * size))
        )
      );
      this.dctBases.set(key, basis);
    }
    return basis;
  }

  private calculateMeans(matrix: number[][]): number[] {
    const columns = matrix[0]?.length ?? 0;
    const means = new Array<number>(columns).fill(0);

    for (const row of matrix) {
      for (let column = 0; column < columns; column++) {
        means[column] += row[column];
      }
    }

    return means.map((value) => value / matrix.length);
  }

  private calculateStds(matrix: number[][], means: number[]): number[] {
    const stds = new Array<number>(means.length).fill(0);

    for (const row of matrix) {
      for (let column = 0; column < means.length; column++) {
        stds[column] += (row[column] - means[column]) ** 2;
      }
    }

    return stds.map((value) => Math.sqrt(value / matrix.length));
  }

  private mean(values: number[]): number {
    return values.length > 0 ? this.sum(values) / values.length : 0;
  }

  private sum(values: number[]): number {
    return values.reduce((total, value) => total + value, 0);
  }
}

export default new MFCCService();
