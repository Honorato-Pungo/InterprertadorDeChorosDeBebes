# Checklist de Equivalência Matemática - Google Colab vs React Native

## 📋 Comparação Técnica Ponto-a-Ponto

Este documento verifica se cada etapa do pipeline React Native é **matematicamente equivalente** ao Google Colab.

---

## 1. CAMADA DE ÁUDIO

### 1.1 Formato do Arquivo

| Aspecto | Google Colab | React Native | Status | Notas |
|---------|--------------|--------------|--------|-------|
| Extensão | `.wav` | `.wav` | ✓ | Deve ser WAV |
| Compressão | Nenhuma (PCM) | Nenhuma (PCM) | ✓ | Não usar MP3/OGG |
| Encoding | PCM 16-bit | PCM 16-bit | ✓ | Assinado, little-endian |
| Amostragem | 16000 Hz | 16000 Hz | ✓ | **Critical** |
| Canais | 1 (Mono) | 1 (Mono) | ✓ | Converter se estéreo |

**Validação React Native:**

```typescript
const audioValidation = {
  format: 'PCM',
  sampleRate: 16000,
  channels: 1,
  bitsPerSample: 16,
  check: () => {
    console.assert(this.sampleRate === 16000, 'Sample rate deve ser 16000');
    console.assert(this.channels === 1, 'Deve ser mono');
    console.assert(this.bitsPerSample === 16, 'Deve ser 16-bit');
  }
};
```

---

## 2. CAMADA MFCC

### 2.1 Parâmetros do Librosa

| Parâmetro | Google Colab | React Native | Equivalência | Verificação |
|-----------|--------------|--------------|--------------|-------------|
| `sr` | 16000 | 16000 | ✓ Idêntico | N/A (áudio) |
| `n_mfcc` | 13 | 13 | ✓ Idêntico | Shape[0] = 13 |
| `n_fft` | 2048 | 2048 | ✓ Idêntico | FFT size |
| `hop_length` | 512 | 512 | ✓ Idêntico | Frame advance |
| `n_mels` | 128 | 128 | ✓ Idêntico | Mel bins |
| `fmin` | 0 | 0 | ✓ Idêntico | Min frequency |
| `fmax` | 8000 | 8000 | ✓ Idêntico | Max frequency |
| `window` | Hann | Hann | ✓ Idêntico | Windowing |
| `center` | True | True | ✓ Idêntico | Padding |
| `pad_mode` | reflect | reflect | ✓ Idêntico | Edge handling |

**Fórmula Librosa:**

```python
# Step 1: Short-Time Fourier Transform (STFT)
stft = librosa.stft(
    audio,
    n_fft=2048,
    hop_length=512,
    window='hann',
    center=True,
    pad_mode='reflect'
)
magnitude = np.abs(stft)  # Shape: (n_fft/2 + 1, num_frames)

# Step 2: Mel-scale filterbank
mel_spec = librosa.feature.melspectrogram(
    y=audio,
    sr=16000,
    n_fft=2048,
    hop_length=512,
    window='hann',
    n_mels=128,
    fmin=0,
    fmax=8000
)  # Shape: (128, num_frames)

# Step 3: Log power (dB)
mel_spec_db = librosa.power_to_db(mel_spec, ref=np.max)  # (128, num_frames)

# Step 4: Discrete Cosine Transform (DCT-II)
mfcc = scipy.fftpack.dct(mel_spec_db, axis=0, type=2, norm='ortho')[:13]
# Shape: (40, Num_frames)
```

**React Native deve implementar:**

```typescript
// Pseudo-código
class MFCCExtractor {
  extract(audioData: Float32Array): number[][] {
    // 1. STFT
    const stft = this.computeSTFT(audioData, 2048, 512, 'hann');
    
    // 2. Magnitude
    const magnitude = this.computeMagnitude(stft);
    
    // 3. Mel filterbank
    const melBanks = this.createMelBanks(128, 2048, 16000, 0, 8000);
    const melSpec = this.applyFilterbank(magnitude, melBanks);
    
    // 4. Log scale
    const melSpecDb = this.logScale(melSpec);
    
    // 5. DCT-II (ortho normalized)
    const mfcc = this.computeDCT(melSpecDb, 13);
    
    return mfcc; // Shape: (40, N)
  }
}
```

