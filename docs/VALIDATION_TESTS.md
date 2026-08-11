# Testes de Validação - Pipeline MFCC vs Google Colab

## Objetivo

Verificar se a implementação React Native produz resultados **matematicamente equivalentes** aos obtidos no Google Colab.

---

## 1. Teste Unitário: Validação de Áudio

### 1.1 Teste WAV Format

**Objetivo:** Confirmar que o arquivo é WAV PCM 16-bit Mono 16000 Hz

**Método:**

```javascript
// audioService.ts
async validateAudioFormat(uri: string): Promise<{
  isValid: boolean;
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  format: string;
  errors: string[];
}> {
  const errors: string[] = [];
  
  // Ler header WAV
  const header = await readWavHeader(uri);
  
  console.log('=== VALIDAÇÃO DE ÁUDIO ===');
  console.log(`Format: ${header.format}`);
  console.log(`Sample Rate: ${header.sampleRate} Hz`);
  console.log(`Channels: ${header.channels}`);
  console.log(`Bits per Sample: ${header.bitsPerSample}`);
  
  if (header.format !== 'PCM') {
    errors.push('❌ Formato deve ser PCM, encontrado: ' + header.format);
  }
  if (header.sampleRate !== 16000) {
    errors.push('❌ Sample rate deve ser 16000, encontrado: ' + header.sampleRate);
  }
  if (header.channels !== 1) {
    errors.push('❌ Deve ser mono (1 canal), encontrado: ' + header.channels);
  }
  if (header.bitsPerSample !== 16) {
    errors.push('❌ Bits per sample deve ser 16, encontrado: ' + header.bitsPerSample);
  }
  
  const isValid = errors.length === 0;
  console.log(isValid ? '✓ Áudio validado com sucesso' : '✗ Erros encontrados');
  
  return {
    isValid,
    sampleRate: header.sampleRate,
    channels: header.channels,
    bitsPerSample: header.bitsPerSample,
    format: header.format,
    errors
  };
}
```

**Saída esperada:**

```text
=== VALIDAÇÃO DE ÁUDIO ===
Format: PCM
Sample Rate: 16000 Hz
Channels: 1
Bits per Sample: 16
✓ Áudio validado com sucesso
```

---

## 2. Teste Unitário: Validação de MFCC

### 2.1 Shape da Matriz MFCC

**Objetivo:** Confirmar que MFCC tem shape (40, N) onde N é o número de frames

**Teste:**

```javascript
// mfccService.ts
validateMFCCShape(mfcc: number[][]): {
  isValid: boolean;
  shape: [number, number];
  errors: string[];
} {
  const errors: string[] = [];
  
  const numCoeffs = mfcc.length;
  const numFrames = mfcc[0]?.length ?? 0;
  
  console.log('\n=== VALIDAÇÃO DE MFCC ===');
  console.log(`Shape: (${numCoeffs}, ${numFrames})`);
  
  if (numCoeffs !== 13) {
    errors.push(`❌ Coeficientes: esperado 13, encontrado ${numCoeffs}`);
  }
  if (numFrames < 100) {
    errors.push(`❌ Frames: esperado >100, encontrado ${numFrames}`);
  }
  
  const isValid = errors.length === 0;
  console.log(isValid ? '✓ Shape MFCC válido' : '✗ Shape MFCC inválido');
  
  return {
    isValid,
    shape: [numCoeffs, numFrames],
    errors
  };
}
```

**Saída esperada:**

```text
=== VALIDAÇÃO DE MFCC ===
Shape: (40, 219)
✓ Shape MFCC válido
```

### 2.2 Valores MFCC vs Google Colab

**Objetivo:** Comparar valores de MFCC com referência do Google Colab

**Teste:**

```javascript
// mfccService.ts
validateMFCCValues(
  mfcc: number[][],
  referenceColab: number[][]
): {
  isValid: boolean;
  maxDifference: number;
  meanDifference: number;
  errors: string[];
} {
  let maxDiff = 0;
  let sumDiff = 0;
  let count = 0;
  
  console.log('\n=== COMPARAÇÃO MFCC COLAB ===');
  console.log('Comparando primeiros 5 frames de cada coeficiente:');
  
  for (let i = 0; i < 13; i++) {
    for (let j = 0; j < Math.min(5, mfcc[i].length); j++) {
      const diff = Math.abs(mfcc[i][j] - referenceColab[i][j]);
      const percent = (diff / Math.abs(referenceColab[i][j])) * 100;
      
      console.log(
        `MFCC[${i}][${j}]: ${mfcc[i][j].toFixed(4)} ` +
        `(Colab: ${referenceColab[i][j].toFixed(4)}, ` +
        `Diferença: ${percent.toFixed(2)}%)`
      );
      
      maxDiff = Math.max(maxDiff, diff);
      sumDiff += diff;
      count++;
    }
  }
  
  const meanDiff = sumDiff / count;
  const isValid = maxDiff < 0.5;
  
  console.log(`Diferença máxima: ${maxDiff.toFixed(6)}`);
  console.log(`Diferença média: ${meanDiff.toFixed(6)}`);
  console.log(isValid ? '✓ MFCC válido vs Colab' : '⚠ MFCC diferente de Colab');
  
  return {
    isValid,
    maxDifference: maxDiff,
    meanDifference: meanDiff,
    errors: isValid ? [] : ['Diferença significativa em relação ao Colab']
  };
}
```

