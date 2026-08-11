# 📚 Exemplos de Uso

Este documento fornece exemplos práticos de como usar o aplicativo e integrar seus serviços.

## 🎯 Uso Básico da Aplicação

### 1. Inicializar o Hook de Detecção

```typescript
import { useDeteccaoChoro } from '@hooks/useDeteccaoChoro';

function MeuComponente() {
  const {
    isMonitoring,
    isProcessing,
    resultado,
    error,
    startMonitoring,
    stopMonitoring,
  } = useDeteccaoChoro();

  return (
    <View>
      <Button
        title={isMonitoring ? 'Parar' : 'Iniciar'}
        onPress={isMonitoring ? stopMonitoring : startMonitoring}
      />
    </View>
  );
}
```

## 🔧 Uso Avançado dos Serviços

### 2. Usar AudioService Diretamente

```typescript
import audioService from '@services/audioService';

// Inicializar
await audioService.initialize();

// Iniciar gravação
const uri = await audioService.startRecording();

// Fazer algo...

// Parar gravação
const recording = await audioService.stopRecording();
console.log(`Gravado em: ${recording.uri}`);
console.log(`Duração: ${recording.duration}s`);

// Limpar
await audioService.cleanup();
```

### 3. Converter Áudio para WAV

```typescript
import wavConverter from '@services/wavConverter';

// Converter qualquer áudio para WAV
const audioUri = 'file:///path/to/audio.m4a';
const wavUri = await wavConverter.convertToWav(audioUri);

// Extrair dados de áudio
const audioData = await wavConverter.extractAudioData(wavUri);
console.log(`Amostras extraídas: ${audioData.length}`);
```

### 4. Extrair Características MFCC

```typescript
import mfccService from '@services/mfccService';

// audioData é um Float32Array com valores entre -1 e 1
const mfcc = mfccService.extractMFCC(audioData);

console.log('MFCC Médias:', mfcc.means);        // 13 valores
console.log('MFCC Desvios:', mfcc.stds);        // 13 valores
console.log('MFCC Combinado:', mfcc.combined);  // 101 valores
```

### 5. Normalizar Características

```typescript
import normalizacaoService from '@services/normalizacaoService';

// Carregar normalizador (feito uma única vez)
await normalizacaoService.carregarNormalizador();

// Normalizar características
const mfccCombinado = [/* 101 valores */];
const normalized = normalizacaoService.normalizar(mfccCombinado);

console.log('Características normalizadas:', normalized);
```

### 6. Executar Inferência

```typescript
import inferenciaService from '@services/inferenciaService';

// Carregar modelo (feito uma única vez)
await inferenciaService.carregarModelo();

// Executar inferência
const normalized = [/* 101 valores normalizados */];
const resultado = await inferenciaService.executarInferencia(normalized);

console.log(`Classe: ${resultado.classe}`);
console.log(`Probabilidade: ${resultado.probabilidadeChoro.toFixed(2)}%`);
console.log(`Confiança: ${(resultado.confianca * 100).toFixed(2)}%`);
```

## 🔗 Pipeline Completo Manual

Se você quiser usar todos os serviços manualmente:

```typescript
import audioService from '@services/audioService';
import wavConverter from '@services/wavConverter';
import mfccService from '@services/mfccService';
import normalizacaoService from '@services/normalizacaoService';
import inferenciaService from '@services/inferenciaService';

async function analisarChoro() {
  try {
    // 1. Inicializar serviços
    await audioService.initialize();
    await normalizacaoService.carregarNormalizador();
    await inferenciaService.carregarModelo();

    // 2. Capturar áudio
    const uri = await audioService.startRecording();
    // Esperar 5 segundos...
    const recording = await audioService.stopRecording();

    // 3. Converter para WAV
    const wavUri = await wavConverter.convertToWav(recording.uri);

    // 4. Extrair dados de áudio
    const audioData = await wavConverter.extractAudioData(wavUri);

    // 5. Extrair MFCC
    const mfcc = mfccService.extractMFCC(audioData);

    // 6. Normalizar
    const normalized = normalizacaoService.normalizar(mfcc.combined);

    // 7. Executar inferência
    const resultado = await inferenciaService.executarInferencia(normalized);

    // 8. Usar resultado
    console.log('Resultado:', resultado);

    return resultado;
  } catch (error) {
    console.error('Erro:', error);
  } finally {
    await audioService.cleanup();
  }
}
```

