# 📚 Documentação de Arquitetura - Índice Completo

> **Sumário Executivo da Documentação de Arquitetura da App "Tá Chorando, O Quê?"**  
> Junho 20101 | Versão 1.0.0

---

## 🎯 Visão Geral Rápida

**O que é?** Uma aplicação mobile para detecção de choro infantil em tempo real  
**Plataformas:** Android, iOS e Web  
**Tecnologia Principal:** React Native + TypeScript + TensorFlow Lite  
**Modelo ML:** Rede neural treinada para classificar áudio (Choro / Não-Choro)  

---

## 📖 Documentos Disponíveis

### 1. 📐 **[ARQUITETURA.md](ARQUITETURA.md)** - Documento Principal
Documentação completa da arquitetura técnica da aplicação.

**Conteúdo:**
- Visão geral e objetivo da aplicação
- Stack tecnológico completo
- Linguagens de programação utilizadas
- Padrões arquiteturais (MVVM + Camadas)
- Pipeline de processamento de áudio e ML
- Estrutura detalhada de componentes React
- 6 serviços principais e suas responsabilidades
- Fluxo de dados end-to-end
- Diagramas de arquitetura em texto
- Dependências principais do projeto
- Configurações importantes (TypeScript, Babel, Metro)
- Requisitos de compilação e deployment
- Padrões de desenvolvimento
- Performance e otimizações
- Segurança e permissões
- Escalabilidade futura

**Ideal para:**
- Desenvolvedores novos no projeto
- Compreensão da arquitetura geral
- Investigação de como o sistema funciona
- Integração de novos recursos

---

### 2. 🛠️ **[FERRAMENTAS_LINGUAGENS.md](FERRAMENTAS_LINGUAGENS.md)** - Guia Técnico
Documentação detalhada sobre todas as ferramentas, linguagens e tecnologias.

**Conteúdo:**
- Sumário executivo com tabelas de versões
- Linguagens de programação (TypeScript, JavaScript, Java, Swift)
- Ferramentas de build (React Native, Expo, Metro, Babel, TypeScript Compiler)
- Gradle (Android build system)
- Xcode (iOS build system)
- npm (Node Package Manager)
- EAS Build (serviço de build em nuvem)
- Stack de Machine Learning (TensorFlow Lite, react-native-fast-tflite, Python)
- Dependências do projeto com árvore de dependências
- Comparações com alternativas (Flutter, Native, etc)
- Fluxo completo de deploy (Android, iOS, Web)
- Estimativas de tamanho de bundle
- Checklist de configuração

**Ideal para:**
- Configuração de ambiente de desenvolvimento
- Entendimento das ferramentas utilizadas
- Troubleshooting de build e deployment
- Comparação com outras tecnologias
- Estimativas de tamanho e performance

---

### 3. 📊 **[DIAGRAMAS_VISUAIS.md](DIAGRAMAS_VISUAIS.md)** - Visualizações
Diagramas e fluxogramas usando Mermaid para visualização da arquitetura.

**Conteúdo:**
- Arquitetura geral (diagrama de camadas)
- Fluxo de dados (sequence diagram)
- Estrutura de componentes (árvore de componentes)
- Pipeline de ML (fluxo de processamento)
- Ciclo de vida da aplicação (state diagram)
- Estados do hook useDeteccaoChoro
- Árvore de dependências
- Fluxo de build Android
- Fluxo de build iOS
- Estrutura de diretórios
- Ciclo de release
- Matrix de tecnologias por camada

**Ideal para:**
- Visualização rápida da arquitetura
- Entendimento de fluxos
- Apresentações e documentação visual
- Identificar relacionamentos entre componentes

---

## 🗺️ Mapa de Navegação por Tópico

### Para Desenvolvedores

| Objetivo | Ler | Depois Consultar |
|----------|-----|------------------|
| Entender a arquitetura geral | ARQUITETURA.md | DIAGRAMAS_VISUAIS.md |
| Configurar ambiente local | FERRAMENTAS_LINGUAGENS.md#checklist-de-configuração | SETUP.md |
| Entender pipeline de ML | ARQUITETURA.md#pipeline-de-processamento | PIPELINE.md |
| Adicionar novo componente | ARQUITETURA.md#estrutura-de-componentes | CONTRIBUINDO.md |
| Fazer build para production | FERRAMENTAS_LINGUAGENS.md#fluxo-de-deploy | - |
| Debugar problema em AudioService | ARQUITETURA.md#1-audioservice | audioService.ts |
| Otimizar performance | ARQUITETURA.md#performance-e-otimizações | FERRAMENTAS_LINGUAGENS.md#performance |