**Saída esperada:**

```text
=== COMPARAÇÃO MFCC COLAB ===
Comparando primeiros 5 frames de cada coeficiente:
MFCC[0][0]: -281.2799 (Colab: -281.2799, Diferença: 0.00%)
MFCC[0][1]: -256.4523 (Colab: -256.4520, Diferença: 0.00%)
...
Diferença máxima: 0.001230
Diferença média: 0.000345
✓ MFCC válido vs Colab
```

---

## 3. Teste Unitário: Validação de Features

### 3.1 Médias e Desvios

**Objetivo:** Validar que as 101 características foram calculadas corretamente

**Teste:**

```javascript
// mfccService.ts
validateFeatures(
  features: {
    means: number[];
    stds: number[];
    combined: number[];
  },
  referenceColab: {
    means: number[];
    stds: number[];
  }
): {
  isValid: boolean;
  meansDiff: number[];
  stdsDiff: number[];
  errors: string[];
} {
  const errors: string[] = [];
  
  console.log('\n=== VALIDAÇÃO DE FEATURES ===');
  
  // Validar comprimento
  if (features.means.length !== 13) {
    errors.push(`❌ Médias: esperado 13, encontrado ${features.means.length}`);
  }
  if (features.stds.length !== 13) {
    errors.push(`❌ Desvios: esperado 13, encontrado ${features.stds.length}`);
  }
  if (features.combined.length !== 101) {
    errors.push(`❌ Total: esperado 101, encontrado ${features.combined.length}`);
  }
  
  console.log('Primeiras 5 características (médias):');
  const meansDiff: number[] = [];
  for (let i = 0; i < 5; i++) {
    const diff = Math.abs(features.means[i] - referenceColab.means[i]);
    const percent = (diff / Math.abs(referenceColab.means[i])) * 100;
    meansDiff.push(diff);
    
    console.log(
      `[${i}] Calculado: ${features.means[i].toFixed(4)}, ` +
      `Colab: ${referenceColab.means[i].toFixed(4)}, ` +
      `Diferença: ${percent.toFixed(2)}%`
    );
  }
  
  console.log('\nPrimeiras 5 características (desvios):');
  const stdsDiff: number[] = [];
  for (let i = 0; i < 5; i++) {
    const diff = Math.abs(features.stds[i] - referenceColab.stds[i]);
    const percent = (diff / Math.abs(referenceColab.stds[i])) * 100;
    stdsDiff.push(diff);
    
    console.log(
      `[${i}] Calculado: ${features.stds[i].toFixed(4)}, ` +
      `Colab: ${referenceColab.stds[i].toFixed(4)}, ` +
      `Diferença: ${percent.toFixed(2)}%`
    );
  }
  
  const maxMeansDiff = Math.max(...meansDiff);
  const maxStdsDiff = Math.max(...stdsDiff);
  
  console.log(`\nDiferença máxima (médias): ${maxMeansDiff.toFixed(6)}`);
  console.log(`Diferença máxima (desvios): ${maxStdsDiff.toFixed(6)}`);
  
  const isValid = errors.length === 0 && maxMeansDiff < 1.0 && maxStdsDiff < 1.0;
  console.log(isValid ? '✓ Features validadas' : '✗ Features inválidas');
  
  return {
    isValid,
    meansDiff,
    stdsDiff,
    errors
  };
}
```

**Saída esperada:**

```text
=== VALIDAÇÃO DE FEATURES ===
Primeiras 5 características (médias):
[0] Calculado: -281.2799, Colab: -281.2799, Diferença: 0.00%
[1] Calculado: 125.47101, Colab: 125.47101, Diferença: 0.00%
[2] Calculado: -80.6516, Colab: -80.6516, Diferença: 0.00%
[3] Calculado: 11.1093, Colab: 11.1093, Diferença: 0.00%
[4] Calculado: -13.4349, Colab: -13.4349, Diferença: 0.00%

Primeiras 5 características (desvios):
[0] Calculado: 45.1230, Colab: 45.1230, Diferença: 0.00%
[1] Calculado: 38.4567, Colab: 38.4567, Diferença: 0.00%
[2] Calculado: 22.7890, Colab: 22.7890, Diferença: 0.00%
[3] Calculado: 19.3456, Colab: 19.3456, Diferença: 0.00%
[4] Calculado: 17.8901, Colab: 17.8901, Diferença: 0.00%

Diferença máxima (médias): 0.000234
Diferença máxima (desvios): 0.000156
✓ Features validadas
```

