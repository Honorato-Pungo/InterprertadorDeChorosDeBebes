# Guia rápido para entender este projeto

## O que é este projeto?
Este projeto é uma aplicação móvel em React Native/Expo para detectar choro infantil a partir de áudio, usando um modelo TensorFlow Lite executado localmente no dispositivo.

A ideia é simples:
1. O utilizador grava áudio.
2. O app processa esse áudio.
3. Extrai características sonoras (features).
4. Usa um modelo treinado para classificar o som.
5. Mostra o resultado na interface.

## Objetivo principal
A aplicação tenta identificar se o áudio gravado corresponde a uma das classes previstas, como:
- Desconforto
- Dor de Barriga
- Fome
- Sono
- Inválido

## Arquitetura geral
O fluxo principal está dividido em quatro partes:
- Interface: tela e componentes visuais
- Hook de estado: controla gravação, processamento e resultados
- Serviços: áudio, conversão, extração de features e inferência
- Modelo: arquivo TensorFlow Lite usado para classificação

## Como o fluxo funciona
### 1. Interface
A tela principal está em [src/screens/HomeScreen.tsx](src/screens/HomeScreen.tsx).
Ela mostra:
- botão para iniciar/parar gravação
- indicador de estado
- resultado da análise
- mensagens de erro e instruções

### 2. Controle da lógica de deteção
A lógica principal está em [src/hooks/useDeteccaoChoro.ts](src/hooks/useDeteccaoChoro.ts).
Esse hook faz tudo o que a tela precisa:
- inicia a gravação
- para a gravação
- processa o áudio
- executa a inferência
- atualiza o estado da UI

### 3. Serviços de áudio
O serviço de áudio está em [src/services/audioService.ts](src/services/audioService.ts).
Ele é responsável por:
- pedir permissão de microfone
- iniciar gravação
- parar gravação
- obter a duração da gravação

### 4. Conversão e processamento do áudio
Os arquivos de áudio passam por estes serviços:
- [src/services/wavConverter.ts](src/services/wavConverter.ts): converte/valida o áudio para o formato adequado
- [src/services/mfccService.ts](src/services/mfccService.ts): extrai features do áudio, como MFCC, croma, ZCR e RMS
- [src/services/normalizacaoService.ts](src/services/normalizacaoService.ts): normaliza as features antes de entrar no modelo

### 5. Inferência com modelo local
A inferência é feita em [src/services/inferenciaService.ts](src/services/inferenciaService.ts).
Esse serviço:
- carrega o modelo TensorFlow Lite
- valida o número de features
- normaliza os dados
- executa a inferência
- devolve a classe e a probabilidade da previsão

## Estrutura principal das pastas
- [App.tsx](App.tsx): ponto de entrada da aplicação
- [src/screens](src/screens): telas da aplicação
- [src/components](src/components): componentes visuais reutilizáveis
- [src/hooks](src/hooks): lógica de estado e fluxo de negócio
- [src/services](src/services): serviços de áudio, processamento e inferência
- [src/models](src/models): arquivos do modelo e normalizador
- [src/types](src/types): definições de tipos TypeScript

## Tecnologias principais
- React Native
- Expo
- TypeScript
- TensorFlow Lite
- Expo AV
- Expo File System

## Ponto importante do projeto
Este app não depende de um backend para classificar áudio. Todo o processamento acontece localmente no dispositivo.

## Como começar a entender o projeto rapidamente
Se quiser entrar no projeto do jeito mais simples, leia nesta ordem:
1. [App.tsx](App.tsx)
2. [src/screens/HomeScreen.tsx](src/screens/HomeScreen.tsx)
3. [src/hooks/useDeteccaoChoro.ts](src/hooks/useDeteccaoChoro.ts)
4. [src/services/inferenciaService.ts](src/services/inferenciaService.ts)
5. [src/services/mfccService.ts](src/services/mfccService.ts)

## Como executar
No terminal, na raiz do projeto:
- npm install
- npm start

Para Android:
- npm run android

## Resumo em uma frase
Este projeto é um app móvel que grava áudio, transforma esse áudio em features, usa um modelo local para classificar o som e mostra o resultado visualmente ao utilizador.
