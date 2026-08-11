# Estrutura do Projeto

```
APPTaChorarOQue/
├── src/
│   ├── screens/
│   │   └── HomeScreen.tsx                 # Tela principal do aplicativo
│   │
│   ├── components/
│   │   ├── BotaoMonitoramento.tsx         # Botão para iniciar/parar
│   │   ├── IndicadorEstado.tsx            # Indicador visual de estado
│   │   └── ResultadoDeteccao.tsx          # Exibição de resultados
│   │
│   ├── services/
│   │   ├── audioService.ts                # Captura de áudio
│   │   ├── wavConverter.ts                # Conversão para WAV
│   │   ├── mfccService.ts                 # Extração de MFCC
│   │   ├── normalizacaoService.ts         # Normalização StandardScaler
│   │   └── inferenciaService.ts           # Inferência TensorFlow Lite
│   │
│   ├── hooks/
│   │   └── useDeteccaoChoro.ts            # Hook principal do pipeline
│   │
│   ├── models/
│   │   ├── modelo_choro.tflite            # Modelo ML (adicionar)
│   │   └── media.json e desvio.json              # Parâmetros de normalização
│   │
│   ├── types/
│   │   └── index.ts                       # Definições de tipos TypeScript
│   │
│   └── utils/
│       └── helpers.ts                     # Funções auxiliares
│
├── assets/
│   └── (ícones, imagens, etc.)
│
├── App.tsx                                 # Entrada da aplicação
├── app.json                                # Configuração do Expo
├── babel.config.js                         # Configuração Babel
├── tsconfig.json                           # Configuração TypeScript
├── tsconfig.app.json                       # TypeScript da aplicação
├── metro.config.js                         # Configuração Metro
├── .eslintrc.json                          # Linting
├── .prettierrc                             # Formatação de código
├── .gitignore                              # Ignorar arquivos
├── package.json                            # Dependências do projeto
│
├── README.md                               # Documentação principal
├── QUICKSTART.md                           # Guia de início rápido
├── SETUP.md                                # Guia de configuração
├── PIPELINE.md                             # Documentação do pipeline
├── EXAMPLES.md                             # Exemplos de código
├── PROJECT.md                              # Descrição do projeto
├── CONTRIBUTING.md                         # Guia de contribuição
├── CHANGELOG.md                            # Histórico de mudanças
├── LICENSE                                 # Licença MIT
└── STRUCTURE.md                            # Este arquivo

```

## 📁 Descrição dos Diretórios

### `src/screens/`
Contém as telas da aplicação. Atualmente tem apenas `HomeScreen.tsx` que é a tela principal.

### `src/components/`
Componentes React Native reutilizáveis:
- **BotaoMonitoramento**: Botão para controlar gravação
- **IndicadorEstado**: Exibe status visual
- **ResultadoDeteccao**: Mostra resultado detalhado

### `src/services/`
Serviços que orquestram o processamento:
- **audioService**: Captura áudio do microfone
- **wavConverter**: Converte para formato WAV
- **mfccService**: Extrai características MFCC
- **normalizacaoService**: Normaliza dados
- **inferenciaService**: Executa modelo TensorFlow

### `src/hooks/`
Custom hooks React:
- **useDeteccaoChoro**: Orquestra todo o pipeline de detecção

### `src/models/`
Arquivos do modelo de ML:
- **modelo_choro.tflite**: Arquivo do modelo (adicione aqui)
- **media.json e desvio.json**: Parâmetros de normalização (adicione aqui)

### `src/types/`
Definições de tipos TypeScript compartilhados

### `src/utils/`
Funções auxiliares e utilitários

### `assets/`
Recursos visuais (ícones, imagens, etc.)

## 📊 Tamanho do Projeto

- **Arquivos Criados**: 25+
- **Linhas de Código**: ~3000+
- **Documentação**: 8 arquivos
- **Componentes**: 3
- **Serviços**: 5
- **Configurações**: 6 arquivos

## 🔄 Fluxo de Dependências

```
App.tsx
  └── HomeScreen.tsx
      ├── useDeteccaoChoro (Hook)
      │   ├── audioService
      │   ├── wavConverter
      │   ├── mfccService
      │   ├── normalizacaoService
      │   └── inferenciaService
      │
      └── Componentes
          ├── BotaoMonitoramento
          ├── IndicadorEstado
          └── ResultadoDeteccao
```

## 📦 Dependências Principais

```json
{
  "expo": "^51.0.0",
  "expo-audio": "^14.0.0",
  "expo-file-system": "^16.0.0",
  "expo-linear-gradient": "^13.0.0",
  "react": "^18.2.0",
  "react-native": "^0.73.0",
  "tensorflow-lite-react-native": "^0.0.1"
}
```

## 🎯 Próximos Passos

1. **Adicionar Modelo**
   - Copie `modelo_choro.tflite` para `src/models/`

2. **Adicionar Normalizador**
   - Copie `media.json e desvio.json` para `src/models/`

3. **Instalar Dependências**
   ```bash
   npm install
   ```

4. **Executar**
   ```bash
   npm start
   ```

5. **Testar**
   - Escaneie o QR Code com Expo Go

## 📚 Documentação Relacionada

- [README.md](README.md) - Guia completo
- [QUICKSTART.md](QUICKSTART.md) - Início rápido em 5 minutos
- [SETUP.md](SETUP.md) - Configuração detalhada
- [PIPELINE.md](PIPELINE.md) - Como funciona internamente
- [EXAMPLES.md](EXAMPLES.md) - Exemplos de código
- [PROJECT.md](PROJECT.md) - Descrição do projeto

---

**Estrutura criada para facilitar manutenção e expansão! 🚀**