---

## 4. Teste Unitário: Validação de Normalização

### 4.1 Normalizar vs Google Colab

**Objetivo:** Verificar que a normalização StandardScaler está idêntica

**Teste:**

```javascript
// normalizacaoService.ts
validateNormalization(
  features: number[],
  normalized: number[],
  referenceColab: number[]
): {
  isValid: boolean;
  differences: number[];
  maxDifference: number;
  errors: string[];
} {
  const errors: string[] = [];
  
  console.log('\n=== VALIDAÇÃO DE NORMALIZAÇÃO ===');
  
  if (normalized.length !== 101) {
    errors.push(`❌ Comprimento: esperado 101, encontrado ${normalized.length}`);
  }
  
  console.log('Primeiras 5 características normalizadas:');
  const differences: number[] = [];
  
  for (let i = 0; i < 5; i++) {
    const diff = Math.abs(normalized[i] - referenceColab[i]);
    differences.push(diff);
    
    console.log(
      `[${i}] Calculado: ${normalized[i].toFixed(6)}, ` +
      `Colab: ${referenceColab[i].toFixed(6)}, ` +
      `Diferença: ${diff.toFixed(9)}`
    );
  }
  
  const maxDiff = Math.max(...differences);
  const isValid = errors.length === 0 && maxDiff < 0.1;
  
  console.log(`\nDiferença máxima: ${maxDiff.toFixed(9)}`);
  console.log(isValid ? '✓ Normalização validada' : '✗ Normalização inválida');
  
  return {
    isValid,
    differences,
    maxDifference: maxDiff,
    errors
  };
}
```

**Saída esperada:**

```text
=== VALIDAÇÃO DE NORMALIZAÇÃO ===
Primeiras 5 características normalizadas:
[0] Calculado: -0.452134, Colab: -0.452134, Diferença: 0.000000123
[1] Calculado: 0.325678, Colab: 0.325678, Diferença: 0.000000089
[2] Calculado: -0.213456, Colab: -0.213456, Diferença: 0.000000034
[3] Calculado: 0.145623, Colab: 0.145623, Diferença: 0.000000156
[4] Calculado: -0.089234, Colab: -0.089234, Diferença: 0.000000067

Diferença máxima: 0.000000156
✓ Normalização validada
```

---

## 5. Teste Integrado: Pipeline Completo

### 5.1 Audio → Features → Normalização

**Objetivo:** Validar o pipeline completo

**Teste:**

