---
name: escrever-texto-mandarin
description: Escreve uma leitura nova de mandarim para o VisuaLab (texto, tradução, dicionário e backlog), sem explorar o resto do repositório. Use quando o usuário pedir um texto novo, uma expressão do backlog ou um tema para a seção de Línguas.
argument-hint: <expressão do backlog ou tema> [HSK n] [foco]
disable-model-invocation: true
---

# Escrever uma leitura de mandarim

Argumentos: `$ARGUMENTS` (uma expressão do backlog, ou um tema; nível HSK e foco, se vierem).

O trabalho aqui é **escrever**: voz, tom, nuance, escolha do que a nota precisa dizer. Tudo o que é
mecânico já está descrito abaixo, então **não explore o repositório**.

## Escopo: o que ler e o que tocar

Pasta de trabalho: `projects/ml-platform/src/app/languages/`.

Arquivos que edito (só estes três):

| Arquivo | O que entra | Onde |
| :--- | :--- | :--- |
| `mandarin-texts.ts` | a leitura nova | no **fim** do array `MANDARIN_TEXT_SOURCES`, antes do `];` |
| `mandarin-words.ts` | só as chaves que ainda não existem | no **fim** do array, sob um comentário de seção |
| `mandarin-expressions.ts` | virar a linha da expressão para `'escrito'` (só se o foco for `expressoes`) | na própria linha |

Leituras permitidas, e só estas:

1. As **últimas 2 leituras** de `mandarin-texts.ts` (`offset` perto do fim do arquivo) — para pegar a
   voz atual. Se o foco for outro, uma leitura do mesmo foco, achada com `grep -n "focus: '<foco>'"`.
2. `grep` por cada chave candidata em `mandarin-words.ts`. **Não** leia o arquivo inteiro: ele cresce
   a cada texto.
3. A linha da expressão em `mandarin-expressions.ts`, com `grep -n "<zh>"`.

Não abra: componentes, specs, SCSS, `README.md`, `language-catalog.ts`, `mandarin.types.ts`. O que
importa deles está resumido aqui. Só abra o `README.md` (seção "Expressões") se o pedido for algo que
esta skill não cobre, como um idioma novo ou um quinto foco.

## O formato de uma leitura

```ts
  // ---------- <Foco> · HSK <n> · <registro, se expressão> — <titleZh> ----------
  // <2–4 linhas: a decisão editorial deste texto — por que este formato e não outro,
  //  a ordem dos parágrafos, quem narra>
  {
    id: 'hsk2-slug-em-minusculas',      // [a-z0-9-], único; é também o nome das capas
    level: 2,                            // 1–5: o nível da NARRAÇÃO, não do bloco da expressão
    focus: 'historias',                  // 'historias' | 'cultura' | 'humor' | 'expressoes'
    title: 'Título em pt-BR',
    titleZh: '标题',
    teaser: 'Uma linha em pt-BR para o card do hub.',
    paragraphs: [
      '今天 是 星期天 。 我 很 高兴 。',   // uma string por parágrafo
    ],
    translation: [
      'Hoje é domingo. Estou muito contente.', // um item por parágrafo, mesmo índice
    ],
    literal: '…',   // OBRIGATÓRIO se focus === 'expressoes'; omitir nos outros
    note: '…',      // opcional; ver abaixo
  },
```

Regras de `paragraphs` (o spec derruba a build se alguma falhar):

- Cada **palavra** é uma chave do dicionário, **separada por espaço**; cada sinal de pontuação é
  um token próprio: `，` `。` `？` `！` `：` `“` `”` `……`. Exemplo: `她 问 ： “ 你 好 吗 ？ ”`.
- No máximo **30 palavras** por parágrafo e **3 frases**. Parágrafos curtos.
- A chave tem de existir em `mandarin-words.ts`. Uma chave desconhecida é teste vermelho.
- `translation.length === paragraphs.length`.
- **Evite chaves de um caractere ambíguas** (`点`, `把`, `家`): o dicionário não aceita ainda dois
  significados com o mesmo `zh`. Use compostos inteiros (`一把`, `一家`, `要不要`).
- Nada de pinyin dentro do parágrafo: o pinyin mora só no dicionário.
- Toda chave nova que eu criar tem de ser **usada** (entrada sem uso também derruba a build).

## Voz, tom e nuance (o que tem valor aqui)

Estas são as decisões que os textos existentes já tomaram. Mantê-las é o ponto.

- **Português natural, não tradução palavra a palavra.** A `translation` é lida por um adulto
  aprendendo; soa como pt-BR falado, com os nomes e as marcas de oralidade (“A vovó riu.”).
- **Frase curta, sujeito claro, vocabulário do nível.** O nível descreve a narração; o bloco de uma
  expressão fica acima do nível de propósito, e o `literal` e a `note` existem para o leitor
  esbarrar nele sabendo o que é.