### Para Project Managers

| Necessidade | Documento | Seção |
|-------------|-----------|-------|
| Visão geral técnica | ARQUITETURA.md | Visão Geral + Stack |
| Tecnologias utilizadas | FERRAMENTAS_LINGUAGENS.md | Sumário Executivo |
| Tempo de desenvolvimento | FERRAMENTAS_LINGUAGENS.md | React Native vs Alternativas |
| Escalabilidade | ARQUITETURA.md | Escalabilidade Futura |
| Risk assessment | ARQUITETURA.md | Segurança + Dependências |

### Para Arquitetos

| Questão | Documento |
|---------|-----------|
| Como é a arquitetura em camadas? | ARQUITETURA.md#arquitetura-da-aplicação |
| Quais padrões de design foram usados? | ARQUITETURA.md#padrões-de-desenvolvimento |
| Como o pipeline ML funciona? | ARQUITETURA.md#pipeline-de-processamento |
| Qual é a estrutura de dependências? | FERRAMENTAS_LINGUAGENS.md#dependências-do-projeto |
| Como escalar a arquitetura? | ARQUITETURA.md#escalabilidade-futura |

---

## 🔄 Fluxo Típico de Leitura

### 1️⃣ Primeiro Contato (30 min)
```
ARQUITETURA.md
├─ Visão Geral
├─ Stack Tecnológico
└─ Arquitetura da Aplicação (diagrama)
    ↓
DIAGRAMAS_VISUAIS.md
└─ Arquitetura Geral (primeiro diagrama)
```

### 2️⃣ Entendimento Técnico (1 hora)
```
ARQUITETURA.md
├─ Pipeline de Processamento
├─ Estrutura de Componentes
└─ Estrutura de Serviços
    ↓
DIAGRAMAS_VISUAIS.md
├─ Fluxo de Dados
└─ Pipeline de ML
```

### 3️⃣ Setup e Desenvolvimento (1-2 horas)
```
FERRAMENTAS_LINGUAGENS.md
├─ Linguagens de Programação
├─ Ferramentas de Build
└─ Checklist de Configuração
    ↓
SETUP.md (arquivo existente)
└─ Instruções de ambiente
```

### 4️⃣ Integração (2-4 horas)
```
ARQUITETURA.md
├─ Fluxo de Dados
├─ Padrões de Desenvolvimento
└─ Estrutura de Serviços
    ↓
CONTRIBUTING.md (arquivo existente)
└─ Guia de contribuição
```

---

## 🎓 Estudos de Caso

### Use Case 1: "Quero Adicionar um Novo Serviço"

