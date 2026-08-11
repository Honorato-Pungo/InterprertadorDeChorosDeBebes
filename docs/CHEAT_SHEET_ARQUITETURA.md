# ⚡ Cheat Sheet - Referência Rápida da Arquitetura

> Guia de referência rápida para desenvolvedores

---

## 🔧 Comandos Essenciais

### Desenvolvimento

```bash
# Instalar dependências
npm install

# Iniciar dev server
npm start

# Build e run Android
npm run android

# Build e run iOS
npm run ios

# Preview web
npm run web

# Verificar tipos TypeScript
npm run type-check

# Lint código
npm run lint
```

### Build Production

```bash
# Android via EAS
eas build --platform android

# iOS via EAS
eas build --platform ios

# Web export
expo export --platform web
```

---

## 📁 Estrutura de Pastas - Referência Rápida

```
src/
├── screens/
│   └── HomeScreen.tsx           ← Tela principal
├── components/
│   ├── BotaoMonitoramento.tsx   ← Play/Stop
│   ├── IndicadorEstado.tsx      ← Status visual
│   └── ResultadoDeteccao.tsx    ← Exibe resultado
├── services/
│   ├── audioService.ts          ← Grava áudio
│   ├── wavConverter.ts          ← Converte WAV
│   ├── mfccService.ts           ← Extrai features
│   ├── normalizacaoService.ts   ← Normaliza dados
│   ├── inferenciaService.ts     ← Executa modelo
│   └── audioValidationService.ts ← Valida áudio
├── hooks/
│   └── useDeteccaoChoro.ts      ← Hook orquestrador
├── models/
│   ├── modelo_choro.tflite      ← Modelo ML
│   └── media.json e desvio.json        ← Params normaliz.
├── types/
│   └── index.ts                 ← Interfaces
└── utils/
    └── helpers.ts               ← Utilitários
```

---

## 🏗️ Stack em Um Olhar

| Layer | Tecnologia | Versão |
|-------|-----------|--------|
| UI | React Native | 0.74.5 |
| Framework | Expo | ~51.0.0 |
| Linguagem | TypeScript | ~5.3.3 |
| ML | TensorFlow Lite | Latest |
| Build Android | Gradle | 8.x |
| Build iOS | Xcode | 14+ |
| Bundler | Metro | ~0.74.x |
| Transpile | Babel | ~7.x |
| Lint | ESLint | ^8.0.0 |

---

## 🔄 Pipeline ML - Resumido

```
Áudio (16kHz) → WAV → MFCC (13) → Deltas (13) 
    → Features (101) → Normalize → TFLite 
    → Output (6 classes) → Argmax → Classe (Calafrios|Cansado|Desconforto|Dor_Barriga|Fome|Inválido)
```

**Tempo Total**: ~5.3 segundos  
**Input**: [1, 101]  
**Output**: [1, 6]  
**Classes**: 6 categorias multiclasse  

---

## 📊 Configurações Críticas

### Duração de Gravação
```
DURACAO_MINIMA = 4.0s
DURACAO_ALVO = 5.0s      ← Padrão
DURACAO_MAXIMA = 6.5s
```

### Áudio
```
Sample Rate: 16000 Hz
Canais: 1 (mono)
Profundidade: 16 bits
Formato: PCM Linear
```

### MFCC
```
n_mfcc: 13
n_fft: 2048
hop_length: 512
n_mels: 128
fmax: 8000 Hz
```

### Classificação Multiclasse
```
Método: Argmax (seleciona classe com maior probabilidade)

Classes:
├─ Calafrios: Sons associados a frio
├─ Cansado: Sons de cansaço/sono
├─ Desconforto: Sons de desconforto geral
├─ Dor_Barriga: Sons de dor abdominal
├─ Fome: Sons de fome
└─ Inválido: Sons não-classificáveis

Output: Array com 6 probabilidades (uma por classe)
Seleção: Índice com maior valor
Confiança: Probabilidade da classe selecionada
```

---

## 🧩 Componentes - Interface Rápida

### BotaoMonitoramento
```typescript
<BotaoMonitoramento
  isMonitoring={bool}
  isProcessing={bool}
  onPress={() => void}
/>
```

### IndicadorEstado
```typescript
<IndicadorEstado
  status={'idle' | 'recording' | 'processing' | 'alert'}
  duracao={number}
  resultado={InferenciaResult | null}
/>
```

### ResultadoDeteccao
```typescript
<ResultadoDeteccao
  resultado={InferenciaResult}
  onDismiss={() => void}
/>
```

---

## 🔌 Serviços - API Rápida

### AudioService
```typescript
await audioService.initialize();
const uri = await audioService.startRecording();
const { uri, duration } = await audioService.stopRecording();
```

### WavConverter
```typescript
const wavBuffer = await wavConverter.convertPcmToWav(uri);
```

### MfccService
```typescript
const features = await mfccService.extrairMfcc(audioBuffer);
// Retorna array com 101 valores
```

