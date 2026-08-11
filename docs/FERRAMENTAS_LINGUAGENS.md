# 🛠️ Ferramentas, Linguagens e Stack Técnico

## 📌 Sumário Executivo

| Aspecto | Tecnologia | Versão |
|---------|-----------|--------|
| **Plataforma** | React Native | 0.74.5 |
| **Tipagem** | TypeScript | ~5.3.3 |
| **Framework** | Expo | ~51.0.0 |
| **ML** | TensorFlow Lite | Latest |
| **Build** | Gradle (Android), Xcode (iOS) | 8.x, 14+ |
| **Empacotador** | Metro Bundler | ~0.74.x |
| **Transpilador** | Babel | ~7.x |
| **Linter** | ESLint | ^8.0.0 |
| **Gerenciador de Pacotes** | npm | ~9.x |
| **Controle de Versão** | Git | - |

---

## 🔵 Linguagens de Programação

### 1. TypeScript
**Uso**: Código-fonte principal da aplicação  
**Versão**: ~5.3.3  
**Razão da Escolha**: Tipagem estática, melhor IDE support, menos bugs em runtime

```typescript
// Exemplo: Interface tipada - Sistema de classificação multiclasse
export interface InferenciaResult {
  classe: 'Calafrios' | 'Cansado' | 'Desconforto' | 'Dor_Barriga' | 'Fome' | 'Inválido';
  probabilidades: {
    Calafrios: number;
    Cansado: number;
    Desconforto: number;
    Dor_Barriga: number;
    Fome: number;
    Inválido: number;
  };
  timestamp: number;
  confianca: number;  // Probabilidade da classe selecionada
}

// Exemplo: Função com tipos
export async function executarInferencia(
  features: number[]
): Promise<InferenciaResult> {
  // implementação - retorna a classe com maior probabilidade
}
```

**Benefícios**:
- ✅ Type checking em tempo de compilação
- ✅ Intellisense melhorado
- ✅ Refatoração segura
- ✅ Documentação automática de tipos
- ✅ Reduz bugs relacionados a tipos

---

### 2. JavaScript
**Uso**: Configurações, build scripts, polyfills  
**Versão**: ES2020+  
**Arquivos**:
- `babel.config.js` - Configuração Babel
- `metro.config.js` - Configuração Metro Bundler
- `app.json` - Configuração Expo
- Scripts de build

```javascript
// Exemplo: babel.config.js
module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'react-native-reanimated/plugin',
      ['module-resolver', { alias: { '@': './src' } }]
    ]
  };
};
```

---

### 3. Java (Android Nativo)
**Uso**: Módulo nativo para gravação de áudio WAV  
**Versão**: JDK 11+

```
android/
├── app/
│   ├── src/main/java/
│   │   └── com/app/choraroque/
│   │       └── AndroidWavRecorder.java ← Módulo nativo
│   └── build.gradle
├── gradle.properties
└── settings.gradle
```

**Funcionalidade do Módulo**:
```java
// AndroidWavRecorder.java
public class AndroidWavRecorder extends ReactContextBaseJavaModule {
  
  public static final String NAME = "AndroidWavRecorder";
  
  @ReactMethod
  public void startRecording(Promise promise) {
    // Inicia gravação de áudio em WAV
    String uri = audioRecorder.start();
    promise.resolve(uri);
  }
  
  @ReactMethod
  public void stopRecording(Promise promise) {
    // Para gravação e retorna duração
    AudioRecording recording = audioRecorder.stop();
    promise.resolve(recording);
  }
}
```

**Razão**: Captura de áudio nativa é mais eficiente que solução em JavaScript puro

---

### 4. Swift/Objective-C (iOS)
**Uso**: Integração iOS (via Expo)  
**Versão**: Xcode 14+  
**Nota**: Gerenciado pelo Expo, sem código direto necessário

---

## 🔧 Ferramentas de Build e Desenvolvimento

### 1. **React Native** 
```
Versão: 0.74.5
Localização: node_modules/react-native/
Uso: Framework base para código multiplataforma
```

**Componentes**:
- JavaScript Runtime
- Native Bridge (comunica JS ↔ Native code)
- Layout Engine (Flexbox)
- Component Library (View, Text, Image, etc)

**Por que React Native?**
- ✅ Escreve uma vez, roda em Android/iOS/Web
- ✅ Hot Reload em desenvolvimento
- ✅ Acesso a APIs nativas via módulos
- ✅ Grande comunidade e ecossistema

---

