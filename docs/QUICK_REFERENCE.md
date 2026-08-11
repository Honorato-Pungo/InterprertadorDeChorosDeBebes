# Guia Rápido - Pipeline MFCC React Native

## 🎯 Objetivo Principal

Implementar o pipeline de extração de features exatamente como foi feito no Google Colab durante o treinamento.

---

## 📊 Pipeline em 6 Etapas

```
WAV Input (16kHz, 16-bit, Mono)
    ↓
[1] MFCC Extraction (n_mfcc=40)
    ↓
[2] Temporal Aggregation (mean + std)
    ↓
[3] 101 Features [40 MFCC means, 40 MFCC stds, 12 chroma, 7 contrastes, ZCR, RMS]
    ↓
[4] StandardScaler Normalization
    ↓
[5] 101 Normalized Features
    ↓
[6] TFLite Inference → Probability → Class (Choro/Não Choro)
```

---

## 🔐 Parâmetros Críticos (NÃO MUDAR)

| Parâmetro | Valor | Por Quê |
|-----------|-------|--------|
| **Sample Rate** | 16000 Hz | Utilizado no treinamento |
| **n_mfcc** | 13 | Modelo espera 40 coefs |
| **n_fft** | 2048 | Padrão Librosa |
| **hop_length** | 512 | Padrão Librosa |
| **n_mels** | 128 | Padrão Librosa |
| **fmin** | 0 Hz | Padrão Librosa |
| **fmax** | 8000 Hz | Padrão Librosa |
| **window** | Hann | Padrão Librosa |
| **Threshold** | 0.5 | Para classificação |

---

## ✅ Checklist Rápido de Conformidade

### Antes de Cada Build

- [ ] **Áudio:** WAV PCM 16-bit 16kHz Mono
- [ ] **MFCC:** Shape (40, N), valores em dB
- [ ] **Features:** 101 elementos [médias, desvios]
- [ ] **Desvio Padrão:** Populacional (ddof=0)
- [ ] **Normalização:** Usando media.json e desvio.json
- [ ] **Input TFLite:** [1, 101] Float32
- [ ] **Output:** Probabilidade 0.0-1.0
- [ ] **Decisão:** p >= 0.5 → Choro

### Teste com Áudio de Referência

```
Se mesmo audio do Colab:
  ✓ Features diferem < 1%
  ✓ Normalized diferem < 0.1
  ✓ Probabilidade diferem < 5%
  → Pipeline equivalente!
```

---

## 🧪 Logs de Validação (Implementar)

```typescript
// Após cada etapa, logar:

[AUDIO] Format: WAV, SR: 16000Hz, Channels: 1, Bits: 16
[MFCC] Shape: (40, 219)
[FEATURES] Raw: [-281.28, 125.47, ..., 45.12, 38.45, ...]
[NORMALIZED] Scaled: [-0.452, 0.3101, ..., 0.234, -0.123, ...]
[TFLITE] Input Shape: [1, 101], Type: Float32
[OUTPUT] Probability: 0.8234, Class: Choro, Confidence: 82.34%
```

---

## 🔴 Sinais de Alerta

Se você ver:

| Problema | Causa Provável | Solução |
|----------|------------------|---------|
| Shape MFCC ≠ (40, N) | n_mfcc errado ou FFT incorreto | Verificar n_mfcc=40 e nfft=2048 |
| Features ≠ 101 | Agregação incorreta | Verificar (40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS) |
| Valores muito altos (>1000) | DCT não normalizado | Usar DCT ortho-normalizado |
| Normalizado fora [-3, 3] | media.json e desvio.json incorreto | Verificar arquivo e valores |
| Probabilidade sempre ~0.5 | Normalização errada | Verificar fórmula (x-μ)/σ |
| Modelo rejeita input | Shape/tipo errado | Deve ser [1, 101] Float32 |

---

## 📂 Arquivos Necessários