- **Cada texto escolhe um formato e diz por quê**, no comentário acima do objeto. Exemplos já
  usados:
  - *Fábula + ponte + cena moderna* (`expressoes`, 成语 com fábula): 7 parágrafos. 1–3 contam a
    fábula com palavras comuns, sem dizer o bloco; 4 é a ponte
    (`故事 很 老 。 但是 这样 的 人 今天 也 有 。`); 5–7 mostram a cena de hoje, com a expressão
    **inteira, em bloco, na boca de um terceiro**, e a **reação** no 7.
  - *Imagem literal encenada* (成语 sem fábula): mostra a cena que a expressão descreve, ao pé da letra.
  - *谚语*: conselho que se diz, não imagem que se mostra. Sem fábula, sem ponte. Alguém travado, um
    mais velho diz a frase **uma vez**, e o que a pessoa faz depois. O narrador é o aprendiz.
  - *Humor*: piada estrutural. Parágrafos quase idênticos, o leitor percebe o padrão antes da piada,
    e a deflação vem do próprio narrador, não de um terceiro.
  - *Expressão moderna*: voz de internet, jovem. Não misturar registro com o de um 成语.
- **Não explique a moral.** A cena termina no gesto, não no sermão.

### `literal` (obrigatório em `expressoes`)

Decomposição dos caracteres, no padrão: `活 = viver · 到 = até · 老 = velho · 学 = aprender. Ao pé da
letra: “viver até ficar velho, aprender até ficar velho” — …`. É a imagem que o leitor reconstrói
antes da glosa figurada. Não é lugar de uso nem de registro.

### `note` (opcional, mas é onde o texto ensina)

Diz o que a tradução **não** mostra: registro (formal, conselho de idoso, internet), origem
(`庄子`, século IV a.C.), a armadilha de tradução, se a frase soa dura e como se suaviza na fala
(`有点…`), variação continente/Taiwan que o botão 简/繁 não cobre, e o par gêmeo (calque ↔ nativa).
Um parágrafo, sem lista, sem “vale lembrar que”. Se não há nada que a tradução esconda, **omita a nota**.

## Dicionário (`mandarin-words.ts`)

Só as chaves novas, no fim do arquivo, sob um comentário:
`// ---------- <Foco> · HSK <n> — <titleZh> ----------`

```ts
{ zh: '高兴', traditional: '高興', pinyin: 'gāoxìng', meaning: 'feliz; contente' },
```

- `traditional` **sempre**, mesmo quando igual a `zh`.
- `pinyin` com **marcas de tom** (nunca número), sem espaços nas pontas; tom neutro sem marca
  (`māma`, `péngyou`). Para o bloco de uma expressão, o pinyin é o **falado**, com sandhi
  (`bú rù hǔ xué`, não `bù`).
- `meaning`: glosa **curta** em pt-BR, no tom de dicionário, em minúsculas (é o que o aluno lê no
  balão: explica o papel da palavra, não a história dela).
- Antes de criar, `grep -n "zh: '<chave>'" mandarin-words.ts`. Reaproveite o que existe.
- Uma expressão entra como **uma** entrada (`守株待兔` → `shǒu zhū dài tù`), e os caracteres da
  fábula entram à parte como palavras comuns.

## Backlog (só se `focus === 'expressoes'`)

Na linha da expressão em `mandarin-expressions.ts`:

- `status: 'escrito'` e `textId: '<id do texto>'`;
- `zh`, `traditional`, `pinyin` e `meaning` **idênticos** à entrada do dicionário. Se divergirem, o
  dicionário ganha: reescreva a linha com a glosa terse do dicionário (ex.: `'nunca é tarde para
  aprender'`, minúscula).
- Calques (`一石二鸟`, `天下没有免费的午餐`) têm `twin`: o par é tratado nas **notas** de dois textos
  separados, nunca dentro de um só.

## Fechamento: o que eu faço e o que sobra para o usuário

Eu faço: as edições acima. Depois **paro** e entrego um resumo de poucas linhas: o `id`, o formato
escolhido, as chaves novas e qualquer decisão de tom que valha ser vista.

Não rodo `npm run test:headless` nem `ng build` sem pedido — são lentos e caros. Aviso o usuário de
que rodar os dois, a partir da **raiz do monorepo**, é o gate.

Sobra para o usuário (e eu **lembro**, porque nenhum teste acusa):

- **As duas capas**, em `public/img/mandarin/`: `<id>.webp` (1280×720) e `<id>-card.webp`
  (640×360). Sem elas o card e a capa do texto ficam quebrados.
- **Revisão por falante nativo.** O gate cobre forma, não idiomaticidade: pinyin errado ou registro
  deslocado passam verdes.

## Modo só-rascunho

Se o usuário pedir “só o texto”, “me mostre antes” ou “não mexa nos arquivos”, devolva o objeto da
leitura e as entradas novas do dicionário **no chat**, sem abrir nenhum arquivo além da consulta de
chaves, e espere o aval para integrar.
