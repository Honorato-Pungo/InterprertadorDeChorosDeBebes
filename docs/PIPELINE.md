# Pipeline de Processamento de Áudio

Este documento descreve o fluxo completo de processamento de áudio para detecção de choro.

## 🔄 Fluxo Completo

```
┌─────────────────────────────────────────────────────────────┐
│                    1. CAPTURA DE ÁUDIO                      │
│                                                             │
│  Microfone → AudioService → Arquivo de Áudio (16000 Hz)    │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│                  2. CONVERSÃO PARA WAV                       │
│                                                             │
│  Entrada: M4A/AAC/MP3 → Saída: WAV (obrigatório)           │
│  - Taxa: 16000 Hz                                          │
│  - Canal: Mono (1)                                         │
│  - Bits: 16-bit PCM                                        │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│               3. EXTRAÇÃO DE CARACTERÍSTICAS MFCC            │
│                                                             │
│  librosa.feature.mfcc(y=audio, sr=16000, n_mfcc=40)        │
│  Retorna: Matriz [40 × T] onde T = número de frames        │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│           4. CÁLCULO DE ESTATÍSTICAS (MÉDIAS E DESVIOS)      │
│                                                             │
│  Para cada linha (coeficiente):                            │
│  - Média: np.mean(linha) → 1 valor                         │
│  - Desvio: np.std(linha)  → 1 valor                        │
│                                                             │
│  Total: 40 + 40 + 12 + 7 + 1 + 1 = 101 características                       │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│               5. NORMALIZAÇÃO (StandardScaler)               │
│                                                             │
│  Para cada característica i:                               │
│  x_normalizado = (x - media[i]) / desvio[i]                │
│                                                             │
│  Usa: media.json e desvio.json com parâmetros pré-calculados      │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│           6. INFERÊNCIA (TensorFlow Lite)                    │
│                                                             │
│  Entrada: Float32Array[101]                                 │
│  Saída: Float32 entre 0 e 1                                │
│                                                             │
│  Interpretação:                                            │
│  >= 0.5  → Choro                                           │
│  < 0.5   → Não Choro                                       │
└────────────────────────┬────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────┐
│             7. RESULTADO FINAL                               │
│                                                             │
│  - Classe: "Choro" ou "Nao_Choro"                          │
│  - Probabilidade: 0.0 a 100.0%                             │
│  - Confiança: Quão certo o modelo está                     │
│  - Timestamp: Quando foi feita a análise                   │
└─────────────────────────────────────────────────────────────┘
```

## 📊 Formato de Dados em Cada Etapa

### Etapa 1: Captura de Áudio
```typescript
interface AudioRecording {
  uri: string;              // Caminho do arquivo
  duration: number;         // Duração em segundos (4-6s)
}
```

### Etapa 2: Conversão WAV
```typescript
- Entrada: URI de arquivo de áudio qualquer
- Saída: URI de arquivo WAV
- Validação: Taxa = 16000 Hz, Canal = Mono
```

### Etapa 3: Extração MFCC
```typescript
interface MFCCFeatures {
  means: number[];         // 13 valores (média de cada MFCC)
  stds: number[];          // 13 valores (desvio de cada MFCC)
  combined: number[];      // 101 valores ([...means, ...stds])
}
```

### Etapa 4: Estatísticas
```
Entrada: Matriz MFCC [40 × T]
           ┌─ C1   C2   C3  ... C13
           │ ├─ Frame1
           │ ├─ Frame2
           │ ├─ Frame3
           │ └─ ...

Saída: 40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS = 101 valores
       [mfccMean1, ..., mfccMean40, mfccStd1, ..., mfccStd40, chroma1, ..., chroma12, contrast1, ..., contrast7, zcr, rms]
```

### Etapa 5: Normalização
```
Entrada: [v1, v2, ..., v101]

Fórmula para cada i:
  v_norm[i] = (v[i] - media[i]) / desvio[i]

Saída: [v_norm1, v_norm2, ..., v_norm101]
```

### Etapa 6: Inferência
```typescript
interface InferenciaResult {
  classe: 'Choro' | 'Nao_Choro';
  probabilidadeChoro: number;    // 0.0 a 100.0
  confianca: number;             // 0.0 a 1.0
  timestamp: number;             // Data/hora em ms
}
```

## 🎯 Parâmetros Críticos

