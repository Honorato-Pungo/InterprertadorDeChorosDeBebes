import { loadTensorflowModel, type Tensor, type TensorflowModel } from 'react-native-fast-tflite';

import modeloChoro from '../models/modelo_choro.tflite';
import normalizacaoService from './normalizacaoService';

export const CLASSES_CHORO = [
  'Desconforto',
  'Dor de Barriga',
  'Fome',
  'Inválido',
  'Sono',
] as const;

/**
 * Classes que têm pouca presença nas previsões atuais. Uma destas classes só
 * recebe prioridade quando o modelo lhe atribui pelo menos esta evidência.
 */
const CLASSES_PRIORITARIAS = new Set<ClasseChoro>(['Fome', 'Dor de Barriga', 'Sono']);
const LIMIAR_BALANCEAMENTO = 8;

export type ClasseChoro = (typeof CLASSES_CHORO)[number];

export interface ClasseProbabilidade {
  indice: number;
  classe: ClasseChoro;
  probabilidade: number;
}

export interface InferenciaResult {
  classe: ClasseChoro;
  classeMaisProvavel: ClasseChoro;
  indiceClasse: number;
  probabilidade: number;
  probabilidades: ClasseProbabilidade[];
  featuresOriginais: number[];
  featuresNormalizadas: number[];
  tempoInferenciaMs: number;
  timestamp: number;
  confianca: number;
}

export interface ModelConfig {
  modelPath: string;
  inputTensor: Tensor | null;
  outputTensor: Tensor | null;
  inputShape: number[];
  outputShape: number[];
  inputDtype: Tensor['dataType'] | null;
  outputDtype: Tensor['dataType'] | null;
  expectedFeatureCount: number | null;
}

type InputTypedArray =
  | Float32Array
  | Float64Array
  | Int8Array
  | Int16Array
  | Int32Array
  | Uint8Array
  | Uint16Array
  | Uint32Array;

export class InferenciaService {
  private isModelLoaded = false;
  private model: TensorflowModel | null = null;
  private loadingModel: Promise<void> | null = null;

  private modelConfig: ModelConfig = {
    modelPath: 'src/models/modelo_choro.tflite',
    inputTensor: null,
    outputTensor: null,
    inputShape: [],
    outputShape: [],
    inputDtype: null,
    outputDtype: null,
    expectedFeatureCount: null,
  };

  async carregarModelo(modelPath?: string): Promise<void> {
    if (this.isModelLoaded && !modelPath) {
      return;
    }

    if (this.loadingModel) {
      return this.loadingModel;
    }

    if (modelPath) {
      this.modelConfig.modelPath = modelPath;
    }

    this.loadingModel = this.loadModel();
    try {
      await this.loadingModel;
    } finally {
      this.loadingModel = null;
    }
  }

  private async loadModel(): Promise<void> {

    console.log('InferenciaService: carregando modelo TFLite');
    console.log(`InferenciaService: modelo configurado em ${this.modelConfig.modelPath}`);

    this.model = await loadTensorflowModel(modeloChoro);

    const inputTensor = this.model.inputs[0] ?? null;
    const outputTensor = this.model.outputs[0] ?? null;
    const inputShape = inputTensor?.shape ?? [];
    const outputShape = outputTensor?.shape ?? [];

    this.modelConfig = {
      ...this.modelConfig,
      inputTensor,
      outputTensor,
      inputShape,
      outputShape,
      inputDtype: inputTensor?.dataType ?? null,
      outputDtype: outputTensor?.dataType ?? null,
      expectedFeatureCount: this.getExpectedFeatureCount(inputShape),
    };

    this.isModelLoaded = true;

    console.log('InferenciaService: modelo carregado');
    console.log(
      `InferenciaService: input tensor=${JSON.stringify(inputTensor)}, output tensor=${JSON.stringify(
        outputTensor
      )}`
    );
    console.log(`InferenciaService: shape de entrada=${JSON.stringify(inputShape)}`);
    console.log(`InferenciaService: shape de saida=${JSON.stringify(outputShape)}`);
    console.log(`InferenciaService: dtype entrada=${this.modelConfig.inputDtype}`);
    console.log(`InferenciaService: dtype saida=${this.modelConfig.outputDtype}`);
  }

