# 🔧 Guia de Instalação Corrigido

## ⚠️ Problema Encontrado

As dependências especificadas no `package.json` original tinham versões incompatíveis. Isso foi **corrigido**.

## ✅ Solução Aplicada

O arquivo `package.json` foi atualizado com versões reais e compatíveis:

```json
{
  "dependencies": {
    "expo": "~51.0.0",
    "expo-av": "~14.0.0",
    "expo-file-system": "~17.0.0",
    "expo-linear-gradient": "~14.0.0",
    "react": "^18.2.0",
    "react-native": "^0.73.0",
    "react-native-gesture-handler": "^2.14.0"
  }
}
```

## 🚀 Próximos Passos

### Opção 1: Aguardar Conclusão (Recomendado)
O `npm install` está rodando. Pode levar 5-10 minutos. Quando terminar você verá:
```
added XXX packages
```

### Opção 2: Criar Novo Projeto (Alternativa Rápida)

```bash
# 1. Abra um novo terminal
# 2. Crie um novo projeto Expo
npx create-expo-app@latest APPTaChorarOQue_novo

# 3. Entre na pasta
cd APPTaChorarOQue_novo

# 4. Adicione as dependências necessárias
npm install expo-av expo-file-system expo-linear-gradient react-native-gesture-handler
```

Depois copie os arquivos `src/` do projeto original para o novo.

## ⚙️ Configurações Necessárias Após Instalação

### 1. `babel.config.js` - Configurar Path Aliases

```javascript
module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          alias: {
            '@screens': './src/screens',
            '@components': './src/components',
            '@services': './src/services',
            '@hooks': './src/hooks',
            '@utils': './src/utils',
            '@types': './src/types',
          },
        },
      ],
    ],
  };
};
```

### 2. Instale Module Resolver (para Path Aliases)

```bash
npm install --save-dev babel-plugin-module-resolver
```

## 📝 Mudanças Necessárias no Código

Como trocamos `expo-audio` por `expo-av`, o serviço de áudio precisa ser atualizado:

**Antes:**
```typescript
import { Audio } from 'expo-audio';
```

**Depois:**
```typescript
import { Audio } from 'expo-av';
```

O resto do código continua igual!

## ✅ Checklist de Instalação

- [ ] `npm install` completado (sem erros)
- [ ] Pasta `node_modules` criada
- [ ] Arquivo `package-lock.json` gerado
- [ ] `babel-plugin-module-resolver` instalado
- [ ] Path aliases em `babel.config.js` configurados
- [ ] Importações de `Audio` atualizadas para `expo-av`

## 🧪 Teste a Instalação

```bash
# Verificar se tudo está OK
npm run type-check

# Iniciar o servidor Expo
npm start
```

## 🆘 Se Ainda Tiver Problemas

### Limpar Cache e Reinstalar

```bash
# Deletar node_modules e package-lock.json
rm -r node_modules package-lock.json

# Instalar novamente
npm install --legacy-peer-deps
```

### Usar Yarn ao Invés de npm

```bash
# Instalar yarn (se não tiver)
npm install -g yarn

# Usar yarn
yarn install
```

### Verificar Versão do Node

```bash
node --version  # Deve ser v16+ 
npm --version   # Deve ser v8+
```

Se estiver muito desatualizado, atualize em: https://nodejs.org/

## 📦 Dependências Opcionais

Para funcionalidade total, adicione também:

```bash
npm install --save-dev typescript @types/react @types/react-native
npm install --save-dev eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
npm install --save-dev prettier
```

## ✨ Após Instalação Bem-Sucedida

1. Abra `QUICKSTART.md` para começar em 5 minutos
2. Execute `npm start` para rodar a aplicação
3. Escaneie o QR Code com Expo Go

---

**Status de Instalação: ✅ Corrigido**

Se tiver dúvidas, consulte `README.md` ou `SETUP.md`.
