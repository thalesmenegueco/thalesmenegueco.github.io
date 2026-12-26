# Experimentos do VisuaLab — Especificação de módulos v1

A seção Experimentos (`/experimentos`) roda no navegador. Módulos são arquivos JSON UTF-8, sem código executável, HTML ou dependências. Importe em `/experimentos`, abrindo o painel **Importar um módulo próprio** e selecionando **Escolher arquivo**. O motor cria a interface e salva o conteúdo localmente, na chave `visualab-lab-v1`. IDs devem ser únicos e conter apenas letras minúsculas ASCII, números e hífens (1–60 caracteres). Um ID não pode repetir o de um módulo incluído no site (hoje: `natureza`, `natureza-das-funcoes`, `matematica-dos-ciclos`, `da-ordem-ao-caos`, `realidade-em-bits`, `arquitetura-da-linguagem` e `quando-o-simples-se-torna-complexo`) nem o de um módulo já importado. Limite de 2 MB e 100 lições por módulo. Cada campo de texto deve ter menos de 20.000 caracteres.

Um módulo que fuja desta especificação é rejeitado por inteiro na importação. A mensagem aponta a lição e o campo, e nada é importado pela metade.

## Estrutura obrigatória
```json
{
  "version": 1,
  "id": "funcoes",
  "title": "Funções e informação",
  "description": "Uma breve descrição do módulo.",
  "lessons": [
    {
      "id": "primeira-funcao",
      "title": "Título da lição",
      "question": "Pergunta inicial?",
      "intro": "Explicação intuitiva antes da fórmula.",
      "experiment": {"type": "function", "label": "Explore a função", "initial": 50, "coefficients": [0, 2]},
      "observe": "Desafio para observar no experimento.",
      "formula": "f(x) = 2x",
      "explain": "Explique as variáveis, domínio e unidades.",
      "bridge": "Explique um pré-requisito sem perder o contexto.",
      "quiz": {"question": "Quanto vale f(2)?", "options": ["2", "4", "8"], "correct": 1, "feedback": "Substituindo x por 2, temos 2 × 2 = 4."},
      "connection": "Conexão com a próxima lição."
    }
  ]
}
```
Todos os campos do exemplo são obrigatórios, exceto os parâmetros específicos: coefficients (obrigatório apenas no tipo function), waveParameter (obrigatório apenas no tipo wave) e logisticView (obrigatório apenas no tipo logistic-map). Textos simples, Unicode permitido; não use HTML/Markdown/LaTeX esperando renderização. Use notação Unicode legível. correct é índice inteiro iniciado em zero. Cada exercício tem de 2 a 8 opções e uma resposta correta.

### Feedback por alternativa (extensão opcional v1 — VD-02)

O exemplo mínimo acima continua válido, sem alteração de versão. Para novos conteúdos,
prefira enriquecer o objeto `quiz`:

```json
{
  "question": "Quanto vale f(2) se f(x) = 2x?",
  "options": ["2", "4", "8"],
  "correct": 1,
  "feedback": "Substituindo x por 2, temos 2 × 2 = 4.",
  "optionFeedback": [
    "Você usou apenas o valor da entrada. Observe o que a função faz com ela.",
    null,
    "O coeficiente 2 indica multiplicação por 2, uma única vez."
  ],
  "retryHint": "No gráfico, encontre x = 2 e leia a altura correspondente."
}
```

- `feedback` permanece obrigatório: explica o raciocínio após o acerto, sem prefixos como "Correto!".
- `optionFeedback` é opcional. Se presente, deve ter exatamente o tamanho e a ordem de `options`:
  `null` no índice `correct` e texto não vazio (menos de 20.000 caracteres) nos demais.
  Ao errar, aparece a pista daquela alternativa; sem o campo, uma orientação geral
  para retomar o experimento. Se reordenar alternativas, reordene as pistas e ajuste o índice correto.
- `retryHint` é texto opcional, não vazio e menor que 20.000 caracteres. Após uma escolha incorreta,
  oferece voluntariamente uma segunda pista mais concreta. Pode existir sem `optionFeedback`.
- As extensões são renderizadas como texto simples; campos fornecidos com estrutura inválida
  causam rejeição do módulo com indicação do campo. Sem eles, os módulos v1 legados continuam
  importáveis. Tentativas e pistas não são pontuadas nem persistidas.

Escreva distratores plausíveis, associados a distinções reais (unidade, sinal, escala,
variável, hipótese etc.). A primeira pista ajuda a reconhecer o equívoco, sem entregar
o gabarito; a segunda sugere uma comparação ou passo concreto. No acerto, explique por quê.
O piloto está em `modules/matematica-dos-ciclos.json`. O critério de conclusão é o mesmo:
acertar o quiz e acionar "Concluir e continuar", ou revisar uma lição já concluída.