### 2.2 Output Shape e Tipo

| Aspecto | Google Colab | React Native | Status |
|---------|--------------|--------------|--------|
| Shape | (40, N) | (40, N) | ✓ |
| Tipo | float64 (NumPy) | number[] (TypeScript) | ✓ |
| Intervalo | -∞ a ∞ (em dB) | -∞ a ∞ (em dB) | ✓ |

**Checklist:**

```typescript
validateMFCCOutput(mfcc: number[][]): boolean {
  const checks = {
    shape_row: mfcc.length === 13,
    shape_col: mfcc[0].length > 100,  // Geralmente 200+
    is_finite: mfcc.every(row => row.every(val => isFinite(val))),
    type: typeof mfcc[0][0] === 'number'
  };
  
  const allPass = Object.values(checks).every(v => v);
  console.log('MFCC Output Validation:', checks);
  return allPass;
}
```

---

## 3. CAMADA DE FEATURES ESTATÍSTICAS

### 3.1 Agregação - Média

| Etapa | Google Colab | React Native | Fórmula |
|-------|--------------|--------------|---------|
| Operação | `np.mean()` | `.reduce()` | $\bar{x} = \frac{1}{N} \sum_{i=1}^{N} x_i$ |
| Eixo | axis=1 (tempo) | ao longo de cada linha | - |
| Input | MFCC (40, N) | MFCC (40, N) | - |
| Output | Vetor 13 | Vetor 13 | - |

**Python (Colab):**

```python
media = np.mean(mfcc, axis=1)  # Shape: (40,)
```

**TypeScript (React Native):**

```typescript
calculateMeans(mfcc: number[][]): number[] {
  return mfcc.map(row => {
    const sum = row.reduce((acc, val) => acc + val, 0);
    return sum / row.length;
  });
}
```

**Teste de Equivalência:**

```typescript
testMeanEquivalence(mfcc: number[][], expectedColab: number[]): void {
  const calculated = this.calculateMeans(mfcc);
  
  for (let i = 0; i < 13; i++) {
    const diff = Math.abs(calculated[i] - expectedColab[i]);
    const percentDiff = (diff / Math.abs(expectedColab[i])) * 100;
    
    console.assert(
      percentDiff < 0.1,
      `Média[${i}] diferença: ${percentDiff}%`
    );
  }
}
```

### 3.2 Agregação - Desvio Padrão

| Etapa | Google Colab | React Native | Fórmula |
|-------|--------------|--------------|---------|
| Operação | `np.std()` | Cálculo manual | $\sigma = \sqrt{\frac{1}{N} \sum_{i=1}^{N} (x_i - \bar{x})^2}$ |
| Tipo | Desvio padrão populacional | **Deve ser populacional** | $\frac{1}{N}$ não $\frac{1}{N-1}$ |
| Input | MFCC (40, N) | MFCC (40, N) | - |
| Output | Vetor 13 | Vetor 13 | - |

**Atenção: NumPy vs JS**

```python
# NumPy calcula desvio padrão POPULACIONAL por padrão
np.std([1, 2, 3, 4, 5])  # Use ddof=0 (padrão)
# ddof=0: divide por N (populacional)
# ddof=1: divide por N-1 (amostral - ERRADO para nosso caso)
```

**Python (Colab) - CORRETO:**

```python
# Certifique-se de usar ddof=0
desvio = np.std(mfcc, axis=1, ddof=0)  # ← ddof=0 é essencial!
```

**TypeScript (React Native) - CORRETO:**

```typescript
calculateStds(mfcc: number[][], means: number[]): number[] {
  return mfcc.map((row, i) => {
    const squaredDiffs = row.map(val => Math.pow(val - means[i], 2));
    const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / row.length;
    return Math.sqrt(variance);  // Populacional!
  });
}
```

**Teste de Equivalência:**

```typescript
testStdEquivalence(mfcc: number[][], means: number[], expectedColab: number[]): void {
  const calculated = this.calculateStds(mfcc, means);
  
  for (let i = 0; i < 13; i++) {
    const diff = Math.abs(calculated[i] - expectedColab[i]);
    const percentDiff = (diff / Math.abs(expectedColab[i])) * 100;
    
    console.assert(
      percentDiff < 0.1,
      `Desvio[${i}] diferença: ${percentDiff}% (eles devem ser praticamente idênticos)`
    );
  }
}
```

