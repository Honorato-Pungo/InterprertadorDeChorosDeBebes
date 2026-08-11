# Documentação da aplicação SICCI

## 1. O que é esta aplicação?
Esta aplicação é um projeto mobile em React Native com Expo para detetar choro infantil através de áudio.

O fluxo principal é este:
1. O utilizador grava ou carrega um áudio.
2. O app processa esse áudio.
3. Extrai características do som (features).
4. Usa um modelo TensorFlow Lite para classificar o som.
5. Mostra o resultado na interface.

A ideia central é fazer a classificação localmente no dispositivo, sem depender de um servidor.

---

## 2. Como funciona a aplicação?
### Fluxo geral
- A aplicação inicia na tela principal.
- O utilizador pode iniciar a gravação de áudio.
- Quando a gravação termina, o áudio é processado.
- O áudio é convertido para um formato adequado.
- São extraídas features para representar o som.
- Essas features são normalizadas.
- O modelo TFLite faz a inferência.
- O resultado é mostrado na tela.

### Fluxo técnico resumido
- Gravação de áudio → [src/services/audioService.ts](../src/services/audioService.ts)
- Conversão/validação do áudio → [src/services/wavConverter.ts](../src/services/wavConverter.ts)
- Extração de features → [src/services/mfccService.ts](../src/services/mfccService.ts)
- Normalização das features → [src/services/normalizacaoService.ts](../src/services/normalizacaoService.ts)
- Inferência com o modelo → [src/services/inferenciaService.ts](../src/services/inferenciaService.ts)
- Interface e estado da aplicação → [src/hooks/useDeteccaoChoro.ts](../src/hooks/useDeteccaoChoro.ts)

---

## 3. Estrutura de pastas e o que cada uma faz

### Pasta raiz
- [App.tsx](../App.tsx): ponto de entrada da aplicação.
- [package.json](../package.json): define as dependências e scripts.
- [app.json](../app.json): configuração do Expo/React Native.
- [babel.config.js](../babel.config.js): configuração do Babel.
- [tsconfig.json](../tsconfig.json): configuração do TypeScript.
- [android/](../android): projeto nativo Android gerado pelo Expo/React Native.

### Pasta src/
É onde está a maior parte da lógica da aplicação.

#### src/screens/
Contém as telas da aplicação.
- [src/screens/HomeScreen.tsx](../src/screens/HomeScreen.tsx): tela principal, onde o utilizador interage com a aplicação.

#### src/components/
Contém componentes reutilizáveis da interface.
- [src/components/BotaoMonitoramento.tsx](../src/components/BotaoMonitoramento.tsx): botão para iniciar/parar gravação.
- [src/components/IndicadorEstado.tsx](../src/components/IndicadorEstado.tsx): mostra o estado atual da análise.
- [src/components/ResultadoDeteccao.tsx](../src/components/ResultadoDeteccao.tsx): mostra o resultado da classificação.

#### src/hooks/
Contém lógica de estado e fluxo de negócio.
- [src/hooks/useDeteccaoChoro.ts](../src/hooks/useDeteccaoChoro.ts): hook principal que controla gravação, processamento, inferência e atualização da UI.

#### src/services/
Contém os serviços da aplicação.
- [src/services/audioService.ts](../src/services/audioService.ts): gere a gravação de áudio e permissões.
- [src/services/wavConverter.ts](../src/services/wavConverter.ts): converte e prepara o áudio para processamento.
- [src/services/mfccService.ts](../src/services/mfccService.ts): extrai características do áudio.
- [src/services/normalizacaoService.ts](../src/services/normalizacaoService.ts): normaliza as features antes da inferência.
- [src/services/inferenciaService.ts](../src/services/inferenciaService.ts): carrega o modelo e executa a classificação.
- [src/services/audioValidationService.ts](../src/services/audioValidationService.ts): valida o áudio antes do processamento.
- [src/services/testComparativeService.ts](../src/services/testComparativeService.ts): provavelmente usado para testes comparativos.

#### src/models/
Contém o modelo e os ficheiros auxiliares usados na inferência.
- [src/models/modelo_choro.tflite](../src/models/modelo_choro.tflite): modelo TensorFlow Lite usado para classificar o áudio.
- [src/models/media.json e desvio.json](../src/models/media.json e desvio.json): parâmetros usados para normalizar as features antes da inferência.