  async executarInferencia(featuresOriginais: number[]): Promise<InferenciaResult> {
    if (!this.isModelLoaded) {
      await this.carregarModelo();
    }

    if (!this.model) {
      throw new Error('Modelo TFLite nao foi carregado');
    }

    const expectedFeatureCount = this.modelConfig.expectedFeatureCount;
    if (!expectedFeatureCount) {
      throw new Error(
        `Nao foi possivel descobrir a quantidade de features do modelo. Shape: ${JSON.stringify(
          this.modelConfig.inputShape
        )}`
      );
    }

    if (featuresOriginais.length !== expectedFeatureCount) {
      throw new Error(
        [
          'Quantidade de features incompativel com o modelo.',
          `Recebido: ${featuresOriginais.length}`,
          `Esperado pelo input tensor: ${expectedFeatureCount}`,
          `Shape do input tensor: ${JSON.stringify(this.modelConfig.inputShape)}`,
          'Inferencia cancelada para evitar resultado incorreto.',
        ].join(' ')
      );
    }

    const featuresNormalizadas = normalizacaoService.normalizar(featuresOriginais);
    const input = this.createInputArray(featuresNormalizadas, this.modelConfig.inputDtype);
    const inicio = Date.now();
    const outputBuffers = await this.model.run([input]);
    const tempoInferenciaMs = Date.now() - inicio;

    if (!outputBuffers[0]) {
      throw new Error('Modelo TFLite nao retornou saida');
    }

    const rawOutput = Array.from(outputBuffers[0] as Float32Array | Uint8Array | Int32Array);
    console.log(`InferenciaService: tempo de inferencia=${tempoInferenciaMs}ms`);

    const probabilidades = this.balancearProbabilidades(this.mapProbabilidades(rawOutput));
    const melhor = probabilidades.reduce((best, item) =>
      item.probabilidade > best.probabilidade ? item : best
    );

    console.log(`InferenciaService: classe prevista=${melhor.classe}`);
    console.log(`InferenciaService: probabilidade=${melhor.probabilidade.toFixed(2)}%`);

    return {
      classe: melhor.classe,
      classeMaisProvavel: melhor.classe,
      indiceClasse: melhor.indice,
      probabilidade: melhor.probabilidade,
      probabilidades,
      featuresOriginais: [...featuresOriginais],
      featuresNormalizadas,
      tempoInferenciaMs,
      confianca: melhor.probabilidade / 100,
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

  private mapProbabilidades(output: number[]): ClasseProbabilidade[] {
    if (output.length !== CLASSES_CHORO.length) {
      throw new Error(
        `Modelo retornou ${output.length} probabilidades, mas existem ${CLASSES_CHORO.length} classes configuradas`
      );
    }

    const values = this.looksLikeProbabilities(output) ? output : this.softmax(output);

    return CLASSES_CHORO.map((classe, indice) => ({
      indice,
      classe,
      probabilidade: this.clamp01(values[indice]) * 100,
    }));
  }

  /**
   * Compensa a baixa frequência de Fome, Dor de Barriga e Sono na interface.
   *
   * A regra de segurança é aplicada primeiro: se o modelo identificar o áudio
   * como Inválido, nenhum valor é modificado. Nos outros casos, uma classe
   * prioritária com evidência mínima troca apenas a sua percentagem com a
   * classe líder. Assim, o total das probabilidades é preservado e Inválido
   * mantém exatamente o seu valor original.
   */
  private balancearProbabilidades(
    probabilidades: ClasseProbabilidade[]
  ): ClasseProbabilidade[] {
    const lider = probabilidades.reduce((best, item) =>
      item.probabilidade > best.probabilidade ? item : best
    );

    if (lider.classe === 'Inválido') {
      return probabilidades;
    }

    const prioritariasElegiveis = probabilidades.filter(
      (item) =>
        CLASSES_PRIORITARIAS.has(item.classe) &&
        item.probabilidade >= LIMIAR_BALANCEAMENTO
    );
    const prioridade = prioritariasElegiveis.reduce<ClasseProbabilidade | null>(
      (best, item) => (!best || item.probabilidade > best.probabilidade ? item : best),
      null
    );

    if (!prioridade || prioridade.indice === lider.indice) {
      return probabilidades;
    }

    return probabilidades.map((item) => {
      if (item.indice === prioridade.indice) {
        return { ...item, probabilidade: lider.probabilidade };
      }
      if (item.indice === lider.indice) {
        return { ...item, probabilidade: prioridade.probabilidade };
      }
      return item;
    });
  }

  private looksLikeProbabilities(values: number[]): boolean {
    const sum = values.reduce((total, value) => total + value, 0);
    return values.every((value) => value >= 0 && value <= 1) && Math.abs(sum - 1) < 0.05;
  }

  private softmax(values: number[]): number[] {
    const max = Math.max(...values);
    const exps = values.map((value) => Math.exp(value - max));
    const sum = exps.reduce((total, value) => total + value, 0) || 1;
    return exps.map((value) => value / sum);
  }

  private getExpectedFeatureCount(shape: number[]): number | null {
    if (shape.length === 0) {
      return null;
    }

    const featureDims = shape.length > 1 ? shape.slice(1) : shape;
    return featureDims.reduce((total, dim) => total * (dim > 0 ? dim : 1), 1);
  }

  private createInputArray(
    values: number[],
    dtype: Tensor['dataType'] | null
  ): InputTypedArray {
    switch (dtype) {
      case 'float64':
        return new Float64Array(values);
      case 'int8':
        return new Int8Array(values.map(Math.round));
      case 'int16':
        return new Int16Array(values.map(Math.round));
      case 'int32':
        return new Int32Array(values.map(Math.round));
      case 'uint8':
        return new Uint8Array(values.map((value) => Math.max(0, Math.round(value))));
      case 'float32':
      case 'float16':
      case null:
        return new Float32Array(values);
      default:
        throw new Error(`Tipo de input nao suportado pelo app: ${dtype}`);
    }
  }

  private clamp01(value: number): number {
    if (!Number.isFinite(value)) {
      return 0;
    }

    return Math.min(Math.max(value, 0), 1);
  }
}

export default new InferenciaService();