### 3.3 Concatenação

| Aspecto | Google Colab | React Native | Status |
|---------|--------------|--------------|--------|
| Operação | `np.concatenate()` | `[...array1, ...array2]` | ✓ |
| Ordem | Médias depois Desvios | Médias depois Desvios | ✓ |
| Result | [mfccMean1, ..., mfccMean40, mfccStd1, ..., mfccStd40, chroma1, ..., chroma12, contrast1, ..., contrast7, zcr, rms] | [mfccMean1, ..., mfccMean40, mfccStd1, ..., mfccStd40, chroma1, ..., chroma12, contrast1, ..., contrast7, zcr, rms] | ✓ |
| Total | 101 elementos | 101 elementos | ✓ |

**Python (Colab):**

```python
features = np.concatenate([media, desvio])  # Shape: (101,)
```

**TypeScript (React Native):**

```typescript
const features = [...means, ...stds];  // Length: 101
```

**Teste:**

```typescript
validateConcatenation(features: number[]): void {
  console.assert(features.length === 101, 'Total deve ser 101');
  
  // Primeiras 13 são médias
  // Últimas 13 são desvios
  console.assert(
    typeof features[0] === 'number' && typeof features[100] === 'number',
    'Todos devem ser números'
  );
}
```

---

## 4. CAMADA DE NORMALIZAÇÃO

### 4.1 StandardScaler - Fórmula

| Componente | Google Colab | React Native | Equivalência |
|------------|--------------|--------------|--------------|
| Fórmula | $(x - \mu) / \sigma$ | $(x - \mu) / \sigma$ | ✓ Idêntica |
| Fonte de $\mu$ | media.json e desvio.json | media.json e desvio.json | ✓ Mesmo arquivo |
| Fonte de $\sigma$ | media.json e desvio.json | media.json e desvio.json | ✓ Mesmo arquivo |
| Divisão por zero | Evitado durante treinamento | Verificar tratamento | ⚠ Crítico |

**Python (Colab):**

```python
from sklearn.preprocessing import StandardScaler

# Durante treinamento (salvo em media.json e desvio.json)
scaler = StandardScaler()
scaler.fit(X_train)  # Calcula mean_ e scale_

# Durante inferência
features_normalized = scaler.transform(features)
# Internamente: (features - mean_) / scale_
```

**TypeScript (React Native):**

```typescript
normalizar(features: number[]): number[] {
  const { media, desvio } = this.scaler;
  
  return features.map((valor, i) => {
    if (desvio[i] === 0) {
      console.warn(`Desvio zero na posição ${i}`);
      return 0;  // Ou lancar erro
    }
    return (valor - media[i]) / desvio[i];
  });
}
```

### 4.2 Arquivo media.json e desvio.json

**Estrutura Esperada:**

```json
{
  "media": [
    -281.2799,
    125.471012,
    -80.65162,
    11.10931,
    -13.434947,
    -2.789542,
    -0.456321,
    0.123456,
    0.789012,
    -0.345678,
    0.567890,
    -0.234567,
    0.012345
  ],
  "desvio": [
    45.123456,
    38.456789,
    22.789012,
    19.345678,
    17.890123,
    15.234567,
    12.567890,
    10.234567,
    8.901234,
    7.456789,
    6.123456,
    5.234567,
    4.567890
  ]
}
```

**Validação:**

```typescript
validateNormalizador(data: any): boolean {
  const checks = {
    has_media: Array.isArray(data.media) && data.media.length === 101,
    has_desvio: Array.isArray(data.desvio) && data.desvio.length === 101,
    media_numbers: data.media.every((v: any) => typeof v === 'number'),
    desvio_numbers: data.desvio.every((v: any) => typeof v === 'number'),
    no_zero_desvios: data.desvio.every((v: any) => v !== 0),
    reasonable_values: data.media.every((v: any) => Math.abs(v) < 1000) &&
                       data.desvio.every((v: any) => v > 0)
  };
  
  console.log('Validação media.json e desvio.json:', checks);
  return Object.values(checks).every(v => v);
}
```

### 4.3 Saída Normalizada

