# Guia de Testes Comparativos - App vs Google Colab

## Objetivo

Validar que o pipeline React Native produz **resultados idênticos** ao Google Colab para o **mesmo arquivo WAV**.

---

## 📋 Serviços Implementados

### 1. **audioValidationService.ts**
Valida e processa áudio para exatamente 5 segundos @ 16kHz

**Funções principais:**
- `validateAudio()` - Verificar se áudio está válido
- `processAudioTo5Seconds()` - Truncar/padding para 5s exatos
- `resampleTo16kHz()` - Resample se necessário
- `validateAndProcess()` - Pipeline completo

### 2. **mfccService.ts** (atualizado)
Integra validação de áudio antes da extração MFCC

**Mudanças:**
- Agora aceita parâmetro `sampleRate`
- Valida áudio automaticamente
- Logs detalhados de cada etapa

### 3. **testComparativeService.ts**
Compara resultados App vs Colab

**Funções principais:**
- `compareFeatures()` - Compara 101 características
- `compareProbabilities()` - Compara probabilidades
- `runFullComparison()` - Teste completo
- `runTestSuite()` - Bateria de testes
- `generateMarkdownReport()` - Gera relatório

---

## 🧪 Procedimento de Teste

### Passo 1: Preparar Arquivo de Teste

**No Google Colab:**

```python
import librosa
import numpy as np
from sklearn.preprocessing import StandardScaler

# Carregar áudio
audio_file = 'seu_audio_teste.wav'
audio, sr = librosa.load(audio_file, sr=16000, mono=True)

# Garantir exatamente 5 segundos
audio_5s = audio[:16000 * 5]

# Extrair MFCC
mfcc = librosa.feature.mfcc(y=audio_5s, sr=16000, n_mfcc=40)

# Features (101)
media = np.mean(mfcc, axis=1)
desvio = np.std(mfcc, axis=1, ddof=0)
features = np.concatenate([media, desvio])

# Normalizar
scaler = StandardScaler()
# Assumindo que já foi treinado com dados anteriores
features_norm = scaler.transform(features.reshape(1, -1))[0]

# Inferência
output = model.predict(features_norm.reshape(1, -1))
probabilidade = output[0][0]

print("Features Colab:")
print(features.tolist())
print("\nFeatures Normalizadas Colab:")
print(features_norm.tolist())
print(f"\nProbabilidade: {probabilidade}")
print(f"Classe: {'Choro' if probabilidade >= 0.5 else 'Nao_Choro'}")
```

**Salve esses valores para comparação.**

---

### Passo 2: Processar no React Native

**No seu componente/serviço:**

```typescript
import AudioValidationService from '@/services/audioValidationService';
import MFCCService from '@/services/mfccService';
import NormalizacaoService from '@/services/normalizacaoService';
import InferenciaService from '@/services/inferenciaService';
import TestComparativeService from '@/services/testComparativeService';

async function testeComparativo(audioUri: string) {
  try {
    // 1. Carregar áudio (você já tem isso implementado)
    const audioData = await loadAudioData(audioUri);
    const sampleRate = 16000; // ou detecte do arquivo

    // 2. Extrair MFCC (com validação automática)
    const mfccFeatures = MFCCService.extractMFCC(audioData, undefined, sampleRate);
    console.log('Features App:', mfccFeatures.combined);

    // 3. Normalizar
    await NormalizacaoService.carregarNormalizador();
    const featurasNormalizadas = NormalizacaoService.normalizar(mfccFeatures.combined);
    console.log('Features Normalizadas App:', featurasNormalizadas);

    // 4. Inferência
    const resultado = await InferenciaService.executarInferencia(featurasNormalizadas);
    const probabilidadeApp = resultado.probabilidadeChoro / 100; // Converter de %
    console.log(`Probabilidade App: ${probabilidadeApp}`);

    // 5. Comparar com Colab
    const testResult = TestComparativeService.runFullComparison(
      'Teste_Audio_X',
      audioUri,
      mfccFeatures.combined,
      [/* features do Colab */],
      probabilidadeApp,
      0.82 // Probabilidade do Colab
    );

    console.log('Resultado do teste:', testResult);

    return testResult;
  } catch (error) {
    console.error('Erro no teste:', error);
  }
}
```

---

### Passo 3: Interpretar Resultados

**Saída esperada:**

