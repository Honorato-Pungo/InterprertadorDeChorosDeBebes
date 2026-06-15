/**
 * Servico de inferencia.
 */

import { loadTensorflowModel, type TensorflowModel } from 'react-native-fast-tflite';

import modeloChoro from '../models/modelo_choro.tflite';

export interface InferenciaResult {
  classe: 'Choro' | 'Nao_Choro';
  probabilidadeChoro: number;
  timestamp: number;
  confianca: number;
}

export interface ModelConfig {
  modelPath: string;
  inputShape: number[];
  outputShape: number[];
}

export class InferenciaService {
  private isModelLoaded = false;
  private model: TensorflowModel | null = null;

  private modelConfig: ModelConfig = {
    modelPath: 'src/models/modelo_choro.tflite',
    inputShape: [1, 26],
    outputShape: [1, 1],
  };

  async carregarModelo(modelPath?: string): Promise<void> {
    if (modelPath) {
      this.modelConfig.modelPath = modelPath;
    }

    console.log('InferenciaService: carregando modelo TFLite');
    console.log(`InferenciaService: modelo configurado em ${this.modelConfig.modelPath}`);

    this.model = await loadTensorflowModel(modeloChoro);
    this.modelConfig = {
      ...this.modelConfig,
      inputShape: this.model.inputs[0]?.shape ?? this.modelConfig.inputShape,
      outputShape: this.model.outputs[0]?.shape ?? this.modelConfig.outputShape,
    };
    this.isModelLoaded = true;

    console.log('InferenciaService: modelo TFLite carregado com sucesso');
    console.log(
      `InferenciaService: input=${JSON.stringify(this.modelConfig.inputShape)}, output=${JSON.stringify(
        this.modelConfig.outputShape
      )}`
    );
  }

  async executarInferencia(features: number[]): Promise<InferenciaResult> {
    if (features.length !== 26) {
      throw new Error(`Esperado 26 caracteristicas, recebido ${features.length}`);
    }

    if (!this.isModelLoaded) {
      await this.carregarModelo();
    }

    if (!this.model) {
      throw new Error('Modelo TFLite nao foi carregado');
    }

    const inputTensor = this.model.inputs[0];
    if (inputTensor?.dataType && inputTensor.dataType !== 'float32') {
      throw new Error(`Modelo espera input ${inputTensor.dataType}; o app envia float32`);
    }

    console.log('InferenciaService: executando inferencia TFLite');

    const input = new Float32Array(features);
    const outputBuffers = await this.model.run([input]);

    if (!outputBuffers[0]) {
      throw new Error('Modelo TFLite nao retornou saida');
    }

    const output = new Float32Array(outputBuffers[0]);
    const probabilidadeChoro = this.extrairProbabilidadeChoro(output);

    return {
      classe: probabilidadeChoro >= 0.5 ? 'Choro' : 'Nao_Choro',
      probabilidadeChoro: probabilidadeChoro * 100,
      confianca: Math.abs(probabilidadeChoro - 0.5) * 2,
      timestamp: Date.now(),
    };
  }

  async limpar(): Promise<void> {
    this.model = null;
    this.isModelLoaded = false;
    console.log('InferenciaService: recursos liberados');
  }

  getModelConfig(): ModelConfig {
    return this.modelConfig;
  }

  private extrairProbabilidadeChoro(output: Float32Array): number {
    if (output.length === 0) {
      throw new Error('Saida vazia do modelo TFLite');
    }

    if (output.length === 1) {
      return this.clamp01(output[0]);
    }

    if (output.length === 2) {
      const [naoChoro, choro] = output;
      const soma = naoChoro + choro;

      if (soma > 0 && naoChoro >= 0 && choro >= 0) {
        return this.clamp01(choro / soma);
      }

      const expNaoChoro = Math.exp(naoChoro);
      const expChoro = Math.exp(choro);
      return expChoro / (expNaoChoro + expChoro);
    }

    return this.clamp01(output[output.length - 1]);
  }

  private clamp01(value: number): number {
    if (Number.isNaN(value)) {
      return 0;
    }

    return Math.min(Math.max(value, 0), 1);
  }
}

export default new InferenciaService();
