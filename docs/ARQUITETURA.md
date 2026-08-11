# 📐 Arquitetura da Aplicação "Tá Chorando, O Quê?"

## 📋 Índice
1. [Visão Geral](#visão-geral)
2. [Stack Tecnológico](#stack-tecnológico)
3. [Linguagens e Ferramentas](#linguagens-e-ferramentas)
4. [Arquitetura da Aplicação](#arquitetura-da-aplicação)
5. [Pipeline de Processamento](#pipeline-de-processamento)
6. [Estrutura de Componentes](#estrutura-de-componentes)
7. [Estrutura de Serviços](#estrutura-de-serviços)
8. [Fluxo de Dados](#fluxo-de-dados)
9. [Diagramas de Arquitetura](#diagramas-de-arquitetura)
10. [Dependências Principais](#dependências-principais)

---

## Visão Geral

**"Tá Chorando, O Quê?"** é uma aplicação móvel multiplataforma desenvolvida em **React Native com TypeScript**, que utiliza **Machine Learning (TensorFlow Lite)** para detectar choro infantil em tempo real através do microfone do dispositivo.

### Objetivo Principal
Classificar e alertar sobre o tipo de choro infantil, identificando 6 categorias distintas (Calafrios, Cansado, Desconforto, Dor de Barriga, Fome e Inválido), fornecendo resposta imediata através de interface visual e audível.

### Categorias de Classificação
- 🥶 **Calafrios** - Sons associados a frio
- 😴 **Cansado** - Sons de cansaço/sono
- 😣 **Desconforto** - Sons de desconforto geral
- 🤢 **Dor de Barriga** - Sons de dor abdominal
- 🍼 **Fome** - Sons de fome
- ❌ **Inválido** - Sons que não correspondem aos padrões (não-classificáveis)

### Plataformas Suportadas
- ✅ Android (nativo via Android Studio/Gradle)
- ✅ iOS (nativo via Xcode)
- ✅ Web (via Expo Web)

---

## Stack Tecnológico

```
┌─────────────────────────────────────────────────────┐
│           CAMADA DE APRESENTAÇÃO (UI)               │
│  React Native + Expo + React Hooks + TypeScript     │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│          CAMADA DE LÓGICA DE NEGÓCIO                │
│  Custom Hooks + Services + State Management         │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│      CAMADA DE PROCESSAMENTO DE ÁUDIO & ML          │
│  Audio Processing + MFCC + TensorFlow Lite          │
└─────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────┐
│      CAMADA DE RECURSOS NATIVOS                     │
│  Expo AVAudio + Android Native Module               │
└─────────────────────────────────────────────────────┘
```

---

## Linguagens e Ferramentas

### 🔵 Linguagens de Programação

| Linguagem | Uso | Versão |
|-----------|-----|--------|
| **TypeScript** | Código fonte principal, tipagem estática | ~5.3.3 |
| **JavaScript** | Configurações e build | ES2020+ |
| **Java** | Módulo nativo Android (gravação WAV) | JDK 11+ |
| **Gradle** | Build system Android | 8.x |
| **Swift/Objective-C** | Integração iOS (via Expo) | Xcode 14+ |

### 🔧 Ferramentas de Build e Desenvolvimento

| Ferramenta | Propósito | Versão |
|-----------|----------|--------|
| **Expo CLI** | Framework React Native | ~51.0.0 |
| **React Native** | Framework multiplataforma | 0.74.5 |
| **Metro** | Bundler React Native | ~0.74.x |
| **Babel** | Transpilador JavaScript/TypeScript | ~7.x |
| **TypeScript Compiler** | Compilador TypeScript | ~5.3.3 |
| **ESLint** | Linter de código | ^8.0.0 |
| **EAS Build** | Serviço de build em nuvem | - |
| **Gradle** | Build system Android | 8.x |
| **Xcode** | IDE para iOS | 14+ |

### 📦 Gerenciador de Pacotes
- **npm** - Gerenciador de dependências Node.js

### 🔬 Ferramentas ML
- **TensorFlow Lite** - Framework de inferência em dispositivos móveis
- **Python** (desenvolvimento do modelo) - Treinamento e export do modelo

---

## Arquitetura da Aplicação

### Padrão Arquitetural: Camadas + MVVM

A aplicação segue um padrão de **arquitetura em camadas** combinado com **MVVM (Model-View-ViewModel)**:

```
┌──────────────────────────────────────────────┐
│           VIEW LAYER (Apresentação)          │
│  ┌────────────────────────────────────────┐  │
│  │ Screens (HomeScreen.tsx)               │  │
│  │ Components (UI Reutilizáveis)          │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
                    ↕ Props/State
┌──────────────────────────────────────────────┐
│      VIEWMODEL LAYER (Lógica de UI)          │
│  ┌────────────────────────────────────────┐  │
│  │ Custom Hooks (useDeteccaoChoro)        │  │
│  │ State Management (useState)            │  │
│  │ Lifecycle Management (useEffect)       │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
                    ↕ Method Calls
┌──────────────────────────────────────────────┐
│       SERVICE LAYER (Lógica de Negócio)      │
│  ┌────────────────────────────────────────┐  │
│  │ AudioService - Captura de áudio        │  │
│  │ WavConverter - Conversão de formato    │  │
│  │ MfccService - Extração de features     │  │
│  │ NormalizacaoService - Normalização     │  │
│  │ InferenciaService - Execução do modelo │  │
│  │ ValidationService - Validações         │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
                    ↕ Data Processing
┌──────────────────────────────────────────────┐
│     MODEL LAYER (Dados e ML)                 │
│  ┌────────────────────────────────────────┐  │
│  │ modelo_choro.tflite - Modelo TFLite   │  │
│  │ media.json e desvio.json - Params normaliz.   │  │
│  │ Types Definitions - Interfaces         │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

---

## Pipeline de Processamento

### Fluxo Completo de Detecção

```
1. CAPTURA DE ÁUDIO
   ↓ [AudioService]
   Grava áudio PCM do microfone com duração ~5 segundos
   
2. CONVERSÃO PARA WAV
   ↓ [WavConverter]
   Converte PCM raw para formato WAV com headers apropriados
   Mantém taxa de amostragem: 16000 Hz, 16-bit mono
   
3. EXTRAÇÃO DE FEATURES (MFCC)
   ↓ [MfccService]
   Calcula 13 coeficientes MFCC (Mel-Frequency Cepstral Coefficients)
   Resultado: array de 101 valores (40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS deltas)
   
4. NORMALIZAÇÃO
   ↓ [NormalizacaoService]
   Aplica StandardScaler com parâmetros salvos em media.json e desvio.json
   Mean: subtraído de cada valor
   Std Dev: divide cada valor normalizado
   
5. INFERÊNCIA COM ML
   ↓ [InferenciaService]
   Carrega modelo TensorFlow Lite pré-treinado
   Input: [1, 101] - 101 features normalizadas
   Output: [1, 6] - probabilidades para 6 classes
   
6. CLASSIFICAÇÃO MULTICLASSE
   ↓ Resultado Final
   Seleciona classe com maior probabilidade:
   - Calafrios (probabilidade)
   - Cansado (probabilidade)
   - Desconforto (probabilidade)
   - Dor de Barriga (probabilidade)
   - Fome (probabilidade)
   - Inválido (sons não-classificáveis)
```

### Configurações do Pipeline

```javascript
// Duração de captura
DURACAO_MINIMA = 4.0 segundos
DURACAO_ALVO = 5.0 segundos (padrão)
DURACAO_MAXIMA_PROCESSAVEL = 6.5 segundos

// Taxa de amostragem
SAMPLE_RATE = 16000 Hz

// Formato de áudio
Canais: 1 (mono)
Profundidade: 16 bits
Formato: PCM

// Modelo ML
Input Shape: [1, 101]
Output Shape: [1, 6]  // 6 classes de saída
Classes: ['Calafrios', 'Cansado', 'Desconforto', 'Dor_Barriga', 'Fome', 'Inválido']
Classificação: Argmax (índice com maior probabilidade)
```

---

## Estrutura de Componentes

### Componentes React Native

#### 1. **HomeScreen.tsx**
```typescript
Localização: src/screens/HomeScreen.tsx
Responsabilidade: Tela principal da aplicação
Conteúdo:
  ├─ Layout principal
  ├─ Integração de componentes
  ├─ Chamadas ao hook useDeteccaoChoro
  └─ Renderização condicional baseada em estado
```

#### 2. **BotaoMonitoramento.tsx**
```typescript
Localização: src/components/BotaoMonitoramento.tsx
Responsabilidade: Botão de controle (Play/Stop)
Props:
  ├─ isMonitoring: boolean
  ├─ isProcessing: boolean
  ├─ onPress: () => Promise<void>
Funcionalidades:
  ├─ Inicia gravação de áudio
  ├─ Para gravação e inicia processamento
  └─ Feedback visual (cores, animações)
```

#### 3. **IndicadorEstado.tsx**
```typescript
Localização: src/components/IndicadorEstado.tsx
Responsabilidade: Display visual do status
Props:
  ├─ status: 'idle' | 'recording' | 'processing' | 'alert'
  ├─ duracao: number
  ├─ resultado: InferenciaResult | null
Funcionalidades:
  ├─ Ícones animados por estado
  ├─ Duração em tempo real
  ├─ Percentual de confiança
  └─ Cores indicativas
```

#### 4. **ResultadoDeteccao.tsx**
```typescript
Localização: src/components/ResultadoDeteccao.tsx
Responsabilidade: Exibição detalhada de resultados
Props:
  ├─ resultado: InferenciaResult
  ├─ onDismiss: () => void
Funcionalidades:
  ├─ Resultado da classificação (Calafrios, Cansado, Desconforto, Dor de Barriga, Fome ou Inválido)
  ├─ Probabilidades de todas as 6 classes em percentual
  ├─ Confiança da classe selecionada
  ├─ Timestamp da detecção
  ├─ Histórico de detecções
  └─ Botão para descartar
```

---

## Estrutura de Serviços

### 1. **AudioService**
```typescript
Localização: src/services/audioService.ts
Responsabilidade: Captura de áudio do microfone

Métodos Principais:
  ├─ initialize(): Promise<void>
  │  └─ Solicita permissões e configura modo de áudio
  ├─ startRecording(): Promise<string>
  │  └─ Inicia gravação, retorna URI do arquivo
  ├─ stopRecording(): Promise<AudioRecording>
  │  └─ Para gravação, retorna duração
  ├─ getDuration(): number
  │  └─ Retorna duração em segundos
  └─ isRecording(): Promise<boolean>
     └─ Verifica se está gravando

Dependências:
  ├─ expo-av (Expo Audio Module)
  ├─ react-native (NativeModules)
  └─ AndroidWavRecorder (Módulo nativo Android)

Permissões Necessárias:
  ├─ RECORD_AUDIO (Android)
  └─ Microphone (iOS)
```

### 2. **WavConverter**
```typescript
Localização: src/services/wavConverter.ts
Responsabilidade: Conversão de PCM para WAV

Métodos Principais:
  ├─ convertPcmToWav(): Promise<string>
  │  └─ Converte arquivo PCM em WAV
  ├─ validateWavFile(): Promise<boolean>
  │  └─ Valida integridade do arquivo WAV
  └─ readAudioBuffer(): Promise<number[]>
     └─ Lê buffer de áudio em memória

Configuração:
  ├─ Sample Rate: 16000 Hz
  ├─ Channels: 1 (mono)
  ├─ Bit Depth: 16 bits
  └─ Format: PCM (Linear)

Dependências:
  ├─ expo-file-system
  └─ Buffer (Node.js compatible)
```

### 3. **MfccService**
```typescript
Localização: src/services/mfccService.ts
Responsabilidade: Extração de características MFCC

Métodos Principais:
  ├─ extrairMfcc(buffer: number[]): Promise<number[]>
  │  └─ Calcula 13 coeficientes MFCC
  ├─ calcularDeltas(mfcc: number[]): number[]
  │  └─ Calcula derivadas temporais dos MFCCs
  └─ processar(uri: string): Promise<number[]>
     └─ Pipeline completo: lê arquivo → MFCC → Deltas → Retorna 101 features

Parâmetros MFCC:
  ├─ n_mfcc: 13
  ├─ n_fft: 2048
  ├─ hop_length: 512
  ├─ n_mels: 128
  ├─ fmin: 0
  └─ fmax: 8000 (Hz)

Saída:
  └─ Array de 101 números (40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS)

Dependências:
  ├─ Algoritmo DCT (Discrete Cosine Transform)
  └─ Processamento de FFT (Fast Fourier Transform)
```

### 4. **NormalizacaoService**
```typescript
Localização: src/services/normalizacaoService.ts
Responsabilidade: Normalização StandardScaler dos features

Métodos Principais:
  ├─ carregar(): Promise<void>
  │  └─ Carrega parâmetros de media.json e desvio.json
  ├─ normalizar(features: number[]): number[]
  │  └─ Aplica normalização: (x - mean) / std
  └─ denormalizar(features: number[]): number[]
     └─ Inverte normalização (para testes/debug)

Parâmetros Carregados (media.json e desvio.json):
  ├─ mean: number[] (101 valores)
  ├─ std: number[] (101 valores)
  └─ feature_names: string[] (opcional)

Fórmula:
  normalized = (value - mean) / std

Dependências:
  └─ media.json e desvio.json (arquivo de configuração)
```

### 5. **InferenciaService**
```typescript
Localização: src/services/inferenciaService.ts
Responsabilidade: Execução do modelo TensorFlow Lite

Métodos Principais:
  ├─ carregarModelo(modelPath?: string): Promise<void>
  │  └─ Carrega modelo_choro.tflite em memória
  ├─ executarInferencia(features: number[]): Promise<InferenciaResult>
  │  └─ Executa modelo com 101 features
  └─ getModelInfo(): ModelConfig
     └─ Retorna informações do modelo

Interfaces:
  ├─ InferenciaResult {
  │   ├─ classe: 'Calafrios' | 'Cansado' | 'Desconforto' | 'Dor_Barriga' | 'Fome' | 'Inválido'
  │   ├─ probabilidades: {
  │   │   ├─ Calafrios: number (0-1)
  │   │   ├─ Cansado: number (0-1)
  │   │   ├─ Desconforto: number (0-1)
  │   │   ├─ Dor_Barriga: number (0-1)
  │   │   ├─ Fome: number (0-1)
  │   │   └─ Inválido: number (0-1)
  │   ├─ confianca: number (%) - Probabilidade da classe selecionada
  │   └─ timestamp: number (ms)
  │ }
  └─ ModelConfig {
      ├─ modelPath: string
      ├─ inputShape: number[] [1, 101]
      ├─ outputShape: number[] [1, 6]
      └─ classes: string[] ['Calafrios', 'Cansado', 'Desconforto', 'Dor_Barriga', 'Fome', 'Inválido']
    }

Modelo:
  ├─ Input Shape: [1, 101]
  ├─ Output Shape: [1, 6]
  ├─ Type: TensorFlow Lite (.tflite)
  ├─ Classes: 6 categorias de classificação
  └─ Classificação: Argmax (classe com maior probabilidade)

Dependências:
  ├─ react-native-fast-tflite
  └─ modelo_choro.tflite
```

### 6. **AudioValidationService**
```typescript
Localização: src/services/audioValidationService.ts
Responsabilidade: Validação de qualidade de áudio

Métodos Principais:
  ├─ validarDuracao(duracao: number): boolean
  │  └─ Valida se duração está entre 4s-6.5s
  ├─ validarAmostras(buffer: number[]): boolean
  │  └─ Verifica se há dados suficientes
  ├─ validarSilencio(buffer: number[]): boolean
  │  └─ Detecta se áudio é todo silêncio
  └─ obterQualidade(buffer: number[]): number
     └─ Retorna score de qualidade (0-100)
```

---

## Fluxo de Dados

### Ciclo Completo de Detecção

```typescript
USUÁRIO CLICA EM "COMEÇAR MONITORAMENTO"
        ↓
[HomeScreen] → dispara toggleMonitoramento()
        ↓
[useDeteccaoChoro Hook]
  ├─ setState({ status: 'recording' })
  ├─ audioService.startRecording()
  │  └─ Inicia gravação com AndroidWavRecorder
  │     (Módulo nativo Android)
  └─ Inicia timer de 5 segundos
        ↓
[GRAVAÇÃO EM ANDAMENTO - 5 SEGUNDOS]
  ├─ IndicadorEstado mostra tempo restante
  ├─ Usuário pode ver duração atualizada
  └─ AudioService captura dados PCM
        ↓
[TIMER DISPARA APÓS ~5s]
        ↓
[useDeteccaoChoro.stopRecording()]
  └─ audioService.stopRecording()
     └─ Retorna { uri, duration }
        ↓
setState({ status: 'processing' })
        ↓
[PIPELINE DE PROCESSAMENTO]
        ↓
1. wavConverter.processar(uri)
   └─ Arquivo PCM → WAV → Buffer de áudio
        ↓
2. mfccService.extrairMfcc(buffer)
   └─ 40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS = 101 features
        ↓
3. normalizacaoService.normalizar(features)
   └─ Aplica (x - mean) / std
        ↓
4. inferenciaService.executarInferencia(features)
   └─ Executa modelo TFLite (retorna 6 probabilidades)
   └─ Seleciona classe com maior probabilidade
   └─ Retorna InferenciaResult
        ↓
setState({
  resultado: inferenciaResult,
  status: 'alert'  // Sempre alerta ao resultado, independente da classe
})
        ↓
[UI ATUALIZA]
  ├─ Mostra resultado da classificação (classe com maior probabilidade)
  ├─ Exibe probabilidades de todas as 6 classes em %
  ├─ Toca som de notificação baseado na classe detectada
  └─ ResultadoDeteccao aparece na tela
```

### Estrutura de State Global

```typescript
DeteccaoState {
  isMonitoring: boolean       // Está gravando?
  isProcessing: boolean       // Processando features?
  isLoading: boolean          // Carregando modelo?
  resultado: InferenciaResult | null // Resultado da inferência
  error: string | null        // Mensagem de erro
  status: 'idle' | 'recording' | 'processing' | 'alert'
  duracao: number             // Segundos de gravação
}

InferenciaResult {
  classe: 'Calafrios' | 'Cansado' | 'Desconforto' | 'Dor_Barriga' | 'Fome' | 'Inválido'
  probabilidades: {
    Calafrios: number         // 0.0 - 1.0
    Cansado: number           // 0.0 - 1.0
    Desconforto: number       // 0.0 - 1.0
    Dor_Barriga: number       // 0.0 - 1.0
    Fome: number              // 0.0 - 1.0
    Inválido: number          // 0.0 - 1.0
  }
  timestamp: number           // Date.now()
  confianca: number           // % (0-100) - Probabilidade da classe selecionada
}
```

---

## Diagramas de Arquitetura

### Diagrama de Componentes

```
┌─────────────────────────────────────────────────────────┐
│                    APLICAÇÃO REACT NATIVE               │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │              HomeScreen.tsx                      │  │
│  │  (Coordena UI e lógica principal)               │  │
│  └──────────────────────────────────────────────────┘  │
│        │              │              │                 │
│        ↓              ↓              ↓                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐    │
│  │ Botao    │  │Indicador │  │ Resultado       │    │
│  │Monitor.  │  │ Estado   │  │ Deteccao        │    │
│  └──────────┘  └──────────┘  └──────────────────┘    │
│        │              │              │                 │
│        └──────────────┬──────────────┘                 │
│                       │                                 │
│                       ↓                                 │
│          useDeteccaoChoro Hook                        │
│     (Orquestra pipeline completo)                     │
│                       │                                 │
└───────────────────────┼─────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        │               │               │
        ↓               ↓               ↓
   ┌─────────┐  ┌─────────┐  ┌──────────────┐
   │  Audio  │  │   Wav   │  │    Mfcc      │
   │ Service │  │Converter│  │   Service    │
   └─────────┘  └─────────┘  └──────────────┘
        │               │              │
        └───────────────┼──────────────┘
                        ↓
            ┌──────────────────────────┐
            │ Normalizacao Service     │
            └──────────────────────────┘
                        │
                        ↓
            ┌──────────────────────────┐
            │ Inferencia Service       │
            │ (TensorFlow Lite)        │
            └──────────────────────────┘
                        │
                        ↓
            ┌──────────────────────────┐
            │ modelo_choro.tflite      │
            │ Modelo ML Treinado       │
            └──────────────────────────┘
```

### Diagrama de Sequência

```
Usuário              UI              Hook            Services        Modelo
  │                  │                │                 │              │
  │─ clica start ───→│                │                 │              │
  │                  │─ toggle() ────→│                 │              │
  │                  │                │─ startRecording─→ AudioService │
  │                  │                │                 │              │
  │ [5 segundos de gravação]          │                 │              │
  │                  │  duracao       │                 │              │
  │                  │←─ update state─│                 │              │
  │                  │ mostra timer   │                 │              │
  │                  │                │                 │              │
  │                  │                │  [timer dispara]│              │
  │                  │                │─ stopRecording──→ AudioService │
  │                  │                │←─ uri, duration─│              │
  │                  │                │                 │              │
  │                  │                │─ processar ────→ WavConverter  │
  │                  │                │                 → MfccService  │
  │                  │                │                 → Normaliz.    │
  │                  │                │                 → Inferencia   │
  │                  │                │                 │              │
  │                  │                │                 │─→ Load model │
  │                  │                │                 │←─ ejecutar   │
  │                  │                │←─ resultado ────│              │
  │                  │←─ setState ────│                 │              │
  │ ← mostra CHORO   │                │                 │              │
  │   detectado!     │                │                 │              │
```

---

## Dependências Principais

### Core Dependencies

```json
{
  "expo": "~51.0.0",                          // Framework React Native
  "react": "^18.2.0",                         // UI library
  "react-native": "0.74.5",                   // Native framework
  "typescript": "~5.3.3"                      // Tipagem estática
}
```

### Audio & ML Processing

```json
{
  "expo-av": "~14.0.0",                       // Audio capture (Expo)
  "react-native-fast-tflite": "1.6.1",       // TensorFlow Lite
  "react-native-gesture-handler": "~2.16.1"  // Gestos
}
```

### File System & Utilities

```json
{
  "expo-file-system": "~17.0.0",              // File I/O
  "expo-document-picker": "~12.0.2",          // File picker
  "expo-linear-gradient": "~13.0.2"           // UI gradients
}
```

### Development Tools

```json
{
  "@typescript-eslint/eslint-plugin": "^6.0.0",
  "@typescript-eslint/parser": "^6.0.0",
  "eslint": "^8.0.0",
  "eslint-plugin-react": "^7.37.5",
  "eslint-plugin-react-native": "^5.0.0"
}
```

### Platform-Specific

```json
{
  "eas-cli": "latest"                         // EAS Build para iOS/Android
}
```

---

## Configurações Importantes

### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  }
}
```

### babel.config.js
```javascript
module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin',
      [
        'module-resolver',
        {
          alias: {
            '@components': './src/components',
            '@services': './src/services',
            '@hooks': './src/hooks',
            '@models': './src/models',
            '@types': './src/types',
            '@utils': './src/utils',
            '@screens': './src/screens'
          }
        }
      ]
    ]
  };
};
```

### metro.config.js
```javascript
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);

module.exports = config;
```

---

## Requisitos de Compilação e Deployment

### Android Build
```bash
# Usando EAS Build (recomendado)
eas build --platform android

# Local (requer Android SDK)
npx expo run:android
```

**Requisitos:**
- JDK 11 ou superior
- Android SDK (API Level 24+)
- Gradle 8.x
- Módulo nativo AndroidWavRecorder compilado

### iOS Build
```bash
# Usando EAS Build
eas build --platform ios

# Local (requer macOS + Xcode)
npx expo run:ios
```

**Requisitos:**
- Xcode 14+
- macOS 12+
- CocoaPods
- Provisioning profiles Apple Developer

### Web Build
```bash
# Export para web
expo export --platform web

# Develop
expo start --web
```

---

## Padrões de Desenvolvimento

### Padrões Implementados

1. **Service Layer Pattern**: Separação de lógica de negócio em serviços
2. **Custom Hooks Pattern**: Encapsulação de lógica com useDeteccaoChoro
3. **Singleton Pattern**: Instâncias únicas de serviços
4. **Observer Pattern**: React Hooks (useState, useEffect)
5. **Dependency Injection**: Importação de serviços nos hooks

### Convenções de Código

- **Nomenclatura**: camelCase para variáveis/funções, PascalCase para componentes
- **Tipos**: Interfaces para dados, Types para unions
- **Comentários**: JSDoc para funções públicas
- **Estrutura de Pastas**: Por tipo (components/, services/, hooks/, etc)

---

## Performance e Otimizações

### Otimizações Implementadas

1. **Lazy Loading de Modelo**: Modelo TFLite carregado sob demanda
2. **Duração Fixa**: ~5 segundos para processamento rápido
3. **Native Module para Audio**: AndroidWavRecorder reduz overhead
4. **Tipagem TypeScript**: Reduz bugs em runtime
5. **ESLint**: Código limpo e consistent

### Métricas de Performance

- **Captura de áudio**: ~5 segundos
- **Processamento (MFCC)**: ~200-300ms
- **Normalização**: ~10-20ms
- **Inferência (TFLite)**: ~50-100ms
- **Tempo total**: ~5.3-5.5 segundos

---

## Segurança

### Permissões Solicitadas

- **RECORD_AUDIO** (Android)
- **Microphone** (iOS)
- **READ_EXTERNAL_STORAGE** (Android, opcional)
- **WRITE_EXTERNAL_STORAGE** (Android, opcional)

### Práticas de Segurança

✅ Tipagem estática com TypeScript  
✅ Validação de entrada em todos os serviços  
✅ Tratamento de erros em promises  
✅ Sem armazenamento de dados sensíveis localmente  
✅ Modelo ML no dispositivo (sem upload para servidor)  

---

## Escalabilidade Futura

### Possibilidades de Expansão

1. **Backend API**: Sincronização de histórico de detecções
2. **Múltiplos Modelos**: Detecção de diferentes tipos de choro
3. **Análise Histórica**: Gráficos e padrões de detecção
4. **Notificações**: Push notifications para eventos
5. **Cloud ML**: Modelos mais complexos via edge computing
6. **Export de Dados**: Relatórios em PDF

---

## Documentação de Suporte

Para mais informações, consulte:
- [README.md](README.md) - Descrição geral
- [PIPELINE.md](PIPELINE.md) - Detalhes do pipeline ML
- [SETUP.md](SETUP.md) - Configuração de desenvolvimento
- [CONTRIBUTING.md](CONTRIBUTING.md) - Guia de contribuição
- [QUICKSTART.md](QUICKSTART.md) - Início rápido

---

**Última atualização**: Junho de 20101  
**Versão da App**: 1.0.0  
**Status**: Documentação Completa ✅