#### src/types/
Contém os tipos TypeScript usados no projeto.
- [src/types/index.ts](../src/types/index.ts): definições de tipos principais.
- [src/types/assets.d.ts](../src/types/assets.d.ts): declaração de tipos para assets.

#### src/utils/
Contém funções auxiliares.
- [src/utils/helpers.ts](../src/utils/helpers.ts): funções utilitárias gerais.

#### src/examples/
Contém exemplos de uso e testes comparativos.
- [src/examples/testComparativeExamples.ts](../src/examples/testComparativeExamples.ts): exemplos usados para comparação de resultados.

---

## 4. Onde está o modelo?
O modelo está aqui:
- [src/models/modelo_choro.tflite](../src/models/modelo_choro.tflite)

Este é o ficheiro principal da inteligência da aplicação. Ele é um modelo TensorFlow Lite, ou seja, um modelo treinado para fazer classificação a partir das features de áudio.

### Como o projeto encontra o modelo?
O modelo é carregado no serviço de inferência:
- [src/services/inferenciaService.ts](../src/services/inferenciaService.ts)

Nesse ficheiro, o projeto importa o modelo com:
- import modeloChoro from '../models/modelo_choro.tflite';

Ou seja, o diretório onde o modelo está localizado é:
- [src/models](../src/models)

### Diretório exato do modelo
- C:\Users\Honorato Pungo\Desktop\APPTaChorarOQue\src\models\modelo_choro.tflite

---

## 5. O que cada ficheiro importante faz?

### App.tsx
É o ponto de entrada da aplicação. Ele inicia a tela principal.

### src/screens/HomeScreen.tsx
É a tela principal do utilizador. Mostra o estado da gravação, o botão de início/paragem, os resultados e mensagens de erro.

### src/hooks/useDeteccaoChoro.ts
É o coração da lógica da aplicação. Coordena:
- início e fim da gravação
- processamento do áudio
- inferência
- atualização do estado visual

### src/services/audioService.ts
Responsável pela gravação de áudio e permissões de microfone.

### src/services/wavConverter.ts
Responsável por preparar o áudio para processamento, incluindo leitura do ficheiro e conversão para um formato utilizável.

### src/services/mfccService.ts
Extrai features do áudio, como:
- MFCC
- croma
- contraste espectral
- ZCR
- RMS

Essas features são a representação numérica do som que o modelo recebe.

### src/services/normalizacaoService.ts
Normaliza as features para que tenham uma escala adequada antes de serem usadas pelo modelo.

### src/services/inferenciaService.ts
Carrega o modelo TFLite, valida as features e executa a classificação. Este é o serviço mais importante para a parte de inteligência artificial do projeto.

### src/components/*
São componentes visuais da interface. Servem para organizar a UI e separar a lógica da apresentação.

---

## 6. Componentes utilizados
Os principais componentes usados na interface são:
- Botão de monitoramento
- Indicador de estado
- Resultado da deteção

Esses componentes ajudam a tornar a interface mais organizada e reutilizável.

---

## 7. Como explicar o código da aplicação?
Se quiser explicar o código a alguém, pode usar esta estrutura:
1. A aplicação é uma app mobile de deteção de choro infantil.
2. A tela principal recebe o fluxo da interação do utilizador.
3. O hook controla o ciclo de vida da gravação e da análise.
4. Os serviços tratam da parte técnica: áudio, features e modelo.
5. O modelo é carregado e usado para fazer a inferência.
6. O resultado é mostrado ao utilizador.

---

## 8. Resumo simples
Em resumo:
- A interface é a tela principal.
- O hook coordena o processo.
- Os serviços processam o áudio.
- O modelo está em [src/models/modelo_choro.tflite](../src/models/modelo_choro.tflite).
- O normalizador está em [src/models/media.json e desvio.json](../src/models/media.json e desvio.json).

---

## 9. Resposta curta para recordar
O modelo está na pasta:
- [src/models](../src/models)

E o ficheiro exato é:
- [src/models/modelo_choro.tflite](../src/models/modelo_choro.tflite)

Se quiser, posso também criar uma versão desta documentação em formato mais visual, tipo mapa mental ou esquema de fluxo com setas.