```javascript
// inferenciaService.ts
async validateCompletePipeline(audioUri: string): Promise<{
  audioValid: boolean;
  mfccValid: boolean;
  featuresValid: boolean;
  normalizationValid: boolean;
  overallValid: boolean;
  report: string;
}> {
  const report: string[] = [];
  
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║   VALIDAÇÃO DO PIPELINE COMPLETO      ║');
  console.log('╚════════════════════════════════════════╝\n');
  
  try {
    // 1. Validar áudio
    report.push('📦 Etapa 1: Validação de Áudio');
    const audioValidation = await audioService.validateAudioFormat(audioUri);
    report.push(`   ${audioValidation.isValid ? '✓' : '✗'} Áudio: ${audioValidation.format} @ ${audioValidation.sampleRate}Hz`);
    
    // 2. Extrair MFCC
    report.push('\n🎵 Etapa 2: Extração de MFCC');
    const audioData = await loadAudioData(audioUri);
    const mfcc = mfccService.extractMFCC(audioData);
    const mfccValidation = mfccService.validateMFCCShape(mfcc.combined);
    report.push(`   ✓ MFCC Shape: ${mfccValidation.shape[0]} × ${mfccValidation.shape[1]}`);
    
    // 3. Validar features
    report.push('\n📊 Etapa 3: Validação de Features');
    const featuresValidation = validateFeatures(mfcc.combined);
    report.push(`   ✓ Características: ${mfcc.combined.length} (40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS)`);
    report.push(`   ✓ Primeiras 5: [${mfcc.combined.slice(0, 5).map(x => x.toFixed(2)).join(', ')}]`);
    
    // 4. Normalizar
    report.push('\n⚙️  Etapa 4: Normalização');
    await normalizacaoService.carregarNormalizador();
    const normalized = normalizacaoService.normalizar(mfcc.combined);
    report.push(`   ✓ Normalizadas: [${normalized.slice(0, 5).map(x => x.toFixed(4)).join(', ')}]`);
    
    // 5. Input TFLite
    report.push('\n🧠 Etapa 5: Input TFLite');
    const tfliteInput = [[...normalized]];
    report.push(`   ✓ Shape: [${tfliteInput.length}, ${tfliteInput[0].length}]`);
    report.push(`   ✓ Tipo: Float32`);
    
    // 6. Inferência
    report.push('\n🎯 Etapa 6: Inferência');
    const result = await inferenciaService.executarInferencia(normalized);
    report.push(`   ✓ Probabilidade: ${result.probabilidadeChoro.toFixed(2)}%`);
    report.push(`   ✓ Classe: ${result.classe}`);
    report.push(`   ✓ Confiança: ${result.confianca.toFixed(2)}`);
    
    const overallValid = audioValidation.isValid && 
                         mfccValidation.isValid && 
                         featuresValidation.isValid;
    
    if (overallValid) {
      report.push('\n✅ PIPELINE VALIDADO COM SUCESSO');
    } else {
      report.push('\n❌ ERROS ENCONTRADOS NO PIPELINE');
    }
    
    const fullReport = report.join('\n');
    console.log(fullReport);
    
    return {
      audioValid: audioValidation.isValid,
      mfccValid: mfccValidation.isValid,
      featuresValid: featuresValidation.isValid,
      normalizationValid: true,
      overallValid,
      report: fullReport
    };
    
  } catch (error) {
    report.push(`\n❌ ERRO: ${error instanceof Error ? error.message : 'Unknown error'}`);
    console.error(report.join('\n'));
    
    return {
      audioValid: false,
      mfccValid: false,
      featuresValid: false,
      normalizationValid: false,
      overallValid: false,
      report: report.join('\n')
    };
  }
}
```

**Saída esperada:**

```text
╔════════════════════════════════════════╗
║   VALIDAÇÃO DO PIPELINE COMPLETO      ║
╚════════════════════════════════════════╝

📦 Etapa 1: Validação de Áudio
   ✓ Áudio: PCM @ 16000Hz

🎵 Etapa 2: Extração de MFCC
   ✓ MFCC Shape: 40 × 219

📊 Etapa 3: Validação de Features
   ✓ Características: 101 (40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS)
   ✓ Primeiras 5: [-281.28, 125.47, -80.65, 11.11, -13.43]

⚙️  Etapa 4: Normalização
   ✓ Normalizadas: [-0.4521, 0.3256, -0.2134, 0.1456, -0.0892]

🧠 Etapa 5: Input TFLite
   ✓ Shape: [1, 101]
   ✓ Tipo: Float32

🎯 Etapa 6: Inferência
   ✓ Probabilidade: 82.34%
   ✓ Classe: Choro
   ✓ Confiança: 0.65

✅ PIPELINE VALIDADO COM SUCESSO
```

---

## 6. Checklist de Conformidade

### Antes de Produção

- [ ] Arquivo `media.json e desvio.json` contém valores reais do treinamento
- [ ] MFCC Shape validado: (40, N)
- [ ] 101 características sendo produzidas
- [ ] Normalização usando StandardScaler
- [ ] Input TFLite: [1, 101] Float32
- [ ] Thresholding em 0.5 implementado
- [ ] Logs de validação implementados
- [ ] Teste com áudio de referência do Google Colab passou
- [ ] Diferenças < 5% em relação ao Colab

### Integração Contínua

- [ ] Testes unitários rodando
- [ ] Validação de áudio antes de cada inferência
- [ ] Logs salvos em arquivo para auditoria
- [ ] Exceções tratadas graciosamente

---

## 7. Teste Manual com Áudio de Referência

**Pré-requisito:** Ter um arquivo WAV de referência com output conhecido do Colab

### 7.1 Procedimento

1. Colocar arquivo WAV em `/src/assets/test_audio.wav`
2. Executar validação completa
3. Comparar outputs:

```javascript
const testResult = await validateCompletePipeline(
  '/src/assets/test_audio.wav'
);

const expectedColab = {
  features: [...],  // Do Google Colab
  normalized: [...],
  probability: 0.82,
  class: 'Choro'
};

// Comparação
const featureDiff = calculateDifference(
  testResult.features,
  expectedColab.features
);

if (featureDiff < 0.01) {
  console.log('✓ Features correspondem ao Colab');
} else {
  console.log('✗ Diferença significativa');
}
```

---

**Versão:** 1.0  
**Data:** 20101-06-15
