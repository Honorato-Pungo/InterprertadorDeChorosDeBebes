# 📊 Diagramas e Fluxos Visuais

## Índice
1. [Arquitetura Geral](#arquitetura-geral)
2. [Fluxo de Dados](#fluxo-de-dados)
3. [Estrutura de Componentes](#estrutura-de-componentes)
4. [Pipeline de ML](#pipeline-de-ml)
5. [Ciclo de Vida](#ciclo-de-vida)
6. [Árvore de Dependências](#árvore-de-dependências)

---

## Arquitetura Geral

```mermaid
graph TB
    subgraph UI["🎨 UI Layer"]
        Screen["HomeScreen.tsx"]
        Botao["BotaoMonitoramento"]
        Indicador["IndicadorEstado"]
        Resultado["ResultadoDeteccao"]
    end
    
    subgraph ViewModel["⚙️ ViewModel Layer"]
        Hook["useDeteccaoChoro<br/>(Custom Hook)"]
    end
    
    subgraph Services["🔧 Service Layer"]
        Audio["AudioService<br/>Captura"]
        Wav["WavConverter<br/>Conversão"]
        Mfcc["MfccService<br/>Features"]
        Norm["NormalizacaoService<br/>Normalização"]
        Inf["InferenciaService<br/>Inferência"]
    end
    
    subgraph ML["🤖 ML Layer"]
        Model["modelo_choro.tflite"]
        Config["media.json e desvio.json"]
    end
    
    subgraph Native["📱 Native Layer"]
        AndroidWav["AndroidWavRecorder<br/>(Native Module)"]
    end
    
    Screen --> Botao
    Screen --> Indicador
    Screen --> Resultado
    Botao --> Hook
    Indicador --> Hook
    
    Hook --> Audio
    Hook --> Wav
    Hook --> Mfcc
    Hook --> Norm
    Hook --> Inf
    
    Audio --> AndroidWav
    Wav --> Mfcc
    Mfcc --> Norm
    Norm --> Inf
    
    Inf --> Model
    Norm --> Config
    
    style UI fill:#e1f5ff
    style ViewModel fill:#fff3e0
    style Services fill:#f3e5f5
    style ML fill:#e8f5e9
    style Native fill:#fce4ec
```

---

## Fluxo de Dados

### Fluxo Principal de Detecção

```mermaid
sequenceDiagram
    participant U as Usuário
    participant UI as HomeScreen
    participant Hook as useDeteccaoChoro
    participant Audio as AudioService
    participant Process as Processadores<br/>(MFCC + Norm)
    participant ML as InferenciaService
    participant Model as TFLite Model
    
    U->>UI: Clica em "Começar"
    UI->>Hook: toggleMonitoramento()
    activate Hook
    
    Hook->>Hook: setState(recording)
    Hook->>Audio: startRecording()
    activate Audio
    Note over Audio: Gravando por ~5s
    
    Note over U,Audio: Usuário vê countdown
    
    Audio-->>Hook: AudioRecording
    deactivate Audio
    
    Hook->>Process: processar(audioUri)
    activate Process
    Note over Process: MFCC + Normalização
    Process-->>Hook: features[101]
    deactivate Process
    
    Hook->>ML: executarInferencia(features)
    activate ML
    ML->>Model: runInference([1,101])
    activate Model
    Model-->>ML: output[1,1]
    deactivate Model
    ML-->>Hook: InferenciaResult
    deactivate ML
    
    Hook->>Hook: setState(resultado)
    deactivate Hook
    
    Hook-->>UI: Atualiza state
    UI->>Resultado: Mostra classe + probabilidades
    Resultado-->>U: Exibe classe detectada (ex: 🥶 Calafrios)
```

---

## Estrutura de Componentes

### Árvore de Componentes React

```mermaid
graph TD
    App["App.tsx<br/>(Entry Point)"]
    
    App --> Home["📱 HomeScreen"]
    
    Home --> Botao["BotaoMonitoramento<br/>Props:<br/>isMonitoring, onPress"]
    Home --> Indicador["IndicadorEstado<br/>Props:<br/>status, duracao"]
    Home --> Resultado["ResultadoDeteccao<br/>Props:<br/>resultado, onDismiss"]
    
    Home --> Hook["useDeteccaoChoro<br/>Custom Hook<br/>Retorna: DeteccaoState"]
    
    Hook -.Usa.-> Audio["AudioService"]
    Hook -.Usa.-> Wav["WavConverter"]
    Hook -.Usa.-> Mfcc["MfccService"]
    Hook -.Usa.-> Norm["NormalizacaoService"]
    Hook -.Usa.-> Inf["InferenciaService"]
    
    style App fill:#ffebee
    style Home fill:#e3f2fd
    style Botao fill:#c8e6c9
    style Indicador fill:#fff9c4
    style Resultado fill:#ffe0b2
    style Hook fill:#f0f4c3
```

---

## Pipeline de ML

### Fluxo de Processamento de Áudio

```mermaid
graph LR
    Audio["🎙️ Áudio Capturado<br/>16kHz PCM<br/>~5 segundos"]
    
    Audio --> Wav["📝 WAV Converter<br/>PCM → WAV"]
    Wav --> Buffer["🔊 Audio Buffer<br/>Float32[]"]
    
    Buffer --> MFCC["📊 MFCC Extrator<br/>13 coeficientes"]
    MFCC --> Delta["➡️ Cálculo de Deltas<br/>+ 13 derivadas"]
    
    Delta --> Features["🎯 101 Features<br/>[f1, f2, ... f101]"]
    
    Features --> Norm["⚖️ Normalização<br/>(x - mean) / std"]
    Norm --> NormFeatures["✅ Normalized<br/>Features Ready"]
    
    NormFeatures --> TF["🤖 TFLite Input<br/>[1, 101]"]
    TF --> Model["🧠 Neural Network<br/>modelo_choro.tflite"]
    
    Model --> Output["📤 Output<br/>[1, 6] = 6 probabilidades"]
    Output --> Class["🏷️ Classificação Multiclasse<br/>Argmax seleciona classe"]
    
    Class --> Classes["6️⃣ Classes Possíveis"]
    Classes -->|Max Prob| Cala["🥶 Calafrios<br/>Sons de frio"]
    Classes -->|Max Prob| Cans["😴 Cansado<br/>Sons de sono"]
    Classes -->|Max Prob| Desco["😣 Desconforto<br/>Sons geral"]
    Classes -->|Max Prob| Dor["🤢 Dor de Barriga<br/>Sons abdominais"]
    Classes -->|Max Prob| Fome["🍼 Fome<br/>Sons de fome"]
    Classes -->|Max Prob| Inv["❌ Inválido<br/>Sons não-classificáveis"]
    
    style Audio fill:#e0f2f1
    style Wav fill:#b2dfdb
    style Buffer fill:#80cbc4
    style MFCC fill:#4db6ac
    style Delta fill:#101a69a
    style Features fill:#009688
    style Norm fill:#00897b
    style NormFeatures fill:#00695c
    style TF fill:#f1f8e9
    style Model fill:#c5e1a5
    style Output fill:#9ccc65
    style Class fill:#7cb342
    style Classes fill:#ffc107
    style Cala fill:#81c784
    style Cans fill:#64b5f6
    style Desco fill:#ffb74d
    style Dor fill:#e57373
    style Fome fill:#f06292
    style Inv fill:#9e9e9e
```

---

## Ciclo de Vida

### Lifecycle da Aplicação

```mermaid
stateDiagram-v2
    [*] --> Loading: App inicia
    
    Loading --> Idle: Serviços<br/>inicializados
    
    Idle --> Idle: Aguardando<br/>ação do usuário
    
    Idle --> Recording: Usuário clica<br/>"Começar"
    
    Recording --> Recording: Gravando áudio<br/>(~5s)
    
    Recording --> Processing: Timer dispara<br/>Audio parado
    
    Processing --> ProcessingMFCC: Extraindo MFCC<br/>e features
    
    ProcessingMFCC --> Normalizing: Normalizando<br/>features
    
    Normalizing --> Inferring: Executando<br/>modelo TFLite
    
    Inferring --> Idle: Resultado<br/>exibido
    
    Idle --> Idle: Usuário<br/>descarta resultado
    
    Idle --> Error: Erro ocorre<br/>(permissão, modelo, etc)
    
    Error --> Idle: Usuário<br/>reconhece erro
```

### Estados do Hook useDeteccaoChoro

```mermaid
graph TB
    State["DeteccaoState {<br/>isMonitoring: boolean<br/>isProcessing: boolean<br/>resultado: InferenciaResult<br/>status: idle|recording|processing|alert<br/>duracao: number<br/>error: string<br/>}"]
    
    Idle["📍 IDLE<br/>- Aguardando ação<br/>- Sem gravação<br/>- Sem processamento"]
    
    Recording["📍 RECORDING<br/>- Gravando áudio<br/>- isMonitoring = true<br/>- Duração incrementa"]
    
    Processing["📍 PROCESSING<br/>- Processando features<br/>- isProcessing = true<br/>- Gravação parou"]
    
    Alert["📍 ALERT<br/>- Classe detectada<br/>- Exibe resultado multiclasse<br/>- Som específico toca"]
    
    Error["📍 ERROR<br/>- Erro ocorreu<br/>- Error message setada<br/>- Botão "Retry""]
    
    State --> Idle
    Idle -->|toggleMonitoramento| Recording
    Recording -->|timer 5s| Processing
    Processing -->|resultado| Alert
    Processing -->|resultado negativo| Idle
    Alert -->|onDismiss| Idle
    Idle -->|erro| Error
    Recording -->|erro| Error
    Processing -->|erro| Error
    Error -->|retry| Idle
    
    style Idle fill:#e3f2fd
    style Recording fill:#fff3e0
    style Processing fill:#f3e5f5
    style Alert fill:#ffebee
    style Error fill:#fce4ec
```

---

## Árvore de Dependências

### Dependency Tree (Simplificado)

```mermaid
graph TD
    Root["app-choraro-que<br/>v1.0.0"]
    
    Root --> React["react<br/>v18.2.0<br/>(UI Library)"]
    Root --> RN["react-native<br/>v0.74.5<br/>(Native Framework)"]
    Root --> Expo["expo<br/>v51.0.0<br/>(Platform)"]
    Root --> TFLite["react-native-fast-tflite<br/>v1.6.1<br/>(ML)"]
    Root --> TS["typescript<br/>v5.3.3<br/>(TypeScript)"]
    
    Expo --> ExpoAV["expo-av<br/>v14.0.0"]
    Expo --> ExpoFS["expo-file-system<br/>v17.0.0"]
    Expo --> ExpoDoc["expo-document-picker<br/>v12.0.2"]
    Expo --> ExpoGrad["expo-linear-gradient<br/>v13.0.2"]
    
    RN --> Gesture["react-native-gesture-handler<br/>v2.16.1"]
    RN --> Reanimated["react-native-reanimated<br/>v3.10.1"]
    RN --> URLPoly["react-native-url-polyfill<br/>v3.0.0"]
    
    TS --> TSCompiler["TypeScript Compiler"]
    
    TFLite --> CppLite["TensorFlow Lite<br/>C++ Runtime"]
    
    style Root fill:#fff59d
    style React fill:#e3f2fd
    style RN fill:#c8e6c9
    style Expo fill:#f0f4c3
    style TFLite fill:#f1f8e9
    style TS fill:#ffe0b2
```

---

## Fluxo de Build

### Build Android

```mermaid
graph LR
    TS["TypeScript Files<br/>src/**/*.tsx"]
    
    TS --> Babel["Babel<br/>Transform"]
    Babel --> JS["JavaScript<br/>Bundles"]
    
    JS --> Metro["Metro Bundler"]
    Metro --> Bundle["main.jsbundle<br/>Native Bundle"]
    
    Bundle --> Gradle["Gradle Build<br/>android/"]
    Resources["Assets<br/>Icons, Images"]
    NativeModules["Native Modules<br/>AndroidWavRecorder"]
    
    Resources --> Gradle
    NativeModules --> Gradle
    
    Gradle --> Compile["Compilation<br/>Java/Kotlin → DEX"]
    Compile --> Link["Linking<br/>DEX + Native"]
    Link --> Package["Packaging<br/>APK/AAB"]
    Package --> Sign["Signing<br/>Release Key"]
    Sign --> Output["📦 Release APK<br/>~20-30 MB"]
    
    style TS fill:#e3f2fd
    style Babel fill:#c8e6c9
    style JS fill:#f3e5f5
    style Metro fill:#ffe0b2
    style Bundle fill:#f1f8e9
    style Gradle fill:#fff3e0
    style Output fill:#ffebee
```

### Build iOS

```mermaid
graph LR
    TS["TypeScript Files<br/>src/**/*.tsx"]
    
    TS --> Babel["Babel<br/>Transform"]
    Babel --> JS["JavaScript<br/>Bundles"]
    
    JS --> Metro["Metro Bundler"]
    Metro --> Bundle["main.jsbundle<br/>Native Bundle"]
    
    Bundle --> Xcode["Xcode Build<br/>iOS/"]
    Resources["Assets<br/>Icons, Images"]
    
    Resources --> Xcode
    
    Xcode --> Clang["Clang/LLVM<br/>Compile"]
    Clang --> Link["Linking<br/>Binaries"]
    Link --> Sign["Code Signing<br/>Apple Cert"]
    Sign --> IPA["IPA Generation"]
    IPA --> Output["📦 App Bundle<br/>~30-50 MB"]
    
    style TS fill:#e3f2fd
    style Babel fill:#c8e6c9
    style JS fill:#f3e5f5
    style Metro fill:#ffe0b2
    style Bundle fill:#f1f8e9
    style Xcode fill:#fff3e0
    style Output fill:#ffebee
```

---

## Fluxo de Arquivos

### Estrutura de Diretórios

```mermaid
graph TD
    Root["APPTaChorarOQue/"]
    
    Root --> SRC["src/"]
    Root --> Android["android/"]
    Root --> Assets["assets/"]
    Root --> Docs["*.md<br/>(Documentação)"]
    Root --> Config["Config Files<br/>package.json<br/>tsconfig.json<br/>babel.config.js"]
    
    SRC --> Components["components/<br/>BotaoMonitoramento<br/>IndicadorEstado<br/>ResultadoDeteccao"]
    
    SRC --> Services["services/<br/>audioService.ts<br/>wavConverter.ts<br/>mfccService.ts<br/>normalizacaoService.ts<br/>inferenciaService.ts"]
    
    SRC --> Hooks["hooks/<br/>useDeteccaoChoro.ts"]
    
    SRC --> Models["models/<br/>modelo_choro.tflite<br/>media.json e desvio.json"]
    
    SRC --> Screens["screens/<br/>HomeScreen.tsx"]
    
    SRC --> Types["types/<br/>index.ts<br/>assets.d.ts"]
    
    SRC --> Utils["utils/<br/>helpers.ts"]
    
    Android --> AppBuild["app/build.gradle<br/>AndroidWavRecorder.java"]
    Android --> Gradle["gradle/"]
    Android --> Settings["settings.gradle"]
    
    Docs --> Arquitetura["ARQUITETURA.md<br/>🔹 Este documento"]
    Docs --> Ferramentas["FERRAMENTAS_LINGUAGENS.md"]
    Docs --> Setup["SETUP.md"]
    Docs --> Pipeline["PIPELINE.md"]
    
    style SRC fill:#e3f2fd
    style Android fill:#f3e5f5
    style Assets fill:#fff3e0
    style Models fill:#e8f5e9
    style Services fill:#fce4ec
```

---

## Comparação Visual: React Native vs Alternativas

### Performance vs Desenvolvimento

```mermaid
graph LR
    A["Native (Swift/Java)"]
    B["React Native"]
    C["Flutter"]
    D["Expo"]
    E["Web (Ionic/Capacitor)"]
    
    A -.-> Speed["Performance"]
    B -.-> Speed
    C -.-> Speed
    E -.-> Speed
    
    A -.-> Dev["Tempo Desenvolvimento"]
    B -.-> Dev
    C -.-> Dev
    D -.-> Dev
    E -.-> Dev
    
    style A fill:#ffcdd2
    style B fill:#bbdefb
    style C fill:#c8e6c9
    style D fill:#fff9c4
    style E fill:#d1c4e9
    style Speed fill:#ff9800
    style Dev fill:#4caf50
```

---

## Ciclo de Release

```mermaid
graph TD
    Dev["👨‍💻 Desenvolvimento<br/>Código local"]
    
    Dev --> Git["📦 Commit Git"]
    Git --> EAS["☁️ EAS Build<br/>Build em nuvem"]
    
    EAS --> Android["🤖 Android<br/>APK/AAB"]
    EAS --> IOS["🍎 iOS<br/>IPA"]
    
    Android --> PlayStore["Play Store<br/>Review + Deploy"]
    IOS --> AppStore["App Store<br/>Review + Deploy"]
    
    PlayStore --> Users["👥 Usuários<br/>Android"]
    AppStore --> Users2["👥 Usuários<br/>iOS"]
    
    Users -.-> Feedback["🔄 Feedback"]
    Users2 -.-> Feedback
    Feedback -.-> Dev
    
    style Dev fill:#e3f2fd
    style Git fill:#c8e6c9
    style EAS fill:#f3e5f5
    style Android fill:#fff9c4
    style IOS fill:#fff9c4
    style Users fill:#ffcdd2
    style Users2 fill:#ffcdd2
```

---

## Matrix de Tecnologias por Camada

```mermaid
graph LR
    subgraph UI["UI Layer"]
        A["React"]
        B["React Native"]
    end
    
    subgraph Logic["Logic Layer"]
        C["TypeScript"]
        D["Custom Hooks"]
    end
    
    subgraph Services["Services Layer"]
        E["Audio APIs"]
        F["MFCC Processing"]
        G["File System"]
    end
    
    subgraph ML["ML Layer"]
        H["TensorFlow Lite"]
        I["Model (.tflite)"]
    end
    
    subgraph Native["Native Layer"]
        J["Java/Kotlin<br/>Android"]
        K["Swift/Obj-C<br/>iOS"]
    end
    
    UI --> Logic
    Logic --> Services
    Services --> ML
    Services --> Native
    ML --> I
    Native --> J
    Native --> K
    
    style UI fill:#e3f2fd
    style Logic fill:#fff9c4
    style Services fill:#c8e6c9
    style ML fill:#f3e5f5
    style Native fill:#ffcdd2
```

---

**Última Atualização**: Junho 20101  
**Status**: Diagramas Completos ✅