## 🎨 Usar Componentes

### 7. Componente de Botão

```typescript
import { BotaoMonitoramento } from '@components/BotaoMonitoramento';

<BotaoMonitoramento
  isMonitoring={isMonitoring}
  isLoading={isProcessing}
  onPressStart={handleStart}
  onPressStop={handleStop}
  disabled={false}
/>
```

### 8. Indicador de Estado

```typescript
import { IndicadorEstado } from '@components/IndicadorEstado';

<IndicadorEstado
  classe={resultado?.classe}
  probabilidade={resultado?.probabilidadeChoro}
  isMonitoring={isMonitoring}
  status={status}
/>
```

### 9. Resultado Detalhado

```typescript
import { ResultadoDeteccao } from '@components/ResultadoDeteccao';

<ResultadoDeteccao
  resultado={resultado}
  isVisible={showResult}
/>
```

## 🧪 Testes

### 10. Testar Serviço de Áudio

```typescript
import audioService from '@services/audioService';

async function testarAudio() {
  await audioService.initialize();
  
  const uri = await audioService.startRecording();
  console.log('Gravando em:', uri);
  
  // Esperar 3 segundos
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  const recording = await audioService.stopRecording();
  console.log('Duração:', recording.duration, 'segundos');
  
  await audioService.cleanup();
}
```

### 11. Testar MFCC

```typescript
import mfccService from '@services/mfccService';

async function testarMFCC() {
  // Criar áudio fake (para teste)
  const fakeAudio = new Float32Array(16000 * 5); // 5 segundos @ 16kHz
  for (let i = 0; i < fakeAudio.length; i++) {
    fakeAudio[i] = Math.random() * 2 - 1; // Valores entre -1 e 1
  }

  const mfcc = mfccService.extractMFCC(fakeAudio);
  
  console.log('MFCC Length:', mfcc.combined.length); // Deve ser 101
  console.log('Todas as características válidas:', 
    mfcc.combined.every(v => !isNaN(v) && isFinite(v))
  );
}
```

## 📊 Monitoramento Contínuo

### 12. Detectar Choro Continuamente

```typescript
async function monitorarContinuamente() {
  const { startMonitoring, stopMonitoring } = useDeteccaoChoro();

  // Iniciar
  await startMonitoring();

  // Após 5 segundos, parar automaticamente
  setTimeout(async () => {
    await stopMonitoring();
  }, 5000);
}
```

## 🔍 Debug e Logging

### 13. Ativar Logs Detalhados

```typescript
// Em helpers.ts já está implementado:
import { logger } from '@utils/helpers';

logger.log('MeuModulo', 'Mensagem de debug', { dados: 123 });
logger.error('MeuModulo', 'Algo deu errado', erro);
logger.warn('MeuModulo', 'Aviso importante');
logger.info('MeuModulo', 'Informação útil');
```

## 🚀 Integração com Redux (Opcional)

Se você quiser usar Redux para gerenciar estado:

```typescript
// store/slices/audioSlice.ts
import { createSlice } from '@reduxjs/toolkit';

const audioSlice = createSlice({
  name: 'audio',
  initialState: {
    isMonitoring: false,
    resultado: null,
  },
  reducers: {
    setMonitoring: (state, action) => {
      state.isMonitoring = action.payload;
    },
    setResultado: (state, action) => {
      state.resultado = action.payload;
    },
  },
});

export const { setMonitoring, setResultado } = audioSlice.actions;
export default audioSlice.reducer;
```

---

**Agora você está pronto para usar e integrar o aplicativo de detecção de choro! 🎉**
