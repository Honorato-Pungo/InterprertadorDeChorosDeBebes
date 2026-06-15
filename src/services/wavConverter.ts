import * as FileSystem from 'expo-file-system';

export interface WavHeader {
  chunkId: Uint8Array;
  chunkSize: number;
  format: Uint8Array;
  subchunk1Id: Uint8Array;
  subchunk1Size: number;
  audioFormat: number;
  numChannels: number;
  sampleRate: number;
  byteRate: number;
  blockAlign: number;
  bitsPerSample: number;
  subchunk2Id: Uint8Array;
  subchunk2Size: number;
}

type DataChunk = {
  offset: number;
  size: number;
};

export class WavConverter {
  private readonly fallbackSampleRate = 16000;
  private readonly fallbackDurationSeconds = 5;
  private readonly targetSampleRate = 16000;
  private readonly targetDurationSeconds = 5;

  async convertToWav(audioUri: string, outputPath?: string): Promise<string> {
    try {
      console.log('WavConverter: iniciando conversao para WAV');
      console.log(`WavConverter: entrada: ${audioUri}`);

      const wavPath =
        outputPath || `${FileSystem.documentDirectory}audio_${Date.now()}.wav`;

      if (audioUri.toLowerCase().endsWith('.wav')) {
        await FileSystem.copyAsync({
          from: audioUri,
          to: wavPath,
        });
        console.log('WavConverter: arquivo WAV copiado com sucesso');
        return wavPath;
      }

      const audioData = await FileSystem.readAsStringAsync(audioUri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await FileSystem.writeAsStringAsync(wavPath, audioData, {
        encoding: FileSystem.EncodingType.Base64,
      });

      console.warn(
        'WavConverter: arquivo nao-WAV copiado sem decodificacao PCM; use WAV PCM para inferencia real'
      );
      return wavPath;
    } catch (error) {
      console.error('WavConverter: erro na conversao:', error);
      throw error;
    }
  }

  async extractAudioData(wavUri: string): Promise<Float32Array> {
    try {
      console.log('WavConverter: extraindo dados do WAV');

      const wavData = await FileSystem.readAsStringAsync(wavUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const bytes = this.base64ToBytes(wavData);

      if (bytes.length < 44) {
        console.warn('WavConverter: arquivo pequeno demais, usando silencio');
        return this.createSilentAudio();
      }

      const header = this.parseWavHeader(bytes);
      if (!this.isValidWavHeader(header)) {
        console.warn('WavConverter: WAV PCM 16-bit invalido, usando silencio');
        return this.createSilentAudio();
      }

      const dataChunk = this.findDataChunk(bytes);
      if (!dataChunk) {
        console.warn('WavConverter: chunk data nao encontrado, usando silencio');
        return this.createSilentAudio();
      }

      const audioBytes = bytes.slice(dataChunk.offset, dataChunk.offset + dataChunk.size);
      const monoAudio = this.decodePcm16ToMono(audioBytes, header.numChannels);
      const resampled = this.resampleLinear(
        monoAudio,
        header.sampleRate,
        this.targetSampleRate
      );
      const fitted = this.fitToTargetDuration(resampled);

      console.log(
        `WavConverter: audio normalizado para ${fitted.length} amostras (${this.targetDurationSeconds}s)`
      );

      return fitted;
    } catch (error) {
      console.error('WavConverter: erro ao extrair dados:', error);
      throw error;
    }
  }

  private base64ToBytes(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);

    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    return bytes;
  }

  private parseWavHeader(bytes: Uint8Array): WavHeader {
    const view = new DataView(bytes.buffer);

    return {
      chunkId: bytes.slice(0, 4),
      chunkSize: view.getUint32(4, true),
      format: bytes.slice(8, 12),
      subchunk1Id: bytes.slice(12, 16),
      subchunk1Size: view.getUint32(16, true),
      audioFormat: view.getUint16(20, true),
      numChannels: view.getUint16(22, true),
      sampleRate: view.getUint32(24, true),
      byteRate: view.getUint32(28, true),
      blockAlign: view.getUint16(32, true),
      bitsPerSample: view.getUint16(34, true),
      subchunk2Id: bytes.slice(36, 40),
      subchunk2Size: view.getUint32(40, true),
    };
  }

  private isValidWavHeader(header: WavHeader): boolean {
    return (
      this.bytesToAscii(header.chunkId) === 'RIFF' &&
      this.bytesToAscii(header.format) === 'WAVE' &&
      header.audioFormat === 1 &&
      header.numChannels > 0 &&
      header.sampleRate > 0 &&
      header.bitsPerSample === 16
    );
  }

  private findDataChunk(bytes: Uint8Array): DataChunk | null {
    const view = new DataView(bytes.buffer);
    let offset = 12;

    while (offset + 8 <= bytes.length) {
      const chunkId = this.bytesToAscii(bytes.slice(offset, offset + 4));
      const chunkSize = view.getUint32(offset + 4, true);
      const dataOffset = offset + 8;

      if (chunkId === 'data') {
        return {
          offset: dataOffset,
          size: Math.min(chunkSize, bytes.length - dataOffset),
        };
      }

      offset = dataOffset + chunkSize + (chunkSize % 2);
    }

    return null;
  }

  private decodePcm16ToMono(audioBytes: Uint8Array, channels: number): Float32Array {
    const bytesPerSample = 2;
    const frameCount = Math.floor(audioBytes.length / (bytesPerSample * channels));
    const audioData = new Float32Array(frameCount);
    const view = new DataView(audioBytes.buffer);

    for (let frame = 0; frame < frameCount; frame++) {
      let mixedSample = 0;

      for (let channel = 0; channel < channels; channel++) {
        const byteOffset = (frame * channels + channel) * bytesPerSample;
        mixedSample += view.getInt16(byteOffset, true) / 32768;
      }

      audioData[frame] = mixedSample / channels;
    }

    return audioData;
  }

  private resampleLinear(
    audioData: Float32Array,
    sourceSampleRate: number,
    targetSampleRate: number
  ): Float32Array {
    if (sourceSampleRate === targetSampleRate) {
      return audioData;
    }

    const targetLength = Math.max(
      1,
      Math.round(audioData.length * (targetSampleRate / sourceSampleRate))
    );
    const resampled = new Float32Array(targetLength);
    const ratio = (audioData.length - 1) / Math.max(targetLength - 1, 1);

    for (let i = 0; i < targetLength; i++) {
      const sourceIndex = i * ratio;
      const leftIndex = Math.floor(sourceIndex);
      const rightIndex = Math.min(leftIndex + 1, audioData.length - 1);
      const weight = sourceIndex - leftIndex;
      resampled[i] = audioData[leftIndex] * (1 - weight) + audioData[rightIndex] * weight;
    }

    return resampled;
  }

  private fitToTargetDuration(audioData: Float32Array): Float32Array {
    const targetLength = this.targetSampleRate * this.targetDurationSeconds;
    const fitted = new Float32Array(targetLength);
    fitted.set(audioData.slice(0, targetLength));
    return fitted;
  }

  private bytesToAscii(bytes: Uint8Array): string {
    return Array.from(bytes)
      .map((byte) => String.fromCharCode(byte))
      .join('');
  }

  private createSilentAudio(): Float32Array {
    return new Float32Array(this.fallbackSampleRate * this.fallbackDurationSeconds);
  }
}

export default new WavConverter();