| Aspecto | Google Colab | React Native | Status |
|---------|--------------|--------------|--------|
| Shape | (101,) | 101 elementos | ✓ |
| Tipo | float64 | number | ✓ |
| Intervalo típico | [-3, 3] | [-3, 3] | ✓ |
| Zeros? | Possível se valor == média | Possível se valor == média | ✓ |

**Teste:**

```typescript
testNormalizationOutput(normalized: number[]): void {
  console.assert(normalized.length === 101, 'Deve ter 101 elementos');
  console.assert(
    normalized.every(v => isFinite(v)),
    'Todos devem ser finite'
  );
  console.assert(
    normalized.every(v => typeof v === 'number'),
    'Todos devem ser números'
  );
  
  // Verificar intervalo típico
  const minVal = Math.min(...normalized);
  const maxVal = Math.max(...normalized);
  console.log(`Intervalo de valores normalizados: [${minVal.toFixed(2)}, ${maxVal.toFixed(2)}]`);
  
  if (Math.abs(minVal) > 10 || Math.abs(maxVal) > 10) {
    console.warn('⚠ Valores normalizados fora do intervalo típico [-3, 3]');
  }
}
```

---

## 5. CAMADA TFLITE

### 5.1 Input

| Aspecto | Google Colab | React Native | Requisito |
|---------|--------------|--------------|-----------|
| Shape | [1, 101] | [1, 101] | ✓ **Crítico** |
| Tipo | float32 | Float32Array | ✓ **Crítico** |
| Valores | Normalizados | Normalizados | ✓ |
| Range | [-∞, ∞] típico [-3, 3] | [-∞, ∞] típico [-3, 3] | ✓ |

**Python (Colab):**

```python
import tensorflow as tf

# Carregar modelo
interpreter = tf.lite.Interpreter('modelo_choro.tflite')
interpreter.allocate_tensors()

# Preparar input
input_details = interpreter.get_input_details()
print(input_details)  # Verificar shape e tipo
# Expected: {'shape': [1, 101], 'dtype': <class 'numpy.float32'>}

# Set input
input_data = np.array([normalized_features], dtype=np.float32)  # Shape: [1, 101]
interpreter.set_tensor(input_details[0]['index'], input_data)
```

**TypeScript (React Native):**

```typescript
// Carregar modelo
const model = await loadTensorflowModel(modeloBundled);

// Preparar input
const inputTensor = model.inputs[0];
console.log(inputTensor.shape);  // Deve ser [1, 101]
console.log(inputTensor.dataType);  // Deve ser 'float32'

// Criar Float32Array
const input = new Float32Array(101);
for (let i = 0; i < 101; i++) {
  input[i] = normalizedFeatures[i];
}

// Run inference
const outputs = await model.run([input]);
```

**Teste:**

```typescript
validateTFLiteInput(normalized: number[]): void {
  // Converter para shape [1, 101]
  const input = new Float32Array(normalized);
  
  console.assert(input.length === 101, 'Input deve ter 101 elementos');
  console.assert(
    input.constructor === Float32Array,
    'Deve ser Float32Array'
  );
  console.assert(
    input.every(v => isFinite(v)),
    'Todos values devem ser finite'
  );
  
  console.log(`✓ Input TFLite válido: [1, 101] Float32`);
}
```

### 5.2 Output

| Aspecto | Google Colab | React Native | Requisito |
|---------|--------------|--------------|-----------|
| Shape | [1, 1] | [1, 1] | ✓ **Crítico** |
| Tipo | float32 | Float32 | ✓ **Crítico** |
| Range | [0.0, 1.0] | [0.0, 1.0] | ✓ |
| Valor | Probabilidade | Probabilidade | ✓ |

**Python (Colab):**

```python
# Run inference
interpreter.invoke()

# Get output
output_details = interpreter.get_output_details()
output_data = interpreter.get_tensor(output_details[0]['index'])
print(output_data)  # Shape: [1, 1], exemplo: [[0.8234]]

probabilidade = output_data[0][0]
print(probabilidade)  # 0.8234
```

**TypeScript (React Native):**

```typescript
// Run inference
const outputs = await model.run([input]);

// Get output
const output = new Float32Array(outputs[0]);
console.log(output);  // [0.8234]

const probabilidade = output[0];
console.log(probabilidade);  // 0.8234
```