1. Leia [Estrutura de Serviços](ARQUITETURA.md#estrutura-de-serviços)
2. Consulte exemplo em [AudioService](ARQUITETURA.md#1-audioservice)
3. Veja padrão em [Padrões de Desenvolvimento](ARQUITETURA.md#padrões-de-desenvolvimento)
4. Implemente seguindo convenções
5. Integre ao hook em [Fluxo de Dados](ARQUITETURA.md#fluxo-de-dados)

---

### Use Case 2: "Como Melhorar Performance?"

1. Verifique [Otimizações Implementadas](ARQUITETURA.md#otimizações-implementadas)
2. Consulte [Métricas de Performance](ARQUITETURA.md#métricas-de-performance)
3. Veja gargalos em [Pipeline de ML](DIAGRAMAS_VISUAIS.md#pipeline-de-ml)
4. Implemente otimizações em área específica

---

### Use Case 3: "Qual Tecnologia Usar?"

1. Consulte [Comparação com Alternativas](FERRAMENTAS_LINGUAGENS.md#comparação-com-alternativas)
2. Veja stack atual em [Stack Tecnológico](ARQUITETURA.md#stack-tecnológico)
3. Compare performance vs produtividade
4. Documente decisão

---

### Use Case 4: "Como Fazer Deploy?"

1. Leia [Requisitos de Compilação](ARQUITETURA.md#requisitos-de-compilação-e-deployment)
2. Siga [Fluxo de Deploy](FERRAMENTAS_LINGUAGENS.md#fluxo-de-deploy)
3. Use checklist em [Checklist de Configuração](FERRAMENTAS_LINGUAGENS.md#checklist-de-configuração)
4. Execute commands específicos por plataforma

---

## 📊 Estatísticas do Projeto

| Métrica | Valor |
|---------|-------|
| **Linguagem Principal** | TypeScript |
| **Framework** | React Native 0.74.5 |
| **Componentes React** | 4 principais |
| **Serviços** | 6 (Audio, WAV, MFCC, Normalizacao, Inferencia, Validation) |
| **Custom Hooks** | 1 principal (useDeteccaoChoro) |
| **Arquivos TypeScript** | ~15+ |
| **Linhas de Código** | ~3000-5000 |
| **Dependências npm** | ~30+ |
| **Suporta Plataformas** | Android, iOS, Web |
| **Modelo ML** | 1 TFLite (.tflite) |
| **Tempo de Processamento** | ~5.3-5.5 segundos |
| **Tamanho APK** | ~20-30 MB |
| **Tamanho IPA** | ~30-50 MB |

---

## 🔗 Relacionamentos Entre Documentos

```
ARQUITETURA.md (Principal)
    ├─ Referencia → FERRAMENTAS_LINGUAGENS.md (Detalhes técnicos)
    ├─ Referencia → DIAGRAMAS_VISUAIS.md (Visualizações)
    ├─ Referencia → PIPELINE.md (Pipeline ML específico)
    ├─ Referencia → SETUP.md (Configuração)
    └─ Referencia → CONTRIBUTING.md (Contribuição)

FERRAMENTAS_LINGUAGENS.md (Ferramentas)
    ├─ Complementa → ARQUITETURA.md
    ├─ Referencia → DIAGRAMAS_VISUAIS.md (Fluxo de build)
    └─ Necessario para → SETUP.md

DIAGRAMAS_VISUAIS.md (Visualizações)
    ├─ Expande → ARQUITETURA.md (com diagramas)
    ├─ Expande → FERRAMENTAS_LINGUAGENS.md
    └─ Referenciado por → PIPELINE.md

PIPELINE.md (Detalhes ML)
    ├─ Detalha → ARQUITETURA.md#pipeline-de-processamento
    └─ Usa conceitos de → FERRAMENTAS_LINGUAGENS.md#stack-de-machine-learning
```

---

## ✅ Checklist de Compreensão

Para validar seu entendimento da arquitetura, você consegue responder:

- [ ] Qual é o stack tecnológico principal?
- [ ] Quais são os 6 serviços principais?
- [ ] Como funciona o pipeline de ML?
- [ ] Qual é a duração ideal de gravação?
- [ ] Quantos features (MFCC) são extraídos?
- [ ] Qual modelo de ML é utilizado?
- [ ] Como os componentes se comunicam?
- [ ] Qual é o padrão arquitetural (MVVM)?
- [ ] Como fazer deploy no Android?
- [ ] Como fazer deploy no iOS?
- [ ] Qual é o tamanho esperado do APK?
- [ ] Quais permissões são necessárias?

---

## 🔍 Busca Rápida

### Por Tecnologia
- **React/React Native** → [ARQUITETURA.md#stack-tecnológico](ARQUITETURA.md#stack-tecnológico)
- **TypeScript** → [FERRAMENTAS_LINGUAGENS.md#1-typescript](FERRAMENTAS_LINGUAGENS.md#1-typescript)
- **TensorFlow Lite** → [FERRAMENTAS_LINGUAGENS.md#1-tensorflow-lite](FERRAMENTAS_LINGUAGENS.md#1-tensorflow-lite)
- **Expo** → [FERRAMENTAS_LINGUAGENS.md#2-expo](FERRAMENTAS_LINGUAGENS.md#2-expo)
- **Android/Gradle** → [FERRAMENTAS_LINGUAGENS.md#7-gradle-android-build-system](FERRAMENTAS_LINGUAGENS.md#7-gradle-android-build-system)

### Por Componente
- **HomeScreen** → [ARQUITETURA.md#homescreen-tsx](ARQUITETURA.md#homescreen-tsx)
- **BotaoMonitoramento** → [ARQUITETURA.md#2-botaomonitoramento-tsx](ARQUITETURA.md#2-botaomonitoramento-tsx)
- **useDeteccaoChoro** → [ARQUITETURA.md#hook-detecção-de-choro](ARQUITETURA.md#hook-detecção-de-choro)
- **AudioService** → [ARQUITETURA.md#1-audioservice](ARQUITETURA.md#1-audioservice)

### Por Tópico
- **Pipeline** → [ARQUITETURA.md#pipeline-de-processamento](ARQUITETURA.md#pipeline-de-processamento)
- **Fluxo de Dados** → [DIAGRAMAS_VISUAIS.md#fluxo-de-dados](DIAGRAMAS_VISUAIS.md#fluxo-de-dados)
- **Deploy** → [FERRAMENTAS_LINGUAGENS.md#fluxo-de-deploy](FERRAMENTAS_LINGUAGENS.md#fluxo-de-deploy)
- **Performance** → [ARQUITETURA.md#performance-e-otimizações](ARQUITETURA.md#performance-e-otimizações)

---

## 📞 Referências Externas

### Documentação Oficial
- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [TypeScript Docs](https://www.typescriptlang.org/docs/)
- [TensorFlow Lite Docs](https://www.tensorflow.org/lite)

### Arquivos Internos
- [README.md](README.md) - Descrição geral do projeto
- [QUICKSTART.md](QUICKSTART.md) - Início rápido
- [SETUP.md](SETUP.md) - Configuração de desenvolvimento
- [PIPELINE.md](PIPELINE.md) - Documentação do pipeline ML
- [CONTRIBUTING.md](CONTRIBUTING.md) - Guia de contribuição
- [CHANGELOG.md](CHANGELOG.md) - Histórico de mudanças

---

## 📝 Notas Importantes

### ⚠️ Pontos Críticos
1. **Duração de Gravação**: Deve ser ~5 segundos (modelo treinado assim)
2. **Taxa de Amostragem**: 16kHz, mono, 16-bit PCM
3. **Features MFCC**: Exatamente 101 valores (40 médias MFCC + 40 desvios MFCC + 12 chroma + 7 contrastes espectrais + ZCR + RMS deltas)
4. **Threshold**: Probabilidade > 0.5 = choro detectado
5. **Modelo ML**: Pré-treinado, não retrainable em device

### 💡 Dicas
1. TypeScript + ESLint = código mais seguro
2. Expo = deployment mais rápido
3. EAS Build = sem necessidade de local build setup
4. TFLite = inferência rápida sem internet
5. Custom Hook = lógica reutilizável

### 🔮 Futuro
- Backend para sincronização de dados
- Múltiplos modelos de classificação
- Análise histórica e gráficos
- Notificações push
- Export de relatórios

---

## 🎯 Próximos Passos

### Após ler esta documentação:
1. ✅ Compreender arquitetura geral
2. ✅ Configurar ambiente de desenvolvimento ([SETUP.md](SETUP.md))
3. ✅ Executar a app localmente
4. ✅ Explorar código em IDE
5. ✅ Contribuir com melhorias ([CONTRIBUTING.md](CONTRIBUTING.md))

---

## 📋 Sumário dos Documentos

| Documento | Tamanho | Público | Tempo de Leitura |
|-----------|---------|---------|------------------|
| ARQUITETURA.md | Grande | Desenvolvedores | 45-60 min |
| FERRAMENTAS_LINGUAGENS.md | Médio | Tech Leads | 30-45 min |
| DIAGRAMAS_VISUAIS.md | Médio | Arquitetos | 20-30 min |
| README.md | Pequeno | Todos | 10-15 min |
| SETUP.md | Pequeno | Devs iniciantes | 15-30 min |
| PIPELINE.md | Médio | ML Engineers | 30-45 min |

**Tempo Total de Leitura Completa**: ~2-3 horas

---

## 🏆 Conclusão

Esta documentação fornece uma visão completa da arquitetura, ferramentas e tecnologias utilizadas na aplicação "Tá Chorando, O Quê?". 

Comece por [ARQUITETURA.md](ARQUITETURA.md) para uma visão geral, consulte [DIAGRAMAS_VISUAIS.md](DIAGRAMAS_VISUAIS.md) para visualizações e [FERRAMENTAS_LINGUAGENS.md](FERRAMENTAS_LINGUAGENS.md) para detalhes técnicos.

**Status**: ✅ Documentação Completa e Atualizada  
**Versão**: 1.0.0  
**Última Atualização**: Junho 20101

---

**Dúvidas? Leia os documentos acima ou consulte [CONTRIBUTING.md](CONTRIBUTING.md) para como contribuir.**