## Experimentos disponíveis
| type | initial | Comportamento |
|---|---|---|
| entropy | 0–100 | Entropia binária H(p), gráfico e probabilidades |
| surprise | 1–100 | Autoinformação −log₂(p), incremento 0,5% |
| bits | 1–6 inteiro | Busca binária de uma célula secreta entre 2ᵇ opções |
| rle | 1–16 inteiro | 32 símbolos em blocos alternados; custo didático de dois itens por bloco |
| log | 1–10 inteiro | Potências de 2 e seus logaritmos |
| function | 0–100 | Polinômio no domínio −5 a 5; x = initial/10 − 5. coefficients contém 1 a 5 números finitos de módulo ≤1000, em ordem crescente de grau. [1,2,3] = 1+2x+3x² |
| unit-circle | 0–720 inteiro | Círculo unitário, ângulo em graus, radianos, voltas e curvas de seno e cosseno sincronizadas (duas voltas) |
| wave | 0–100 inteiro | Onda senoidal em 0–4 segundos comparada a uma referência, com `waveParameter` obrigatório: `amplitude`, `frequency` ou `phase` |
| logistic-iteration | 0–60 inteiro | Iterações do mapa logístico com r fixo em 2,8, x₀ = 0,21, diagrama em teia e estados atual/próximo |
| logistic-map | 100–400 inteiro | Mapa logístico com r = initial/100, x₀ = 0,21 e `logisticView` obrigatório: `orbit`, `bifurcation` ou `sensitivity` |
| image-resolution | 2–6 inteiro | Resolução reduzida para 2ⁱ × 2ⁱ por média dos blocos, ampliação por vizinho mais próximo |
| image-depth | 1–8 inteiro | Quantização de cinza, 2ⁱ níveis possíveis |
| image-rgb | 0–7 inteiro | Máscara de canais RGB (pesos 4, 2, 1), canais desativados zerados |
| image-rle | 1–32 inteiro | Imagem binária com faixas de largura i, RLE por linha e decodificação exata |
| image-lossy | 1–8 inteiro | Quantização RGB, i bits por canal, erro e mapa de diferenças |
| image-reconstruction | 2–6 inteiro | Reconstrução de imagem de 64 × 64 a partir de 2ⁱ × 2ⁱ amostras, erro e mapa de diferenças |
| language-frequency | 0–2 inteiro | Frequências de caracteres: português (0), inglês (1), mandarim (2) |
| language-zipf | 5–30 inteiro | Ranking de palavras em português e referência f(1)/r |
| language-context | 1–6 inteiro | Distribuição do sucessor para uma das seis palavras mais frequentes com sucessor |
| language-redundancy | 0–100 inteiro | Percentual de palavras ocultadas, máscara cumulativa e revelação |
| language-markov | 0–2 inteiro | Geração de 30 palavras, contexto de 0 a 2, sorteio reproduzível e botão de nova semente |
| language-entropy | 0–1 inteiro | Entropia empírica por caractere (0) ou palavra (1) nos três idiomas; H(Y) e entropia condicional H(Y dado X) sobre pares |
| cellular-evolution | 0–32 inteiro | Histórico da Regra 90 a partir de uma célula central ativa, slider de geração |
| cellular-rule | 0–255 inteiro | Seleção da regra elementar; tabela de oito saídas e histórico até a geração 32; atalhos 0, 30, 90, 110, 255 |
| cellular-sensitivity | 0–32 inteiro | Regra 30, duas sementes que diferem em uma célula, diferenças por posição e distância de Hamming na última geração |
| cellular-life | 0–32 inteiro | Jogo da Vida de Conway em uma grade 32 × 24, com planador, bloco estável e oscilador de período 2 |

Os autômatos elementares usam 69 células e exibem a semente (geração 0) e as gerações seguintes. A tabela segue a numeração de Wolfram: vizinhança esquerda-centro-direita como inteiro k de 0 a 7; a saída é o bit k da regra. Em todos os autômatos as atualizações são simultâneas e o exterior da grade vale 0. No Jogo da Vida, uma célula nasce com três vizinhas vivas e sobrevive com duas ou três. Os padrões iniciais não interagem nas 32 gerações exibidas. São exemplos finitos; irregularidade visual e propagação de diferenças não constituem prova de caos.

Os tipos de linguagem usam quatro histórias HSK 1 já existentes na seção Línguas, suas traduções portuguesas e versões inglesas originais do módulo. Contam letras e caracteres chineses, sem espaços ou pontuação; as palavras em mandarim usam a segmentação editorial. Pares e contextos não atravessam fins de frase. O modelo de Markov recua para contextos menores quando não há exemplos. As medidas são empíricas e não representam línguas inteiras nem significado. A máscara é didática, não uma estimativa de entropia.

Os tipos de imagem usam uma paisagem sintética original de 64 × 64 pixels RGB de 8 bits por canal, salvo `image-depth` (escala de cinza por média RGB) e `image-rle` (imagem binária de 32 × 32). A RLE usa 1 bit de valor e 5 bits de comprimento menos um por sequência de uma linha. Os tamanhos indicados são dados teóricos compactados, sem metadados nem cabeçalhos, não tamanhos de arquivos PNG/JPEG. A quantização arredonda ao nível disponível mais próximo. O erro é a média absoluta das diferenças entre os canais das imagens no mesmo tamanho, em escala 0–255.