### 5.3 Decisão Final

| Componente | Google Colab | React Native | Regra |
|------------|--------------|--------------|-------|
| Threshold | 0.5 | 0.5 | $p \geq 0.5 \Rightarrow \text{Choro}$ |
| Classe A | 0.0 → Não Choro | 0.0 → Não Choro | ✓ |
| Classe B | 1.0 → Choro | 1.0 → Choro | ✓ |
| Confiança | $2 \times |p - 0.5|$ | $2 \times |p - 0.5|$ | ✓ |

**Python (Colab):**

```python
probabilidade = output[0][0]

if probabilidade >= 0.5:
    classe = "Choro"
else:
    classe = "Nao_Choro"

confianca = 2 * abs(probabilidade - 0.5)  # 0.0 a 1.0
```

**TypeScript (React Native):**

```typescript
const probabilidade = output[0];

const classe = probabilidade >= 0.5 ? 'Choro' : 'Nao_Choro';
const confianca = 2 * Math.abs(probabilidade - 0.5);
```

---

## 6. RESUMO DE EQUIVALÊNCIA

### 6.1 Matriz de Conformidade

| Etapa | Componente | Colab | React Native | Equivalência | Testado |
|-------|------------|-------|--------------|--------------|---------|
| 1 | Formato Áudio | WAV 16bit 16kHz | WAV 16bit 16kHz | ✓ | □ |
| 2 | MFCC n_mfcc | 13 | 13 | ✓ | □ |
| 2 | MFCC n_fft | 2048 | 2048 | ✓ | □ |
| 2 | MFCC hop_length | 512 | 512 | ✓ | □ |
| 3 | Features Shape | (101,) | 101 | ✓ | □ |
| 3 | Média Cálculo | axis=1 | reduce | ✓ | □ |
| 3 | Std Cálculo | ddof=0 | manual | ✓ | □ |
| 4 | Normalização Fórmula | (x-μ)/σ | (x-μ)/σ | ✓ | □ |
| 4 | Normalizador | JSON | JSON | ✓ | □ |
| 5 | TFLite Input | [1,101] float32 | [1,101] float32 | ✓ | □ |
| 5 | TFLite Output | [1,1] float32 | [1,1] float32 | ✓ | □ |
| 6 | Decisão | p >= 0.5 | p >= 0.5 | ✓ | □ |

### 6.2 Pontos Críticos

**🔴 CRÍTICO - Deve ser idêntico:**

1. ✅ Taxa de amostragem: **16000 Hz**
2. ✅ Número de MFCC: **13**
3. ✅ Total de features: **101 (40 + 40 + 12 + 7 + 1 + 1)**
4. ✅ Arquivo normalizador: **Mesmos valores**
5. ✅ Input TFLite: **[1, 101] Float32**
6. ✅ Threshold: **0.5**

**🟡 IMPORTANTE - Verificar algoritmo:**

1. ✅ DCT ortho-normalizado
2. ✅ Desvio padrão populacional (ddof=0)
3. ✅ Windowing (Hann)
4. ✅ Mel-scale (0-8000 Hz)

**🟢 FLEXÍVEL - Pequenas diferenças aceitáveis:**

1. ± 0.5% em valores MFCC (versões diferentes de bibliotecas)
2. ± 1.0% em features agregadas
3. ± 5% em probabilidade final

---

## 7. Checklist Final

Antes de considerar o pipeline como equivalente:

- [ ] Áudio em formato WAV PCM 16-bit 16kHz Mono
- [ ] MFCC extraído com shape (40, N)
- [ ] 101 características calculadas (40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS)
- [ ] Desvio padrão usando ddof=0 (populacional)
- [ ] Normalização usando media.json e desvio.json
- [ ] Input TFLite [1, 101] Float32
- [ ] Output TFLite [1, 1] Float32
- [ ] Threshold em 0.5 para classificação
- [ ] Teste com áudio de referência do Colab
- [ ] Diferenças < 5% em relação ao Colab esperado
- [ ] Logs implementados para auditoria
- [ ] Documentação atualizada

---

**Versão:** 1.0  
**Data:** 20101-06-15  
**Status:** ✓ Especificação completa para verificação de equivalência matemática
