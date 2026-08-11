# Especificação oficial do pipeline de 101 características

## Contrato do modelo

O modelo atual recebe um vetor `Float32` com **101 características** e devolve cinco probabilidades, na ordem `Inválido`, `Dor de Barriga`, `Fome`, `Desconforto` e `Sono`.

O vetor deve ser produzido exatamente nesta ordem:

| Índices | Característica | Quantidade |
|---|---|---:|
| 0–39 | médias dos 40 coeficientes MFCC | 40 |
| 40–79 | desvios-padrão dos 40 coeficientes MFCC | 40 |
| 80–91 | médias cromáticas | 12 |
| 92–98 | médias de contraste espectral | 7 |
| 99 | média de taxa de cruzamento por zero (ZCR) | 1 |
| 100 | média de energia RMS | 1 |

Total: `40 + 40 + 12 + 7 + 1 + 1 = 101`.

## Preparação do áudio

- WAV PCM de 16 bits;
- mono;
- 16 000 Hz;
- cinco segundos: áudio maior é truncado e áudio menor recebe silêncio ao fim.

O gravador Android já produz WAV PCM mono a 16 kHz. Áudios escolhidos no dispositivo precisam estar em WAV PCM; o app não converte MP3, M4A ou AAC.

## Extração de características

Parâmetros usados pelo `mfccService`:

```text
sampleRate = 16000
nMfcc = 40
nFft = 2048
hopLength = 512
nMels = 128
fMin = 0
fMax = 8000
janela = Hann
```

Após calcular os espectros, o serviço produz MFCC, chroma, contraste espectral, ZCR e RMS. As estatísticas temporais são concatenadas conforme a tabela acima. Não se deve trocar a ordem, remover grupos ou alterar a quantidade de coeficientes sem treinar e exportar outro modelo e outro normalizador.

## Normalização

`src/models/media.json` e `src/models/desvio.json` contêm, respectivamente, 101 médias e 101 desvios. Para cada índice `i`:

```text
normalizado[i] = (feature[i] - media[i]) / desvio[i]
```

O tamanho das características, do normalizador e do tensor de entrada deve ser o mesmo. O serviço cancela a inferência se o tamanho das características não corresponder ao tensor do modelo.

## TensorFlow Lite

```text
Entrada: [1, 101], Float32
Saída:   [1, 5], probabilidades ou logits
```

Se a saída já soma aproximadamente 1 e está no intervalo de 0 a 1, ela é tratada como probabilidades. Caso contrário, o app aplica softmax. A classe apresentada é o índice de maior probabilidade.

## Validação de equivalência

Para um mesmo WAV de referência, compare entre o ambiente de treino e o app:

1. áudio mono a 16 kHz, com 80 000 amostras após preparação;
2. vetor de 101 características, na ordem documentada;
3. vetor normalizado de 101 valores;
4. entrada TFLite `[1, 101]` em `Float32`;
5. as cinco probabilidades e a classe de maior valor.

Uma diferença no pré-processamento, na ordem das 101 características ou no normalizador invalida a comparação da classificação.

**Versão:** 2.0  
**Atualizado:** 2026-07-13
