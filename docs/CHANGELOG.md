# 📋 Changelog

Todas as alterações notáveis neste projeto serão documentadas neste arquivo.

## [1.0.0] - 2024

### Adicionado
- ✅ Captura de áudio em tempo real com Expo Audio
- ✅ Conversão obrigatória para formato WAV
- ✅ Extração de características MFCC (13 coeficientes)
- ✅ Cálculo de média e desvio padrão (101 características)
- ✅ Normalização StandardScaler com parâmetros pré-treinados
- ✅ Inferência com TensorFlow Lite
- ✅ Interface React Native moderna
- ✅ Indicador visual de estado (idle, recording, processing, alert)
- ✅ Exibição detalhada de resultados
- ✅ Suporte offline completo
- ✅ Documentação completa
- ✅ TypeScript com tipos fortemente tipados
- ✅ Hook personalizado `useDeteccaoChoro`
- ✅ Tratamento robusto de erros
- ✅ Sistema de logs de debug

### Componentes
- `BotaoMonitoramento` - Controle de gravação
- `IndicadorEstado` - Status visual
- `ResultadoDeteccao` - Exibição de resultados

### Serviços
- `audioService` - Captura e gerenciamento de áudio
- `wavConverter` - Conversão para WAV
- `mfccService` - Extração de características
- `normalizacaoService` - Normalização de dados
- `inferenciaService` - Execução do modelo

### Arquivos
- `App.tsx` - Ponto de entrada
- `HomeScreen.tsx` - Tela principal
- `useDeteccaoChoro.ts` - Hook do pipeline
- `helpers.ts` - Utilitários e funções auxiliares
- `types/index.ts` - Definições de tipos TypeScript
- `babel.config.js` - Configuração Babel com path aliases
- `tsconfig.json` - Configuração TypeScript
- `package.json` - Dependências do projeto
- `app.json` - Configurações do Expo

### Documentação
- `README.md` - Guia completo
- `SETUP.md` - Guia de configuração
- `PIPELINE.md` - Documentação do pipeline
- `CHANGELOG.md` - Este arquivo

## Funcionalidades Planejadas para Futuras Versões

### v1.1.0
- [ ] Detecção contínua em tempo real
- [ ] Histórico de eventos com timestamps
- [ ] Gráficos de probabilidade ao longo do tempo

### v1.2.0
- [ ] Notificações locais quando detectado choro
- [ ] Ajuste dinâmico de sensibilidade
- [ ] Suporte a múltiplos idiomas

### v2.0.0
- [ ] Monitoramento em segundo plano
- [ ] Sincronização com servidor (opcional)
- [ ] Múltiplos modelos TensorFlow Lite
- [ ] Estatísticas avançadas
- [ ] Integração com smartwatch

---

**Versão Atual: 1.0.0** 🎉