### 2. **Expo**
```
Versão: ~51.0.0
Localização: node_modules/expo/
Uso: Gerenciar build, permissões, bibliotecas nativas
```

**Funcionalidades Utilizadas**:

| Módulo | Versão | Uso |
|--------|--------|-----|
| `expo-av` | ~14.0.0 | Captura de áudio (Expo Audio) |
| `expo-file-system` | ~17.0.0 | Acesso a sistema de arquivos |
| `expo-document-picker` | ~12.0.2 | Seletor de arquivos |
| `expo-linear-gradient` | ~13.0.2 | Gradientes na UI |

**Vantagens do Expo**:
- ✅ Não requer Android Studio/Xcode local (com EAS Build)
- ✅ Mantém bibliotecas nativas atualizadas
- ✅ Build em nuvem (EAS Build)
- ✅ Over-the-air updates (EAS Updates)

---

### 3. **Metro Bundler**
```
Versão: ~0.74.x
Localização: node_modules/metro/
Uso: Empacota código JavaScript para React Native
Arquivo de Configuração: metro.config.js
```

**Função**: Converter TypeScript/JS → Metro Bundle (entendido por React Native)

```javascript
// Fluxo de bundling:
TypeScript Files
    ↓
Babel (transpila TS → JS)
    ↓
Metro Bundler (resolve imports, otimiza)
    ↓
Output Bundle (main.jsbundle)
    ↓
React Native Runtime (executa no device/emulador)
```

---

### 4. **Babel**
```
Versão: ~7.x
Localização: node_modules/@babel/
Arquivo de Configuração: babel.config.js
Uso: Transpilação de TypeScript/ES2020+ → JavaScript suportado
```

**Plugins Configurados**:

```javascript
{
  presets: [
    'babel-preset-expo'        // Presets Expo
  ],
  plugins: [
    'react-native-reanimated/plugin',  // Animações otimizadas
    'module-resolver'          // Resolve alias de import (@/services)
  ]
}
```

**Transformações Realizadas**:
```javascript
// Entrada (TypeScript)
const getStatus = (choro: boolean): string => choro ? 'ALERTA' : 'OK';

// Saída (Babel transforma)
const getStatus = (choro) => choro ? 'ALERTA' : 'OK';

// Babel também resolve:
import { audioService } from '@services/audioService';
// ↓ para
import { audioService } from './services/audioService.ts';
```

---

### 5. **TypeScript Compiler (tsc)**
```
Versão: ~5.3.3
Comando: tsc --noEmit (type-check sem gerar output)
Configuração: tsconfig.json
```

**Configurações Principais**:

```json
{
  "compilerOptions": {
    "target": "ES2020",                // Target JavaScript version
    "module": "commonjs",              // Module system
    "strict": true,                    // Modo strict (máxima segurança)
    "esModuleInterop": true,           // CommonJS ↔ ES modules
    "skipLibCheck": true,              // Skip .d.ts files check
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,         // Permite import de .json
    "isolatedModules": true,
    "paths": {
      "@services/*": ["./src/services/*"],
      "@components/*": ["./src/components/*"],
      // ... outros aliases
    }
  }
}
```

---

### 6. **ESLint**
```
Versão: ^8.0.0
Arquivo: .eslintrc.json
Uso: Linting (verificação de qualidade de código)
```

**Plugins Configurados**:
- `@typescript-eslint/eslint-plugin` - Regras TypeScript
- `eslint-plugin-react` - Regras React
- `eslint-plugin-react-native` - Regras React Native

**Comando**:
```bash
npm run lint

# Valida:
# ✓ Variáveis não usadas
# ✓ Imports não utilizados
# ✓ Regras de tipos
# ✓ Best practices React
```

---

### 7. **Gradle** (Android Build System)
```
Versão: 8.x
Localização: android/
Arquivos principais:
  ├─ build.gradle (build root)
  ├─ gradle.properties
  ├─ settings.gradle
  └─ app/build.gradle (app-specific)
```

**Build Process**:
```
source code (Java, Kotlin, TypeScript)
        ↓
Gradle compilation
        ↓
DEX compilation
        ↓
Resource processing
        ↓
APK/AAB generation
        ↓
Signing
        ↓
.apk ou .aab (download na Play Store)
```

**Arquivo Gradle da App**:
```gradle
android {
    compileSdkVersion 34
    
    defaultConfig {
        applicationId "com.choraroque.app"
        minSdkVersion 24
        targetSdkVersion 34
        versionCode 1
        versionName "1.0.0"
    }
    
    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
}
```

