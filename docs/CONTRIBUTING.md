# 🤝 Contribuindo

Primeiro, obrigado por considerar contribuir ao projeto! 🎉

Este documento fornece diretrizes e instruções para contribuir.

## 📋 Código de Conduta

Esperamos que todos os contribuidores tratem uns aos outros com respeito e profissionalismo.

## 🐛 Reportando Bugs

Antes de abrir uma issue, verifique se o problema já foi relatado. Ao abrir uma nova issue, inclua:

- Um título claro e descritivo
- Descrição detalhada do comportamento observado
- Passos específicos para reproduzir o problema
- Comportamento esperado
- Seu ambiente (sistema operacional, versão do Node, etc.)

## 💡 Sugerindo Melhorias

Sugestões são sempre bem-vindas! Ao sugerir uma melhoria:

- Use um título claro e descritivo
- Forneça uma descrição detalhada da sugestão
- Liste exemplos de como essa melhoria seria usada
- Aponte projetos similares que utilizam esse recurso

## 🔧 Processo de Contribuição

### 1. Fork o Repositório

```bash
git clone https://github.com/seu-usuario/APPTaChorarOQue.git
cd APPTaChorarOQue
```

### 2. Crie uma Branch para Sua Feature

```bash
git checkout -b feature/AmazingFeature
```

### 3. Desenvolva Sua Feature

- Siga os padrões de código do projeto
- Adicione testes se aplicável
- Mantenha a compatibilidade com TypeScript (`npm run type-check`)

### 4. Commit Suas Mudanças

```bash
git add .
git commit -m 'Add some AmazingFeature'
```

Use mensagens de commit claras e descritivas.

### 5. Push para a Branch

```bash
git push origin feature/AmazingFeature
```

### 6. Abra um Pull Request

- Descreva suas mudanças em detalhes
- Linque qualquer issue relacionado
- Certifique-se que tudo está funcionando

## 📝 Padrões de Código

### TypeScript

- Use tipos fortemente tipados
- Evite `any` a menos que absolutamente necessário
- Execute `npm run type-check` antes de fazer commit

### React/React Native

- Use functional components com hooks
- Mantenha componentes pequenos e focados
- Documente componentes complexos

### Naming

```typescript
// ✅ Bom
const handleStartMonitoring = () => { ... }
const [isMonitoring, setIsMonitoring] = useState(false);
interface MonitoringState { ... }
const MonditoringButton: React.FC = () => { ... }

// ❌ Evitar
const handleStart = () => { ... }
const [monitoring, setMonitoring] = useState(false);
const button = () => { ... }
```

### Documentação

Sempre documente suas funções:

```typescript
/**
 * Iniciar gravação de áudio
 * @param outputPath Caminho de saída opcional
 * @returns URI do arquivo gravado
 */
async function startRecording(outputPath?: string): Promise<string> {
  // ...
}
```

## 🧪 Testes

Antes de fazer um pull request:

```bash
# Verificar tipos TypeScript
npm run type-check

# Verificar linting
npm run lint

# Testar manualmente no emulador/dispositivo
npm start
```

## 📚 Documentação

Se suas mudanças afetarem a funcionalidade:

1. Atualize `README.md` se necessário
2. Atualize `PIPELINE.md` se alterar o processamento
3. Atualize `EXAMPLES.md` com novos exemplos
4. Atualize `CHANGELOG.md`

## 🚀 Grandes Contribuições

Para mudanças arquiteturais ou novas features maiores:

1. Abra uma issue primeiro para discussão
2. Espere feedback antes de começar
3. Divida em múltiplos PRs pequenos se possível

## ✅ Checklist Antes de PR

- [ ] Código segue os padrões do projeto
- [ ] TypeScript está sem erros (`npm run type-check`)
- [ ] Linting passa (`npm run lint`)
- [ ] Testado em dispositivo/emulador
- [ ] Documentação atualizada
- [ ] CHANGELOG.md atualizado
- [ ] Sem console.log() de debug restante
- [ ] Commits com mensagens claras

## 📞 Contato

- Abra issues para bugs e features
- Discuta mudanças maiores em issues antes de PR
- Seja respeitoso e paciente com feedback

## 📜 Licença

Ao contribuir, você concorda que suas contribuições serão licenciadas sob a mesma licença MIT do projeto.

---

**Obrigado por contribuir! 🙏**
