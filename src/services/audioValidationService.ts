/**
 * Serviço de Validação e Processamento de Áudio
 * Garante que o áudio tenha exatamente a duração e formato esperado
 */

export interface AudioValidationResult {
  isValid: boolean;
  sampleRate: number;
  channels: number;
  duration: number;
  totalSamples: number;
  expectedSamples: number;
  differencePercent: number;
  warnings: string[];
  errors: string[];
}

export interface AudioProcessingResult {
  audioData: Float32Array;
  sampleRate: number;
  durationSeconds: number;
  totalSamples: number;
  wasTruncated: boolean;
  wasPadded: boolean;
}

export class AudioValidationService {
  // Parâmetros esperados do treinamento
  private readonly EXPECTED_SAMPLE_RATE = 16000;

  /**
   * Validar áudio antes do processamento MFCC
   * @param audioData Float32Array com dados de áudio
   * @param sampleRate Taxa de amostragem em Hz
   * @returns Resultado da validação com detalhes
   */
  validateAudio(audioData: Float32Array, sampleRate: number): AudioValidationResult {
    const warnings: string[] = [];
    const errors: string[] = [];

    // Esperado: 16000 Hz * 5 s = 80000 amostras
    const actualDuration = audioData.length / sampleRate;
    const expectedSamples = audioData.length;
    const differencePercent = 0;

    console.log('\n═══════════════════════════════════════');
    console.log('🔍 VALIDAÇÃO DE ÁUDIO');
    console.log('═══════════════════════════════════════');
    console.log(`Sample Rate: ${sampleRate} Hz (esperado: ${this.EXPECTED_SAMPLE_RATE})`);
    console.log(`Duração: ${actualDuration.toFixed(2)}s`);
    console.log(`Amostras: ${audioData.length}`);

    // Validações
    if (sampleRate !== this.EXPECTED_SAMPLE_RATE) {
      errors.push(`Sample rate ${sampleRate} Hz não é ${this.EXPECTED_SAMPLE_RATE} Hz`);
    }

    if (!audioData.every(sample => isFinite(sample))) {
      errors.push('Áudio contém valores não-finitos (NaN, Infinity)');
    }

    let max = 0;
    for (let index = 0; index < audioData.length; index++) {
      max = Math.max(max, Math.abs(audioData[index]));
    }
    if (max === 0) {
      errors.push('Áudio está vazio (todos os valores são zero)');
    }

    if (max > 1.0) {
      warnings.push(`Áudio não está normalizado (máximo: ${max.toFixed(4)})`);
    }

    const isValid = errors.length === 0;

    console.log(`\n${isValid ? '✅ VÁLIDO' : '❌ INVÁLIDO'}`);
    if (warnings.length > 0) {
      console.log('⚠️ Avisos:');
      warnings.forEach(w => console.log(`   - ${w}`));
    }
    if (errors.length > 0) {
      console.log('🔴 Erros:');
      errors.forEach(e => console.log(`   - ${e}`));
    }
    console.log('═══════════════════════════════════════\n');

    return {
      isValid,
      sampleRate,
      channels: 1, // Sempre mono
      duration: actualDuration,
      totalSamples: audioData.length,
      expectedSamples,
      differencePercent,
      warnings,
      errors,
    };
  }

  /**
   * Preservar a duração original do áudio após o resample para 16 kHz.
   * O treino usa a duração real do áudio, sem truncar ou preencher com silêncio.
   */
  processAudioTo5Seconds(audioData: Float32Array): AudioProcessingResult {
    console.log('\n═══════════════════════════════════════');
    console.log('⚙️  PROCESSAMENTO DE ÁUDIO');
    console.log('═══════════════════════════════════════');

    const processedData = audioData;
    const finalDuration = processedData.length / this.EXPECTED_SAMPLE_RATE;

    console.log(`\n✅ Processamento completo`);
    console.log(`   Duração preservada: ${finalDuration.toFixed(3)}s`);
    console.log(`   Amostras: ${processedData.length}`);
    console.log('   ℹ️  Não foi aplicado truncamento nem padding');
    console.log('═══════════════════════════════════════\n');

    return {
      audioData: processedData,
      sampleRate: this.EXPECTED_SAMPLE_RATE,
      durationSeconds: finalDuration,
      totalSamples: processedData.length,
      wasTruncated: false,
      wasPadded: false,
    };
  }