---

### 8. **Xcode** (iOS Build System)
```
Versão: 14+
Uso: Build para iOS
Linguagens: Swift/Objective-C
```

**Build Process**:
```
Source code (Swift, Objective-C, TypeScript)
        ↓
Clang/LLVM compilation
        ↓
Linking
        ↓
Resource bundling
        ↓
Code signing
        ↓
IPA generation
        ↓
App Store distribution
```

---

### 9. **npm** (Node Package Manager)
```
Versão: ~9.x
Comando: npm install, npm run, etc
Arquivo: package.json
```

**Scripts Disponíveis**:
```json
{
  "scripts": {
    "start": "expo start",              // Inicia dev server
    "android": "expo run:android",      // Build e run Android
    "ios": "expo run:ios",              // Build e run iOS
    "web": "expo start --web",          // Web preview
    "build:android": "eas build --platform android",
    "build:ios": "eas build --platform ios",
    "build:web": "expo export --platform web",
    "lint": "eslint src/**/*.{ts,tsx}",
    "type-check": "tsc --noEmit"
  }
}
```

---

### 10. **EAS Build** (Expo Application Services)
```
Ferrramenta: Expo Application Services (EAS)
Uso: Build em nuvem para Android/iOS
Vantagens:
  ✓ Não requer Xcode/Android Studio local
  ✓ Build em servidores poderosos
  ✓ Configuração via eas.json
  ✓ Support para build em fila
```

**Arquivo eas.json**:
```json
{
  "build": {
    "production": {
      "android": {
        "gradleCommand": ":app:bundleRelease",
        "env": { "GRADLE_BUILD_HEAP_SIZE": "4g" }
      },
      "ios": {
        "autoIncrement": true,
        "image": "latest"
      }
    }
  }
}
```

---

## 📦 Stack de Machine Learning

### 1. **TensorFlow Lite**
```
Framework: TensorFlow Lite
Formato: .tflite (TensorFlow Lite binary)
Arquivo: src/models/modelo_choro.tflite
Uso: Inferência de modelo em dispositivos móveis
```

**Características**:
- ✅ Lightweight (poucos MB)
- ✅ Rápido (latência baixa ~100ms)
- ✅ Otimizado para mobile/edge
- ✅ Suporta quantização (reduz tamanho)
- ✅ Sem conexão com internet necessária

**Modelo Atual**:
```
Input:  [1, 101] (101 MFCC features)
Output: [1, 6]  (6 probabilidades - uma por classe)
Classes: ['Calafrios', 'Cansado', 'Desconforto', 'Dor_Barriga', 'Fome', 'Inválido']
Tipo:   Float32
Tamanho: ~500KB - 2MB (estimado)
```

---

### 2. **React Native Fast TFLite**
```
Biblioteca: react-native-fast-tflite
Versão: 1.6.1
Uso: Bridge entre React Native ↔ TensorFlow Lite C++
```

**Função**:
```typescript
import { loadTensorflowModel } from 'react-native-fast-tflite';

// Carrega modelo
const model = await loadTensorflowModel(modeloChoro);

// Executa inferência
const output = await model.runInference(inputArray);
```

**Por que essa biblioteca?**
- ✅ Performance otimizada
- ✅ Acesso direto a runtime TFLite nativo
- ✅ Suporta múltiplos inputs/outputs
- ✅ Quantização automática

---

### 3. **Python** (Desenvolvimento offline)
```
Uso: Treinamento e export do modelo
Arquivo: modelo_choro.tflite é exportado via Python
```

**Ferramentas Python Típicas**:
```
TensorFlow/Keras    → Treinamento do modelo
NumPy/SciPy         → Processamento de áudio (MFCC, FFT)
Librosa             → Extração de features de áudio
Scikit-learn        → StandardScaler (normalização)
Python Soundfile    → Leitura/escrita de áudio
```

**Fluxo de Desenvolvimento do Modelo**:
```
Audio Dataset (WAV files)
    ↓
Librosa + NumPy (extrair MFCC features)
    ↓
Scikit-learn StandardScaler (normalizar)
    ↓
TensorFlow/Keras (treinar rede neural)
    ↓
Converter para TFLite (quantizar, otimizar)
    ↓
modelo_choro.tflite (pronto para mobile)
```

---

## 🏗️ Dependências do Projeto - Visão Detalhada

### Árvore de Dependências