### NormalizacaoService
```typescript
await normalizacaoService.carregar();
const normalized = normalizacaoService.normalizar(features);
```

### InferenciaService
```typescript
await inferenciaService.carregarModelo();
const resultado = await inferenciaService.executarInferencia(features);
// Retorna: { classe, probabilidades: {6 classes}, confianca, timestamp }
```

---

## 🪝 Hook Principal - useDeteccaoChoro

```typescript
const {
  isMonitoring,           // boolean - Gravando?
  isProcessing,           // boolean - Processando?
  isLoading,              // boolean - Carregando modelo?
  resultado,              // InferenciaResult | null
  error,                  // string | null
  status,                 // 'idle' | 'recording' | 'processing' | 'alert'
  duracao,                // number em segundos
  toggleMonitoramento,    // () => Promise<void>
  limparErro              // () => void
} = useDeteccaoChoro();
```

---

## 🎯 Interfaces Principais

```typescript
// Resultado da inferência
interface InferenciaResult {
  classe: 'Calafrios' | 'Cansado' | 'Desconforto' | 'Dor_Barriga' | 'Fome' | 'Inválido';
  probabilidades: {
    Calafrios: number;         // 0-1
    Cansado: number;           // 0-1
    Desconforto: number;       // 0-1
    Dor_Barriga: number;       // 0-1
    Fome: number;              // 0-1
    Inválido: number;          // 0-1
  };
  timestamp: number;
  confianca: number;           // 0-100 - Probabilidade da classe selecionada
}

// Estado do hook
interface DeteccaoState {
  isMonitoring: boolean;
  isProcessing: boolean;
  isLoading: boolean;
  resultado: InferenciaResult | null;
  error: string | null;
  status: 'idle' | 'recording' | 'processing' | 'alert';
  duracao: number;
}

// Gravação de áudio
interface AudioRecording {
  uri: string;
  duration: number;
}

// Config do modelo
interface ModelConfig {
  modelPath: string;
  inputShape: number[];
  outputShape: number[];
}
```

---

## 🚀 Performance - Targets

| Métrica | Target |
|---------|--------|
| Captura | ~5s |
| MFCC | ~200-300ms |
| Normalização | ~10-20ms |
| Inferência | ~50-100ms |
| Total | ~5.3-5.5s |

---

## 📦 Tamanhos Esperados

| Artefato | Tamanho |
|----------|---------|
| JS Bundle | 2-3 MB |
| Assets | ~500 KB |
| Modelo TFLite | 1-2 MB |
| APK total | 20-30 MB |
| IPA total | 30-50 MB |

---

## 🔐 Permissões Necessárias

```json
{
  "android": {
    "permissions": ["RECORD_AUDIO"]
  },
  "ios": {
    "permissions": ["Microphone"]
  }
}
```

---

## 🔧 TypeScript - Config Essencial

```json
{
  "strict": true,
  "target": "ES2020",
  "module": "commonjs",
  "esModuleInterop": true,
  "skipLibCheck": true,
  "forceConsistentCasingInFileNames": true,
  "resolveJsonModule": true
}
```

---

## 📝 Imports Comuns

```typescript
// React
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

// Services
import audioService from '@services/audioService';
import inferenciaService from '@services/inferenciaService';
import mfccService from '@services/mfccService';
import normalizacaoService from '@services/normalizacaoService';
import wavConverter from '@services/wavConverter';

// Hooks
import { useDeteccaoChoro } from '@hooks/useDeteccaoChoro';

// Types
import type { InferenciaResult } from '@services/inferenciaService';
```

---

## 🎨 Estados Visuais

```
┌─────────────────────────────────┐
│  IDLE                           │
│  ✓ Aguardando ação              │
│  ✓ Botão habilitado             │
└─────────────────────────────────┘
            ↓
┌─────────────────────────────────┐
│  RECORDING                      │
│  ⏺ Gravando áudio               │
│  ⏱ Timer contando 5s            │
│  🔴 Botão = vermelho            │
└─────────────────────────────────┘
            ↓
┌─────────────────────────────────┐
│  PROCESSING                     │
│  ⌛ Processando features         │
│  🟡 Indicador girando           │
│  🔒 Botão desabilitado          │
└─────────────────────────────────┘
            ↓
┌─────────────────────────────────────────┐
│  ALERT (resultado classificado)         │
│  🥶 Calafrios / 😴 Cansado              │
│  😣 Desconforto / 🤢 Dor_Barriga        │
│  🍼 Fome / ❌ Inválido                  │
│  📊 Probabilidades: XX% cada            │
│  🔊 Som específico toca por classe      │
└─────────────────────────────────────────┘
            ↓
┌─────────────────────────────────┐
│  IDLE (usuário descarta)        │
│  ✓ Volta ao estado inicial      │
└─────────────────────────────────┘
```

---

## 🐛 Debugar Problemas Comuns