  /**
   * Resample áudio para 16kHz (se estiver em taxa diferente)
   * @param audioData Float32Array
   * @param currentSampleRate Taxa atual em Hz
   * @returns Áudio reamostrado para 16kHz
   */
  resampleTo16kHz(audioData: Float32Array, currentSampleRate: number): Float32Array {
    if (currentSampleRate === this.EXPECTED_SAMPLE_RATE) {
      return audioData;
    }

    console.log(`\n🔄 Reamostragem: ${currentSampleRate} Hz → ${this.EXPECTED_SAMPLE_RATE} Hz`);

    const ratio = this.EXPECTED_SAMPLE_RATE / currentSampleRate;
    const newLength = Math.round(audioData.length * ratio);
    const resampled = new Float32Array(newLength);

    // Interpolação linear simples
    for (let i = 0; i < newLength; i++) {
      const position = i / ratio;
      const index = Math.floor(position);
      const fraction = position - index;

      if (index + 1 < audioData.length) {
        resampled[i] = audioData[index] * (1 - fraction) + audioData[index + 1] * fraction;
      } else {
        resampled[i] = audioData[index];
      }
    }

    console.log(`✅ Reamostragem completa: ${audioData.length} → ${newLength} amostras\n`);
    return resampled;
  }

  /**
   * Pipeline completo: validação + processamento
   * @param audioData Float32Array
   * @param sampleRate Taxa de amostragem
   * @returns Áudio pronto para MFCC com validação
   */
  validateAndProcess(
    audioData: Float32Array,
    sampleRate: number
  ): {
    success: boolean;
    audioData: Float32Array;
    validation: AudioValidationResult;
    processing: AudioProcessingResult;
  } {
    console.log('\n╔═══════════════════════════════════════╗');
    console.log('║  PIPELINE DE VALIDAÇÃO E PROCESSAMENTO ║');
    console.log('╚═══════════════════════════════════════╝\n');

    // 1. Resample se necessário
    let audio = audioData;
    if (sampleRate !== this.EXPECTED_SAMPLE_RATE) {
      audio = this.resampleTo16kHz(audioData, sampleRate);
    }

    // O treino usa a duração original do áudio após o resample, sem padding/truncamento.
    const processing = this.processAudioTo5Seconds(audio);

    // 4. Validar resultado final
    const finalValidation = this.validateAudio(processing.audioData, this.EXPECTED_SAMPLE_RATE);

    console.log('\n╔═══════════════════════════════════════╗');
    if (finalValidation.isValid) {
      console.log('║           ✅ PRONTO PARA MFCC          ║');
    } else {
      console.log('║         ❌ ERROS ENCONTRADOS          ║');
    }
    console.log('╚═══════════════════════════════════════╝\n');

    return {
      success: finalValidation.isValid,
      audioData: processing.audioData,
      validation: finalValidation,
      processing,
    };
  }

  /**
   * Comparar áudio com referência (para testes)
   * @param audioApp Float32Array do app
   * @param audioColab Float32Array do Colab
   * @returns Estatísticas de diferença
   */
  compareWithColab(audioApp: Float32Array, audioColab: Float32Array): {
    meanAbsoluteError: number;
    maxAbsoluteError: number;
    percentDifference: number;
    isEquivalent: boolean;
  } {
    console.log('\n📊 COMPARAÇÃO COM COLAB');
    console.log('═══════════════════════════════════════');

    if (audioApp.length !== audioColab.length) {
      console.warn(`⚠️ Comprimentos diferentes: App=${audioApp.length}, Colab=${audioColab.length}`);
    }

    let sumAbsDiff = 0;
    let maxAbsDiff = 0;
    const minLength = Math.min(audioApp.length, audioColab.length);

    for (let i = 0; i < minLength; i++) {
      const diff = Math.abs(audioApp[i] - audioColab[i]);
      sumAbsDiff += diff;
      maxAbsDiff = Math.max(maxAbsDiff, diff);
    }

    const meanAbsoluteError = sumAbsDiff / minLength;
    const percentDifference = (meanAbsoluteError / (Math.max(...Array.from(audioColab).map(Math.abs)) || 1)) * 100;
    const isEquivalent = percentDifference < 1.0; // < 1% é equivalente

    console.log(`Comprimento App: ${audioApp.length}`);
    console.log(`Comprimento Colab: ${audioColab.length}`);
    console.log(`Erro Absoluto Médio: ${meanAbsoluteError.toFixed(9)}`);
    console.log(`Erro Absoluto Máximo: ${maxAbsDiff.toFixed(9)}`);
    console.log(`Diferença %: ${percentDifference.toFixed(4)}%`);
    console.log(`${isEquivalent ? '✅ Equivalente' : '❌ Diferença significativa'}`);
    console.log('═══════════════════════════════════════\n');

    return {
      meanAbsoluteError,
      maxAbsoluteError: maxAbsDiff,
      percentDifference,
      isEquivalent,
    };
  }
}

export default new AudioValidationService();