No tipo `wave`, o slider modifica somente o parâmetro escolhido: amplitude = 0,5 + initial/50; frequência (Hz) = 0,5 + initial/50; fase (graus) = initial × 3,6. Os demais ficam em amplitude 1, frequência 1 Hz e fase 0°. A onda de referência usa esses mesmos valores fixos. O motor converte a fase para radianos em s(t) = A sen(2πft + φ), e calcula o período T = 1/f. Por exemplo, `{"type":"wave","label":"Altere a frequência","initial":25,"waveParameter":"frequency"}` começa em 1 Hz.

Os novos tipos logísticos aplicam xₙ₊₁ = r xₙ(1 − xₙ). Em `logistic-map`, `orbit` mostra 60 passos e 48 estados após descartar 600 iterações; `bifurcation` mostra amostras desses estados para r de 1 a 4 (passo 0,005), mais a coluna selecionada (passo 0,01); `sensitivity` compara as primeiras 60 iterações para x₀ = 0,21 e y₀ = 0,21001. Por exemplo, `{"type":"logistic-map","label":"Compare trajetórias","initial":390,"logisticView":"sensitivity"}` começa em r = 3,90. As amostras são numéricas e não constituem uma prova de caos ou de convergência.

`initial` precisa ficar dentro da faixa do tipo indicada acima. Fora da faixa (ou, nos tipos inteiros, com fração), o módulo é rejeitado. O motor não ajusta o valor em silêncio, porque o aluno veria um número diferente do que o módulo pediu.

O motor não executa simuladores arbitrários. Se o tema exigir um experimento novo, solicite uma atualização do motor com um novo tipo, preservando os tipos existentes, o armazenamento `visualab-lab-v1` e a compatibilidade JSON v1. Não simule compatibilidade inventando um tipo. Um tipo novo exige código: um componente de experimento, a entrada em `LAB_EXPERIMENT_TYPES` e a faixa em `LAB_EXPERIMENT_RANGES` (em `lab.types.ts`), a validação em `lab-validator.ts` e o ramo correspondente em `lab-experiment.component`. Para guardar um módulo no repositório, o JSON vai em `src/app/lab/modules/` e o import entra em `lab-catalog.ts`. Associe o ID do módulo a uma ou mais trilhas em `lab-tracks.ts` (metadados editoriais externos ao JSON). O mesmo módulo pode integrar várias trilhas, sem duplicação do JSON ou do progresso. Módulos apenas importados aparecem em Todos os módulos. A especificação não é um mecanismo de verificação científica: confira o conteúdo e teste a importação.

## Pedagogia
**Princípio editorial:** cada experimento deve partir de um fenômeno intrigante da ciência, da natureza ou da ficção, usando a matemática como ferramenta de investigação, em vez de apresentá-la como um fim em si mesma. Formule uma pergunta sobre o fenômeno, escolha um controle que permita investigar a pergunta e formalize somente após a observação. Distinga ficção, analogia, modelo e fenômeno real.

Curiosidade → intuição → experimento → descoberta → formalização → ponte de conhecimento → exercício → conexão. Prefira 3–6 lições curtas por módulo, uma ideia central por lição. Relacione explicitamente cada assunto à informação, sem forçar equivalências entre entropia física, estatística, semântica ou de Shannon. Mostre hipóteses, domínio e unidades; diferencie analogia de definição. A pergunta de observação deve poder ser respondida manipulando o experimento escolhido. Dê feedback que explique o raciocínio. Recicle conceitos anteriores e indique o próximo passo. A interface visual é gerada automaticamente pelo motor.

## Currículo inicial
Módulo natureza (incluído no site): informacao, bit, surpresa, entropia, redundancia, log. Os assuntos incluem autoinformação, representação binária, probabilidade, entropia, RLE e logaritmos. Módulo natureza-das-funcoes (incluído no site): entrada e saída, domínio e imagem, crescimento linear, raízes, simetria e extremos, crescimento não linear. Módulo matematica-dos-ciclos (incluído no site): radianos, seno e cosseno, periodicidade, amplitude, frequência e fase. Módulo da-ordem-ao-caos (incluído no site): iteração, pontos fixos, ciclos, bifurcações, comportamento caótico e sensibilidade às condições iniciais. Módulo realidade-em-bits (incluído no site): resolução, níveis de cinza, RGB, compressão RLE, quantização com perdas e reconstrução. Módulo arquitetura-da-linguagem (incluído no site): frequência, Zipf, probabilidade condicional, redundância, Markov e entropia empírica. Módulo quando-o-simples-se-torna-complexo (incluído no site): autômatos celulares, Regra 90, 256 regras elementares, distância de Hamming e emergência no Jogo da Vida. Caminhos futuros: limites, derivadas, codificação, ruído e Fourier.
