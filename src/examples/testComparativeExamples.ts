import InferenciaService from '@/services/inferenciaService';
import MFCCService from '@/services/mfccService';
import NormalizacaoService from '@/services/normalizacaoService';
import TestComparativeService from '@/services/testComparativeService';

export function exemploExtrairFeatures(audioData: Float32Array, sampleRate: number) {
  const features = MFCCService.extractFeatures(audioData, undefined, sampleRate);

  console.log(`Features extraidas: ${features.combined.length}`);
  console.log(`Primeiras features: ${features.combined.slice(0, 5).join(', ')}`);

  return features;
}

export async function exemploInferencia(audioData: Float32Array, sampleRate: number) {
  await NormalizacaoService.carregarNormalizador();
  await InferenciaService.carregarModelo();

  const features = MFCCService.extractFeatures(audioData, undefined, sampleRate);
  const resultado = await InferenciaService.executarInferencia(features.combined);

  console.log(`Classe prevista: ${resultado.classe}`);
  console.log(`Probabilidade: ${resultado.probabilidade.toFixed(2)}%`);
  console.log(`Probabilidades: ${JSON.stringify(resultado.probabilidades)}`);

  return resultado;
}

export function exemploComparacaoMulticlasse(
  appFeatures: number[],
  referenceFeatures: number[],
  appProbabilities: number[],
  referenceProbabilities: number[]
) {
  return TestComparativeService.runFullComparison(
    'Teste_Multiclasse',
    'audio_teste.wav',
    appFeatures,
    referenceFeatures,
    appProbabilities,
    referenceProbabilities
  );
}
