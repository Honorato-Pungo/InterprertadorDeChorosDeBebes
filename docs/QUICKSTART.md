# 🚀 Quick Start

Guia rápido para começar com o projeto em 5 minutos.

## ✨ O que é?

Aplicativo React Native que detecta choro infantil em tempo real usando:
- 🎤 Captura de áudio
- 🔄 Processamento MFCC
- 🤖 TensorFlow Lite
- 📊 Interface intuitiva

**Tudo 100% local, offline e seguro.**

## 📦 Pré-requisitos

- Node.js 16+
- npm/yarn
- Expo CLI: `npm install -g expo-cli`
- Um celular ou emulador

## 🎯 Começar em 5 passos

### 1️⃣ Clonar/Baixar
```bash
cd APPTaChorarOQue
```

### 2️⃣ Instalar
```bash
npm install
```

### 3️⃣ Adicionar Modelo
- Coloque `modelo_choro.tflite` em `src/models/`
- Coloque `media.json e desvio.json` em `src/models/`

### 4️⃣ Executar
```bash
npm start
```

### 5️⃣ Escanear QR Code
- Baixe "Expo Go" no celular
- Escaneie o QR Code do terminal

## 🎮 Como Usar

1. Toque em "🎤 Iniciar Monitoramento"
2. Deixe gravar por 4-6 segundos
3. Toque em "⏹️ Parar Monitoramento"
4. Veja o resultado: "👶 CHORO" ou "😊 NÃO CHORO"

## 📁 Arquivos Importantes

| Arquivo | O que é |
|---------|---------|
| `src/services/` | Processamento de áudio |
| `src/components/` | Componentes React Native |
| `src/hooks/useDeteccaoChoro.ts` | Orquestra tudo |
| `src/models/` | Modelo TensorFlow + Normalizador |
| `README.md` | Documentação completa |
| `PIPELINE.md` | Como funciona internamente |

## ❓ Dúvidas?

- Ver `SETUP.md` para configuração detalhada
- Ver `EXAMPLES.md` para exemplos de código
- Ver `PIPELINE.md` para entender o processamento

## 🆘 Problemas Comuns

### "Cannot find module"
```bash
npm install
```

### "Modelo não encontrado"
Certifique-se que `modelo_choro.tflite` está em `src/models/`

### "Áudio muito curto"
Deixe gravar por pelo menos 4.5 segundos

---

**Pronto! Comece a detectar choro infantil! 🎉👶**