```
src/
├── models/
│   ├── modelo_choro.tflite        ← Modelo treinado
│   └── media.json e desvio.json          ← Valores de normalização
├── services/
│   ├── audioService.ts             ← Leitura de áudio
│   ├── mfccService.ts              ← Extração MFCC
│   ├── normalizacaoService.ts      ← Normalização
│   ├── inferenciaService.ts        ← TFLite + decisão
│   └── validacaoService.ts         ← Logs/validação
└── ...
```

---

## 🐛 Debugging

### Teste: "Meu MFCC é diferente do Colab"

**1. Verificar áudio:**
```typescript
const info = await validateAudioFormat(audioUri);
console.log(`Sample rate: ${info.sampleRate}`);  // Deve ser 16000
console.log(`Channels: ${info.channels}`);       // Deve ser 1
```

**2. Verificar MFCC config:**
```typescript
const mfcc = mfccService.extractMFCC(audioData, {
  sampleRate: 16000,  // ✓
  nMfcc: 40,          // ✓
  nFft: 2048,         // ✓
  hopLength: 512,     // ✓
  nMels: 128,         // ✓
  fMin: 0,            // ✓
  fMax: 8000          // ✓
});
```

**3. Compare outputs:**
```typescript
console.log('React Native MFCC[0][0]:', mfcc.combined[0]);
console.log('Colab MFCC[0][0]:', -281.2799);
console.log('Diferença:', Math.abs(mfcc.combined[0] - (-281.2799)));
```

---

### Teste: "Minha normalização é diferente"

**1. Verificar media.json e desvio.json:**
```typescript
const scaler = await normalizacaoService.carregarNormalizador();
console.log('Media carregada:', scaler.media.length);    // Deve ser 101
console.log('Desvio carregado:', scaler.desvio.length);  // Deve ser 101
console.log('Primeiros valores:', scaler.media.slice(0, 5));
```

**2. Verificar fórmula:**
```typescript
const normalized = (valor - media) / desvio;
console.log('Antes:', valor);
console.log('Depois:', normalized);
console.log('Esperado do Colab:', expectedValue);
```

---

### Teste: "Probabilidade sempre errada"

**1. Verificar input do modelo:**
```typescript
const input = new Float32Array(normalized);
console.log('Input shape:', input.length);  // Deve ser 101
console.log('Input tipo:', input.constructor.name);  // Float32Array
console.log('Primeiros 5:', Array.from(input.slice(0, 5)));
```

**2. Comparar com Colab:**
```typescript
// Python Colab
python_input = [x1, x2, ..., x101]  // Printa este

// React Native
console.log('Input valores:', Array.from(input));  // Compare
```

---

## 📞 Contato/Suporte

Se o pipeline ainda não está equivalente após verificações:

1. ✅ Áudio validado (16kHz, 16-bit, mono)
2. ✅ MFCC shape correto (40, N)
3. ✅ 101 features calculadas
4. ✅ Normalização usando media.json e desvio.json
5. ✅ Input [1, 101] Float32

... compare valores numéricos com:

```text
- Google Colab notebook
- Arquivo de referência esperado
- Ferramentas externas (Python local)
```

---

## 📚 Documentação Relacionada

- **[PIPELINE_SPECIFICATION.md](./PIPELINE_SPECIFICATION.md)** - Especificação técnica completa
- **[MATHEMATICAL_EQUIVALENCE.md](./MATHEMATICAL_EQUIVALENCE.md)** - Comparação ponto-a-ponto
- **[VALIDATION_TESTS.md](./VALIDATION_TESTS.md)** - Testes de validação

---

## 🚀 Próximos Passos

1. ✅ Implementar logs detalhados em cada etapa
2. ✅ Criar testes com áudio de referência do Colab
3. ✅ Validar que diferenças < 5%
4. ✅ Deploy em produção

---

**Versão:** 1.0  
**Última atualização:** 20101-06-15
