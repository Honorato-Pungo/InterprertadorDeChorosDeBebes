# Guia de Configuração Inicial

Este guia ajuda você a configurar o projeto e começar a usar o aplicativo.

## ✅ Checklist de Configuração

- [ ] Node.js e npm instalados
- [ ] Expo CLI instalado
- [ ] Projeto clonado/baixado
- [ ] Dependências instaladas com `npm install`
- [ ] Arquivo `modelo_choro.tflite` adicionado em `src/models/`
- [ ] Arquivo `media.json e desvio.json` configurado em `src/models/`
- [ ] Verificado se há erros de compilação TypeScript

## 🚀 Passos Rápidos

### 1. Instalação Inicial

```bash
# Navegar para o diretório do projeto
cd APPTaChorarOQue

# Instalar dependências
npm install

# Verificar se tudo está OK
npm run type-check
```

### 2. Adicionar Modelo e Normalizador

1. **Copiar modelo TensorFlow:**
   - Coloque `modelo_choro.tflite` em `src/models/`
   - Verifique se o arquivo tem a extensão `.tflite`

2. **Copiar normalizador:**
   - Coloque `media.json e desvio.json` em `src/models/`
   - Formato esperado:
     ```json
     {
       "media": [número1, número2, ...],
       "desvio": [número1, número2, ...]
     }
     ```

### 3. Executar em Desenvolvimento

```bash
# Iniciar o servidor Expo
npm start

# Ou diretamente no Android/iOS
npm run android
npm run ios
```

### 4. Testar no Dispositivo

- Baixe o app "Expo Go" no seu celular
- Escaneie o QR Code exibido no terminal
- O app será executado no seu dispositivo

## 📁 Arquivos Críticos

| Arquivo | Descrição |
|---------|-----------|
| `package.json` | Dependências do projeto |
| `app.json` | Configurações do Expo |
| `tsconfig.json` | Configuração TypeScript |
| `babel.config.js` | Configuração Babel |
| `src/services/audioService.ts` | Captura de áudio |
| `src/services/mfccService.ts` | Extração MFCC |
| `src/models/modelo_choro.tflite` | Modelo ML (**adicionar**) |
| `src/models/media.json e desvio.json` | Parâmetros de normalização (**adicionar**) |

## 🔍 Verificação de Erros

```bash
# Verificar tipos TypeScript
npm run type-check

# Verificar linting
npm run lint

# Ver todos os erros
npm start
```

## 🛠️ Debugging

### Ativar Logs de Debug

No `HomeScreen.tsx`, você já encontrará `console.log` em vários pontos:

```typescript
useEffect(() => {
  console.log('[HomeScreen] Estado atualizado:', {
    isMonitoring,
    isProcessing,
    resultado: resultado?.classe,
    error,
  });
}, [isMonitoring, isProcessing, resultado, error]);
```

### Ver Logs em Tempo Real

```bash
# Android
npm run android -- --logcat

# iOS
npm run ios -- --verbose
```

## 📱 Build para Produção

### Android

```bash
# Build APK
npm run build:android

# O arquivo será gerado em: ./dist/android-app-release.apk
```

### iOS

```bash
# Build para iOS
npm run build:ios

# Isso enviará para EAS (Expo Application Services)
```

## 🆘 Problemas Comuns e Soluções

### Problema: "Cannot find module '@services/...'"

**Solução:** Verifique o arquivo `babel.config.js`:
```javascript
plugins: [
  [
    'module-resolver',
    {
      alias: {
        '@services': './src/services',
        // ... outros aliases
      },
    },
  ],
],
```

### Problema: "ModelNotFound: modelo_choro.tflite"

**Solução:** Certifique-se que:
1. O arquivo existe em `src/models/modelo_choro.tflite`
2. A extensão está correta (`.tflite`)
3. O caminho em `inferenciaService.ts` está correto

### Problema: Áudio não está sendo gravado

**Solução:** Verifique:
1. Permissão de microfone foi solicitada e aceita
2. Arquivo é salvo em `FileSystem.documentDirectory`
3. Dispositivo tem espaço disponível

### Problema: Inferência muito lenta

**Solução:**
1. Reduza o tamanho da entrada do modelo
2. Verifique se há recursos suficientes no dispositivo
3. Aumente o timeout em `inferenciaService.ts`

## 📚 Documentação Adicional

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Docs](https://reactnative.dev/)
- [TensorFlow Lite](https://www.tensorflow.org/lite)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 💡 Dicas de Desenvolvimento

1. **Use o Expo Go:** Para testes rápidos sem build completo
2. **Enable Logcat:** Para debug em tempo real
3. **TypeScript Strict:** Ative `strict: true` em `tsconfig.json`
4. **Hot Reload:** Salve o arquivo para ver mudanças instantaneamente

## 🎓 Próximos Passos

1. ✅ Configurar o projeto
2. ✅ Adicionar modelo TensorFlow
3. ✅ Testar captura de áudio
4. ✅ Validar pipeline de inferência
5. ✅ Customizar interface se necessário
6. ✅ Build para produção

---

**Pronto para começar? Execute `npm start` e divirta-se! 🚀**