| Parâmetro | Valor | Descrição |
|-----------|-------|-----------|
| Taxa de Amostragem | 16000 Hz | Deve ser exato |
| N° de MFCC | 13 | Coeficientes extraídos |
| N° de Características | 101 | 40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS |
| Duração de Áudio | 4-6s | Modelo foi treinado assim |
| Threshold | >= 0.5 | Limite para classificar como choro |
| Normalizador | StandardScaler | Usar parâmetros pré-treinados |

## 🔍 Validações em Cada Etapa

### Validação 1: Duração do Áudio
```
Se duration < 4.5s   → Erro: "Áudio muito curto"
Se duration > 5.5s   → Erro: "Áudio muito longo"
Ideal: 4.5 a 5.5 segundos
```

### Validação 2: Formato de Dados
```
MFCC deve ser:
- Array de números
- Comprimento = 101
- Todos finitos (sem NaN ou Infinity)
```

### Validação 3: Normalização
```
Se desvio[i] == 0  → Usar valor 0 (evitar divisão por zero)
Se valor é NaN/Inf → Erro
```

### Validação 4: Resultado
```
Se probabilidade < 0 ou > 1  → Erro
Se classe não é 'Choro' ou 'Nao_Choro' → Erro
Se timestamp é inválido → Erro
```

## 💾 Implementação em TypeScript

### AudioService
```typescript
// 1. Inicializar
await audioService.initialize();

// 2. Iniciar gravação
const uri = await audioService.startRecording();

// 3. Parar gravação
const recording = await audioService.stopRecording();
// recording.uri → arquivo de áudio
// recording.duration → duração em segundos
```

### WavConverter
```typescript
// 2. Converter para WAV
const wavUri = await wavConverter.convertToWav(audioUri);

// 2b. Extrair dados de áudio
const audioData = await wavConverter.extractAudioData(wavUri);
// audioData → Float32Array com valores [-1, 1]
```

### MFCCService
```typescript
// 3. Extrair MFCC
const mfcc = mfccService.extractMFCC(audioData);
// mfcc.means → 13 valores
// mfcc.stds → 13 valores
// mfcc.combined → 101 valores
```

### NormalizacaoService
```typescript
// 4. Carregar normalizador
await normalizacaoService.carregarNormalizador();

// 5. Normalizar
const normalized = normalizacaoService.normalizar(mfcc.combined);
// normalized → 101 valores normalizados
```

### InferenciaService
```typescript
// 6. Carregar modelo
await inferenciaService.carregarModelo();

// 7. Executar inferência
const resultado = await inferenciaService.executarInferencia(normalized);
// resultado.classe → "Choro" ou "Nao_Choro"
// resultado.probabilidadeChoro → 0 a 100
```

## 🐛 Debugging

### Verificar MFCC
```typescript
console.log('MFCC Means:', mfcc.means);
console.log('MFCC Stds:', mfcc.stds);
console.log('MFCC Combined:', mfcc.combined);
console.log('MFCC Length:', mfcc.combined.length); // Deve ser 101
```

### Verificar Normalização
```typescript
const normalized = normalizacaoService.normalizar(mfcc.combined);
console.log('Normalized:', normalized);
console.log('Has NaN:', normalized.some(v => isNaN(v))); // Deve ser false
```

### Verificar Resultado
```typescript
console.log('Classe:', resultado.classe);
console.log('Probabilidade:', resultado.probabilidadeChoro);
console.log('Confiança:', resultado.confianca);
console.log('Timestamp:', new Date(resultado.timestamp).toISOString());
```

## 📈 Métricas de Sucesso

| Métrica | Esperado | Crítico |
|---------|----------|---------|
| Duração | 4.5-5.5s | ≥ 4.5s e ≤ 5.5s |
| MFCC | 101 valores | Exatamente 101 |
| Valores NaN | 0 | Nenhum |
| Taxa erro | < 5% | Validar em produção |
| Tempo processamento | < 2s | < 5s |

## 🚨 Erros Comuns

| Erro | Causa | Solução |
|------|-------|---------|
| "Áudio muito curto" | duration < 4.5s | Gravar por mais tempo |
| "101 características esperadas" | features ≠ 101 | Verificar geração de MFCC |
| "Desvio zero" | std = 0 | Dados muito homogêneos |
| "Modelo não encontrado" | modelo_choro.tflite missing | Adicionar arquivo em src/models |
| NaN no resultado | Normalização com desvio=0 | Usar valores padrão |

---

**Este pipeline foi cuidadosamente projetado para máxima precisão na detecção de choro infantil! 🎤👶**