```
app-choraro-que@1.0.0
├── react@18.2.0
├── react-native@0.74.5
│   ├── prop-types
│   ├── flow-parser
│   ├── @react-native/*
│   └── ... (dependencies internas)
│
├── expo@51.0.0
│   ├── expo-av@14.0.0          → Áudio
│   ├── expo-file-system@17.0.0 → Filesystem
│   ├── expo-document-picker@12.0.2
│   ├── expo-linear-gradient@13.0.2
│   ├── @expo/vector-icons
│   └── ... (mais módulos expo)
│
├── react-native-fast-tflite@1.6.1  → TensorFlow Lite
│
├── react-native-gesture-handler@2.16.1
│   └── Detecção de gestos (toque, swipe)
│
├── react-native-reanimated@3.10.1
│   └── Animações otimizadas
│
├── react-native-url-polyfill@3.0.0
│   └── Polyfill para URL API
│
├── graphql@16.0.0
│   └── GraphQL client (opcional/futuro)
│
└── [DevDependencies]
    ├── typescript@5.3.3
    ├── @types/react@18.2.79
    ├── eslint@8.0.0
    ├── babel@7.x
    └── ...
```

---

## 📊 Comparação com Alternativas

### React Native vs Outras Plataformas

| Critério | React Native | Flutter | Native |
|----------|-------------|---------|--------|
| **Linguagem** | JavaScript/TypeScript | Dart | Swift/Java |
| **Código Compartilhado** | ~90% | ~95% | 0% |
| **Performance** | 95% nativa | 95% nativa | 100% |
| **Curva de Aprendizado** | Média | Média | Alta |
| **Ecossistema** | Excelente | Bom | Excelente |
| **Comunidade** | Gigante | Grande | Gigante |
| **Hot Reload** | Sim | Sim | Não |
| **Tempo Development** | Rápido | Rápido | Lento |

**Razão da Escolha**: React Native oferece melhor balance entre produtividade e performance

---

### TensorFlow Lite vs Alternativas

| Critério | TF Lite | ONNX | CoreML | PyTorch |
|----------|--------|------|--------|---------|
| **Tamanho** | Pequeno (~20MB) | Médio | Médio | Grande |
| **Latência** | Excelente | Bom | Excelente | Bom |
| **Suporte Mobile** | Android/iOS | Android/iOS | Apenas iOS | Limitado |
| **Ferramentas** | Excelentes | Boas | Boas | Excelentes |
| **Quantização** | Sim | Sim | Sim | Sim |

**Razão da Escolha**: TF Lite é padrão de fato para mobile ML

---

## 🔄 Fluxo de Deploy

### Desenvolvimento Local
```bash
npm install
npm start                    # Inicia Expo dev server
expo run:android            # Conecta ao device/emulador
```

### Build de Produção

#### Android
```bash
# Opção 1: EAS Build (Recomendado - sem requerer Android Studio)
eas build --platform android
  ↓
APK ou AAB gerado na nuvem
  ↓
Download e publicar na Google Play Store

# Opção 2: Build Local
expo run:android --release
```

#### iOS
```bash
# Opção 1: EAS Build (Recomendado - sem Xcode necessário localmente)
eas build --platform ios
  ↓
IPA gerado na nuvem
  ↓
TestFlight ou App Store

# Opção 2: Build Local (requer macOS + Xcode)
expo run:ios --release
```

#### Web
```bash
expo export --platform web
  ↓
dist/ folder com app estática
  ↓
Deploy em serviço web (Vercel, Netlify, etc)
```

---

## 📈 Tamanho do Bundle

**Estimativas de Tamanho**:

| Componente | Tamanho |
|-----------|---------|
| JavaScript Bundle | ~2-3 MB |
| Assets (imagens, fontes) | ~500 KB |
| Módulos nativos | ~5-10 MB |
| Modelo TFLite | ~1-2 MB |
| Runtime React Native | ~8-12 MB |
| **Total APK** | **~20-30 MB** |
| **Total IPA** | **~30-50 MB** |

---

## ✅ Checklist de Configuração

- [ ] Node.js 16+ instalado
- [ ] npm instalado (`npm --version`)
- [ ] Expo CLI instalado (`npm install -g expo-cli`)
- [ ] Android SDK configurado (para build local Android)
- [ ] Xcode instalado (para build local iOS em macOS)
- [ ] Git configurado
- [ ] `npm install` executado
- [ ] `.env` configurado (se necessário)
- [ ] Permissões de microfone configuradas em app.json

---

**Última Atualização**: Junho 20101  
**Versão**: 1.0.0
