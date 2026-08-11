# Configuração do Logotipo da Aplicação

## Instruções para integração do `final_logo.png`

### 1. Adicionar a imagem à pasta assets

A imagem `final_logo.png` deve ser copiada para:
```
c:\Users\Honorato Pungo\Desktop\SICCI\assets\
```

**Dimensões recomendadas**: 
- Mínimo: 1024x1024px
- Quadrado (1:1) para melhor compatibilidade com ícones
- Formato: PNG com transparência (RGBA)

### 2. Atualizar HomeScreen.tsx

✅ **JÁ FEITO** - HomeScreen.tsx foi atualizado para usar:
```tsx
<Image style={styles.logo} source={require('../../assets/final_logo.png')} />
```

### 3. Configurar ícone da aplicação em app.json

Adicione as seguintes configurações ao `app.json`:

```json
{
  "expo": {
    "icon": "./assets/final_logo.png",
    "ios": {
      "icon": "./assets/final_logo.png"
    },
    "android": {
      "icon": "./assets/final_logo.png"
    }
  }
}
```

### 4. Gerar ícones Android em múltiplas resoluções

Se precisar de diferentes resoluções do ícone para Android:

```bash
npm install -D jimp
# ou executar o script prepare_icons.js
node scripts/prepare_icons.js
```

## Alterações realizadas

✅ **HomeScreen.tsx**:
- Importado componente `Image` do React Native
- Substituído emoji `👶` por componente de imagem
- Adicionado estilo `logo` com dimensões 120x120px

✅ **src/types/assets.d.ts**:
- Adicionadas declarações de tipos para imagens (png, jpg, jpeg, gif, svg)

✅ **Estrutura**:
- Criada pasta `/assets` para armazenar imagens

## Próximos passos

1. **Copie `final_logo.png` para `assets/`**
2. **Atualize `app.json` com as configurações acima**
3. **Execute `npm run android` ou `npm run build` para compilar**

## Validação

Após completar os passos acima:
- ✅ HomeScreen mostrará o logotipo em vez do emoji 👶
- ✅ O ícone da aplicação será o logotipo
- ✅ Ambas as plataformas (iOS/Android) reconhecerão o novo logotipo