### Problema: "Permissão de microfone negada"
```
Solução:
1. Verificar app.json (permissões configuradas)
2. Solicitar permissão em runtime com AudioService.initialize()
3. Em Android: Settings > Permissions > Microphone > Allow
```

### Problema: "Modelo TFLite não encontrado"
```
Solução:
1. Verificar path: src/models/modelo_choro.tflite
2. Verificar se arquivo existe no device
3. Verificar se está no bundle (metro.config.js)
```

### Problema: "Duração muito curta/longa"
```
Solução:
1. Verificar DURACAO_ALVO = 5.0s em useDeteccaoChoro.ts
2. Aumentar/diminuir valor se necessário
3. Lembrar: modelo treinado com ~5s
```

### Problema: "Inferência retorna erro"
```
Solução:
1. Validar features.length === 101
2. Verificar se normalização aplicada corretamente
3. Verificar media.json e desvio.json carregado
4. Testar com áudio válido (não silêncio)
```

---

## 📋 Checklist Pré-Commit

Antes de fazer commit:

- [ ] TypeScript compila sem erros (`npm run type-check`)
- [ ] ESLint passa (`npm run lint`)
- [ ] Sem console.log deixados (exceto debug desejado)
- [ ] Sem imports não utilizados
- [ ] Tipos definidos corretamente
- [ ] Documentação JSDoc em funções públicas
- [ ] Testes passam (se houver)
- [ ] Código segue convenções do projeto

---

## 🔄 Padrões Usados

```
✓ Service Layer Pattern
✓ Custom Hooks Pattern
✓ Singleton Pattern
✓ Observer Pattern (React Hooks)
✓ Dependency Injection
✓ MVVM Architecture
✓ Layered Architecture
```

---

## 🌐 URLs Úteis

| Recurso | URL |
|---------|-----|
| React Native | https://reactnative.dev |
| Expo | https://docs.expo.dev |
| TypeScript | https://www.typescriptlang.org |
| TensorFlow Lite | https://www.tensorflow.org/lite |
| ESLint | https://eslint.org |
| Babel | https://babeljs.io |

---

## 💾 Arquivos Importantes

```
✓ ARQUITETURA.md              ← Arquitetura completa
✓ FERRAMENTAS_LINGUAGENS.md   ← Ferramentas detalhadas
✓ DIAGRAMAS_VISUAIS.md        ← Visualizações
✓ PIPELINE.md                 ← Pipeline ML específico
✓ SETUP.md                    ← Configuração ambiente
✓ CONTRIBUTING.md             ← Guia contribuição
✓ app.json                    ← Config Expo
✓ tsconfig.json               ← Config TypeScript
✓ babel.config.js             ← Config Babel
✓ package.json                ← Dependências
```

---

## 🎓 Recursos de Aprendizado

### Para Iniciantes
1. Ler [DOCUMENTACAO_ARQUITETURA_INDICE.md](DOCUMENTACAO_ARQUITETURA_INDICE.md)
2. Explorar [SETUP.md](SETUP.md)
3. Rodar app localmente
4. Ler [ARQUITETURA.md](ARQUITETURA.md#visão-geral)

### Para Intermediários
1. Estudar [Pipeline ML](ARQUITETURA.md#pipeline-de-processamento)
2. Explorar código dos serviços
3. Modificar componentes existing
4. Ler [DIAGRAMAS_VISUAIS.md](DIAGRAMAS_VISUAIS.md)

### Para Avançados
1. Entender todos os serviços em detalhe
2. Otimizar performance
3. Adicionar novos features
4. Integrar novos modelos ML

---

## 🎯 Quick Start (5 min)

```bash
# 1. Instalar
npm install

# 2. Iniciar dev server
npm start

# 3. Em outro terminal, rodar em Android
npm run android

# 4. Ou rodar em iOS (macOS)
npm run ios

# 5. Ou rodar web
npm run web
```

---

## 📞 Suporte Rápido

| Necessidade | Ação |
|------------|------|
| Entender arquitetura | Leia ARQUITETURA.md |
| Setup ambiente | Leia SETUP.md e rode checklist |
| Debugar problema | Consulte "Debugar Problemas" acima |
| Contribuir | Leia CONTRIBUTING.md |
| Mais detalhes | Veja DOCUMENTACAO_ARQUITETURA_INDICE.md |

---

## ✅ Conclusão

Esta é uma referência rápida. Para informações completas:

- **Arquitetura**: [ARQUITETURA.md](ARQUITETURA.md)
- **Ferramentas**: [FERRAMENTAS_LINGUAGENS.md](FERRAMENTAS_LINGUAGENS.md)
- **Diagramas**: [DIAGRAMAS_VISUAIS.md](DIAGRAMAS_VISUAIS.md)
- **Índice**: [DOCUMENTACAO_ARQUITETURA_INDICE.md](DOCUMENTACAO_ARQUITETURA_INDICE.md)

**Bookmark esta página para referência rápida!** 🔖

---

**Versão**: 1.0.0 | **Última Atualização**: Junho 20101