```
╔═══════════════════════════════════════╗
║      EXTRAÇÃO DE MFCC                 ║
╚═══════════════════════════════════════╝

📋 Etapa 1: Validação de Áudio
═══════════════════════════════════════
🔍 VALIDAÇÃO DE ÁUDIO
═══════════════════════════════════════
Sample Rate: 16000 Hz (esperado: 16000)
Duração: 5.00s (esperado: 5.0s)
Amostras: 80000 (esperado: 80000)
Diferença: 0.00%

✅ VÁLIDO
═══════════════════════════════════════

🎵 Etapa 2: Extração de MFCC
Amostras de entrada (após processamento): 80000
✅ MFCC extraído com sucesso (101 características)
Médias: 13, Desvios: 13

Primeiras 5 características brutas:
  [0] Média: -304.4603, Desvio: 147.2530
  [1] Média: 93.0402, Desvio: 50.9863
  [2] Média: -39.7518, Desvio: 43.7134
  [3] Média: 15.1568, Desvio: 19.1973
  [4] Média: -7.8428, Desvio: 15.4021
╚═══════════════════════════════════════╝

📊 COMPARAÇÃO DE FEATURES
═══════════════════════════════════════
Índice | App         | Colab       | Diferença %
───────────────────────────────────────────────
0      | -304.460341 | -304.460341 | 0.00%
1      | 93.040152   | 93.040152   | 0.00%
2      | -39.751828  | -39.751828  | 0.00%
3      | 15.156843   | 15.156843   | 0.00%
4      | -7.842778   | -7.842778   | 0.00%
... (6-12: médias intermediárias)
13     | 88.161534   | 88.161534   | 0.00%
... (14-18: desvios intermediários)
═══════════════════════════════════════
Erro Absoluto Médio: 0.000000000
Erro Absoluto Máximo: 0.000000000
Diferença %: 0.0000%
✅ Excelente: Diferença < 0.5%
═══════════════════════════════════════

🎯 COMPARAÇÃO DE PROBABILIDADES
═══════════════════════════════════════
App:  82.34% (Choro)
Colab: 82.34% (Choro)
Diferença: 0.000000
Diferença %: 0.00%
✅ Classificação coincide
✅ Probabilidades muito próximas
═══════════════════════════════════════

╔═══════════════════════════════════════╗
║        ✅ TESTE PASSOU                 ║
╚═══════════════════════════════════════╝
```

---

## ✅ Critérios de Sucesso

| Componente | Colab vs App | Critério | Status |
|-----------|--------------|----------|--------|
| **Features** | Diferença % | < 1.0% | ✅ |
| **Normalização** | Diferença % | < 0.1% | ✅ |
| **Classificação** | Classe | Deve coincidir | ✅ |
| **Probabilidade** | Diferença | < 5% | ✅ |
| **Duração** | 5.0 ± 0.1 s | Exatamente 5s | ✅ |

---

## 🔧 Troubleshooting

### Problema: "Features muito diferentes"

**Possíveis causas:**

1. ❌ Áudio não está sendo recortado para 5 segundos
   - Solução: Validar com logs

2. ❌ Taxa de amostragem não é 16000 Hz
   - Solução: Usar `resampleTo16kHz()`

3. ❌ MFCC parameters diferentes
   - Solução: Verificar `MFCCConfig`

4. ❌ Arquivo WAV diferente entre Colab e App
   - Solução: Usar exatamente o mesmo arquivo

### Problema: "Probabilidades diferentes"

**Possíveis causas:**

1. ❌ Features diferentes (vide acima)

2. ❌ Normalização incorreta
   - Solução: Verificar `media.json e desvio.json`

3. ❌ Modelo TFLite diferente
   - Solução: Usar exatamente o mesmo modelo

### Problema: "Classificação invertida"

**Possível causa:**

1. ❌ Threshold interpretado errado
   - Solução: Verificar threshold (deve ser >= 0.5)

---

## 📝 Teste Manual - Passo a Passo

### 1. Escolher arquivo de teste

```
src/assets/test_choro.wav     (esperado: Choro)
src/assets/test_nao_choro.wav (esperado: Nao_Choro)
```

### 2. Processar no Colab

```python
# ... código acima ...
COLAB_FEATURES = features.tolist()
COLAB_PROB = probabilidade
COLAB_CLASS = 'Choro' if probabilidade >= 0.5 else 'Nao_Choro'
```

### 3. Processar no App

```typescript
const APP_FEATURES = mfccFeatures.combined;
const APP_PROB = resultado.probabilidadeChoro / 100;
const APP_CLASS = resultado.classe;
```

### 4. Comparar

```typescript
const comparison = TestComparativeService.runFullComparison(
  'test_choro',
  'src/assets/test_choro.wav',
  APP_FEATURES,
  COLAB_FEATURES,
  APP_PROB,
  COLAB_PROB
);

if (comparison.passed) {
  console.log('✅ TESTE PASSOU - Pipeline equivalente!');
} else {
  console.log('❌ TESTE FALHOU - Investigar diferenças');
}
```

---

## 📊 Relatório de Testes

O serviço gera relatório em Markdown:

```typescript
const suiteResults = TestComparativeService.runTestSuite([
  {
    name: 'Choro_01',
    audioFile: 'test_choro.wav',
    appFeatures: [...],
    colabFeatures: [...],
    appProbability: 0.82,
    colabProbability: 0.82
  },
  {
    name: 'NaoChoro_01',
    audioFile: 'test_nao_choro.wav',
    appFeatures: [...],
    colabFeatures: [...],
    appProbability: 0.15,
    colabProbability: 0.15
  }
]);

const report = TestComparativeService.generateMarkdownReport(suiteResults);
console.log(report);
// Salvar em arquivo...
```

---

## 🎯 Próximos Passos

1. ✅ **Teste com 1 áudio** (validação rápida)
2. ✅ **Teste com 5-10 áudios** (diversos casos)
3. ✅ **Verificar os 4 erros do dataset** (debug)
4. ✅ **Gerar relatório final**
5. ✅ **Deploy em produção**

---

**Versão:** 1.0  
**Data:** 20101-06-15
