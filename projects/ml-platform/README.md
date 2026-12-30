# VisuaLab — `ml-platform`

**O nome da plataforma é VisuaLab.** `ml-platform` é o nome **técnico** do app dentro do
monorepo `learning-gallery`: é o que aparece em `angular.json`, em `npx ng build ml-platform`,
no `vercel.json` e nos nomes de pacote internos. O nome que o aluno lê — o `<title>` da aba, o
`og:title`, o cabeçalho do site e o host canônico [`www.visualab.dev`](https://www.visualab.dev/)
— é **VisuaLab**. Quando os dois aparecem juntos, o técnico é `ml-platform` e o de produto é
VisuaLab; nenhum dos dois substitui o outro.

Este arquivo é o **índice**. Cada assunto tem o seu README, mais fundo e mais completo; a tabela
[Por onde ler](#por-onde-ler) diz qual abrir para cada pergunta. Nada aqui duplica o que já está
lá — se este arquivo divergir de um deles, o outro está certo.

## TL;DR

- VisuaLab é um laboratório para aprender temas diversos: você experimenta antes de nomear, e a
  teoria da informação é o fio condutor, não um limite do que entra. A home apresenta, nesta ordem:
  **Experimentos → Cálculo → Línguas → Matemática para Machine Learning**.
- **Experimentos** (`/experimentos`): módulos JSON organizados em trilhas temáticas não exclusivas,
  sem compromisso de curso; **Línguas** (`/linguas`): leitura em mandarim com pinyin,
  simplificado/tradicional e glosas por palavra.
- A parte difícil não é a UI: é o **pipeline de conteúdo gerado** — fonte imutável → contrato →
  geração → auditoria. Três camadas, descritas abaixo em cinco linhas.
- **Comandos do Angular rodam na raiz do monorepo**, dois níveis acima, onde ficam
  `package.json` e `angular.json`. Use `npx ng serve ml-platform`.
- **Build público:** `npx ng build ml-platform --configuration production` gera o HTML das
  páginas públicas em `dist/ml-platform/browser`. O fallback `index.csr.html` inicia o Angular
  em rotas resolvidas no navegador, como as lições de módulos importados. Ao mudar os catálogos,
  regenere o [índice leve de aprendizagem](src/app/progress/README.md), usado para reconhecer as
  URLs públicas na navegação e gerar os metadados de cada atividade. A SEO-02 centraliza
  título, descrição, canonical e Open Graph em `src/app/page-title-strategy.ts` e
  `src/app/page-metadata.ts`, sem carregar o conteúdo integral na home. Após o build,
  execute `node scripts/verify-seo-build.cjs --write-discovery` nesta pasta para conferir os
  HTMLs e imagens públicas e gerar `sitemap.xml` e `robots.txt` no diretório de saída.
- Estado hoje: **12 manifestos contratados, 1 lição com conteúdo gerado e auditado**. O módulo
  diz "1 de 7" na tela de propósito — a plataforma não finge que terminou o que não terminou.

## O que é

Um laboratório para aprender temas diversos **explorando antes de nomear**: o aluno mexe numa
widget, lê um número, e só no último passo da lição a fórmula ganha nome. Matemática, línguas,
forma e design são assuntos que passam por aqui; o que os une é o método, não uma ponte entre
disciplinas, e a teoria da informação é o fio condutor, não um limite do que entra. Um tema pode
ter três lições ou trinta, e os cursos são só uma das formas de entrar. O hub (`studies/`) lista
os temas na ordem **Experimentos → Cálculo → Línguas → Matemática para Machine Learning**; cada módulo disponível é uma página.

O cabeçalho da home contém um microexperimento (`studies/hero-motion.component.ts`): uma
onda senoidal, um ponto com sua reta tangente e a palavra 学习 que percorre a curva. A animação
mantém sua composição original e inicia automaticamente, mas clicar ou arrastar horizontalmente
na curva (com mouse ou toque) pausa o movimento e permite explorar a inclinação da tangente.
O foco por teclado também pausa; setas, Home/End e Page Up/Down movem o ponto. O botão
Pausar/Retomar controla a animação, que continua da posição escolhida e não roda fora da tela.
Com `prefers-reduced-motion`, a home começa estática, sem impedir a exploração manual ou uma
reprodução explicitamente solicitada. Desde HOME-10, a pergunta “Em que ponto a reta fica
horizontal?” convida a mover o ponto. A consulta manual indica se a reta sobe, desce ou
está próxima da horizontal, sem exigir conhecimento de derivadas. A exploração é livre,
não altera o progresso e oferece acesso direto à lição “Da secante à tangente”.

O catálogo de cursos (`studies/study-catalog.ts`) continua com cinco matérias: **Cálculo**
(no ar, com três módulos) e os **quatro cursos de ML** —
Fundamentos Matemáticos para ML, Aprendizado Supervisionado, Redes Neurais do Zero e Aprendizado
Não-Supervisionado. Na home, Cálculo vem logo após Experimentos e os quatro cursos de ML aparecem sob
**Matemática para Machine Learning**, área explicitamente em desenvolvimento, sem
alteração de rotas, IDs ou progresso. A primeira lição de Fundamentos (vetores)
é apresentada em um cartão compacto na home, com “1 de 7 lições disponíveis”.
Os sete módulos planejados ficam numa lista recolhível na página da lição
(`/fundamentos/teoria`), sem links mortos ou previsão de lançamento; a fonte dos
cursos futuros (NNDL) ainda está vazia de propósito. Ver
[`content-source/README.md`](content-source/README.md).

**Navegação (VD-03, 2026-12-20):** menu persistente nas quatro áreas, com Cálculo
e Matemática para Machine Learning ancorados na home (`/#calculo` e
`/#outros-cursos`, preservado por compatibilidade), acesso direto aos hubs de Experimentos e Línguas,
destaque da área ativa e retornos contextuais. A apresentação dos modos explorar,
estudar e praticar não altera a ordem das seções. A contagem de leituras vem de
metadados leves conferidos por teste. Ver [`src/app/studies/README.md`](src/app/studies/README.md).

**Evolução da home (HOME-01, 2026-12-29):** apresentação mais breve, centrada
nas áreas disponíveis e no método de experimentar antes da teoria, preservando o
título e o microexperimento. **HOME-02:** Explore, Estude e Pratique são atalhos
para o catálogo de experimentos, as lições de Cálculo I e os exercícios aplicados.
**HOME-03:** as trilhas têm cartões compactos, em duas colunas no desktop e uma
até 720 px, com até três conceitos na home e a lista completa na trilha.
**HOME-04:** Experimentos passa a abrir o catálogo e o menu, seguido por Cálculo,
Línguas e Outros Cursos; as âncoras, rotas e atalhos permanecem estáveis.
**HOME-05:** Cálculo sugere a sequência Cálculo I → Cálculo em processo →
Matemática aplicada ao Cálculo, com “Comece aqui” na teoria ainda não iniciada.
Os três módulos continuam acessíveis independentemente. **HOME-06:** cada trilha
de Experimentos passa a abrir com uma pergunta investigável, compartilhada entre a
home e o catálogo filtrado e sustentada pelas lições disponíveis. **HOME-07:**
Outros Cursos passa a se chamar Matemática para Machine Learning no menu e na
home, com destaque compacto para vetores e o planejamento transferido para a
página do curso. O fragmento antigo e as rotas permanecem válidos.
**HOME-08:** a retomada reaproveita VD-04, identifica a atividade, a área e o
ponto exato recuperável, e não oferece links para registros inválidos ou removidos.
**HOME-09:** o cartão de Mandarim demonstra uma frase com pinyin, tradução e
glosas por palavra consultáveis por toque, mouse e teclado, mantendo o acesso às
histórias e sem alterar o progresso de leitura. **HOME-10:** desafio opcional na
curva da home, com feedback de inclinação e link direto à lição relacionada, mantendo
animação, pausa, teclado e movimento reduzido. **HOME-11:** revisão integrada de
contraste, foco, alvos de toque, nomes acessíveis, reflow dos cartões e suspensão
da animação em abas ocultas. Rotas e progresso foram preservados; a revisão
técnica passou e o usuário aprovou a revisão final em 2026-12-30. O roadmap de
implementação está encerrado; verificações técnicas pendentes continuam documentadas. Ver
[plano de evolução da página inicial](docs/HOME_ROADMAP.md).

**Continuidade (VD-04, 2026-12-21):** a home oferece “Continuar aprendendo” ou
“Retomar revisão” para a última atividade válida, com título, contexto e
posição quando aplicável (HOME-08). O progresso local é exibido por
tipo (lições, exercícios, etapas, experimentos e textos marcados como lidos);
não há pontuação agregada. Cálculo e ML retomam posições por IDs, Experimentos
preserva o contexto da trilha, e o mandarim mantém filtros e apoios reversíveis.
As chaves de conclusão legadas permanecem intactas. Ao alterar o catálogo
de conteúdo, execute `node scripts/generate-learning-index.cjs` nesta pasta.
Ver [contrato de persistência](src/app/progress/README.md).

**Feedback e vocabulário (VD-02, 2026-12-21):** Cálculo apresenta as oito
visualizações com títulos em português e feedback específico nas questões teóricas,
com segunda pista opcional; o Cálculo aplicado orienta a revisão com a dica do
exercício. O piloto de Experimentos "A matemática dos ciclos" usa pistas por
alternativa e uma pista adicional, através de campos opcionais compatíveis com o
contrato v1. O progresso e os critérios de conclusão não mudam. Ver
[Cálculo](src/app/calculus/README.md) e [especificação do lab](src/app/lab/MODULE_SPEC.md).

**A seção de Línguas é um dos temas do laboratório** — mesma ideia ("explore antes de
nomear"), outro material. Em `/linguas` ficam textos curtos em mandarim organizados por nível HSK
(1–5) e por foco (histórias, cultura, humor, expressões), com quatro controles de leitura: pinyin que
liga e desliga, caracteres simplificados ou tradicionais, espaço entre as palavras e tradução; ao
passar o mouse (ou tocar) numa palavra aparece o pinyin e o significado. As leituras de **expressões**
ensinam um 成语, um 谚语 ou uma expressão moderna dentro de uma história — a fábula mostra a imagem e
uma cena moderna mostra alguém dizendo a expressão —, e o backlog das 28 que faltam é um contrato
testado, não uma lista de desejos. A seção tem tema claro/escuro
próprio (o resto da plataforma continua escuro) e a escolha fica salva neste navegador. O conteúdo é **original e autorado**,
não gerado — e por isso o gate dele são os specs de conteúdo, não o pipeline de lições. Ver
[`src/app/languages/README.md`](src/app/languages/README.md).

**A seção de Experimentos é outro tema do laboratório**, com a mesma regra de método: módulos
soltos, sem compromisso de curso. Cada um parte de uma pergunta, deixa o aluno mexer num
experimento e só depois dá nome à fórmula. **Princípio editorial:** partir de um fenômeno intrigante
da ciência, da natureza ou da ficção e fazer da matemática uma ferramenta de investigação,
não um fim em si mesma. Um módulo é um arquivo JSON autorado numa conversa;
entra no site por importação em `/experimentos` ou fica incluído no repositório. A home agrupa os
módulos incluídos em trilhas temáticas (um módulo pode pertencer a várias), definidas em
`src/app/lab/lab-tracks.ts`. Os cartões mostram ícone, título, pergunta investigativa, até três conceitos e quantidade
de módulos e levam ao catálogo filtrado (`/experimentos?trilha=<id>`), onde a mesma pergunta e todos os conceitos
da trilha são exibidos. Como a de Línguas, essa
seção fica fora do pipeline de lições, e o gate dela é `src/app/lab/lab-content.spec.ts`.
Material novo entra pela caixa de entrada `lab-inbox/`; a skill `/portar-experimento`, que mora em
`.claude/skills/` na raiz do monorepo, faz o porte. Ver
[`src/app/lab/README.md`](src/app/lab/README.md).

Duas coisas definem a arquitetura:

1. **Curso é dado, não código.** Matérias, módulos, títulos e status vivem em
   [`src/app/studies/study-catalog.ts`](src/app/studies/study-catalog.ts); o componente que
   ensina cada módulo é código, e o vínculo nome→componente mora em
   [`src/app/app.routes.ts`](src/app/app.routes.ts). Um módulo `coming-soon` simplesmente não
   tem binding, e por isso não tem rota — nada de rota escrita à mão por curso.
2. **Conteúdo de lição é derivado, nunca autorado no improviso.** O que o aluno lê numa lição do
   ML é gerado a partir de um contrato e de um trecho de livro, e depois auditado. Ver adiante.

## O modelo de confiança, em cinco linhas

O problema real do projeto é que conteúdo gerado por LLM erra de um jeito específico: **inventa
uma fórmula plausível**. O pipeline existe para tornar isso impossível de passar despercebido.

```
content-source/           a FONTE — dump do livro fatiado por capítulo, imutável.
  mml/  nndl/             O ID de cada heading é o número da seção (`## mml-5.2 — …`),
                          conferido contra `manifests/book-sections.json`.
      │
      ▼
manifests/*.json          o CONTRATO — 12 arquivos: objetivo, `sourceRefs`, widget,
                          `keyFormulas` (fatias literais da fonte), critério de conclusão.
      │                   gate: `npm run validate:manifests`
      ▼
geração (Camada 3)        a PROSA — prompt em `content-source/CAMADA3.md`, só a fonte
                          entregue; a saída de escape é `{ "gap": … }`
      │                   auditoria em 3 níveis (prompt, teste numérico, checklist)
      ▼
lessons/*.runtime.ts      a PEDAGOGIA — checagem por passo, alternativas do passo
                          da fórmula e números iniciais da widget; à mão, de propósito.
```

A frase que explica quase todas as decisões deste repositório: **endereço errado é endereço
válido**. Um `sourceRef` pode resolver para um heading que existe e ainda assim apontar para a
seção errada do livro — por isso os IDs são números de seção, por isso
`manifests/book-sections.json` existe, e por isso duas fixtures carregam hash próprio.

**A seção de Línguas fica fora deste pipeline, de propósito.** Um texto de leitura não é derivado de
um livro: é escrito para a plataforma, e a falha típica não é uma fórmula inventada, é um pinyin
errado ou uma tradução desalinhada. O gate dela é `mandarin-content.spec.ts` (toda chave resolve,
parágrafo curto, tradução um a um, dicionário sem entrada órfã), não `validate:manifests`.

## Onde você está

Este diretório é **um projeto** de um workspace Angular com dois apps e cinco libs. Os arquivos
de configuração que mandam em tudo **não estão aqui**:

| O que | Onde | Por quê |
| :--- | :--- | :--- |
| `package.json`, `angular.json`, `tsconfig.json` | **raiz do monorepo** (`../..`) | há dois apps; o workspace é um só |
| `vercel.json`, `.github/workflows/ci.yml` | raiz do monorepo | deploy e CI são do repositório, não do app |
| `@ml/engine` (motor de ML) e `@shared/*` | `../../libs/` | são libs compartilhadas, importadas como fonte |

Aqui só existem `tsconfig.app.json` e `tsconfig.spec.json`, que estendem os da raiz. Consequência
prática: `cd projects/ml-platform && npm run …` **falha** (não há `package.json`), e `ng serve`
sozinho **falha** ("Cannot determine project", dois apps disputam o comando). Rode tudo da raiz,
sempre nomeando o projeto.

## Comandos

Da **raiz do monorepo**, com Node 22 (`.nvmrc`):

| Comando | O que faz | Quando |
| :--- | :--- | :--- |
| `npx ng serve ml-platform` | servidor de desenvolvimento em `http://localhost:4200/` | trabalhar na UI |
| `npm run validate:manifests` | o gate: schema, `sourceRefs` contra a fonte **e** contra o livro, notação das fórmulas, `prerequisites` sem ciclo, e as duas fixtures em dia | **antes de todo commit** que toque em `manifests/` ou `content-source/` |
| `npm run examples:build` | regenera `src/app/ml-engine/manifest-examples.generated.ts` | ao mudar `numericExample.expectedValues` |
| `npm run bindings:build` | regenera `src/app/lessons/runtime/lesson-bindings.generated.ts` | ao mudar `widgetConfig` ou `numericExample.inputs` |
| `npm run test:headless` | `ng test ml-platform`, no Chrome headless | antes de commitar código |
| `npx ng build ml-platform --configuration production` | o build de produção; é exatamente o que o deploy roda | conferir bundle e budgets |

As duas fixtures são **geradas, nunca escritas à mão**, e o gate falha se ficarem velhas — um
teste verde provando números antigos é pior do que teste nenhum. Elas são separadas porque servem
a consumidores diferentes: uma inicializa a widget, a outra prova o número. Uma correção de
proveniência que não mexe em número de widget não deve invalidar o binding.

A ordem `bindings:build`/`examples:build` → `validate:manifests` → `test:headless` é o loop; o
gate no meio existe para você descobrir a fixture defasada antes do teste reclamar de outra coisa.

## Por onde ler

| README | Abra quando a pergunta for |
| :--- | :--- |
| [`content-source/README.md`](content-source/README.md) | "de onde vem este conteúdo?" — mapa arquivo→capítulo, hashes do dump, quais IDs de seção existem e **quais buracos são propositais** |
| [`content-source/PIPELINE.md`](content-source/PIPELINE.md) | "como o pipeline funciona e por quê?" — as três camadas, a verificação em 3 níveis, e os 8 prompts da Camada 1 |
| [`content-source/CAMADA3.md`](content-source/CAMADA3.md) | "vou gerar uma lição, o que o gerador precisa cumprir?" — contrato de saída campo a campo, o arco pergunta→exploração→fórmula, e as regras 5 e 6 |
| [`manifests/README.md`](manifests/README.md) | "o que é um manifesto?" — todos os campos, a decisão de notação das fórmulas, o que o gate pega e **o que ele não pega**, o estado das 12 lições |
| [`src/app/lessons/README.md`](src/app/lessons/README.md) | "como o conteúdo vira tela?" — a decisão da forma **(b)**, o player, o progresso, e o registro da auditoria da lição 01 |
| [`src/app/lessons/runtime/README.md`](src/app/lessons/runtime/README.md) | "como o aluno é impedido de avançar de graça?" — o protocolo do snapshot, os três tipos de checagem, a fixture de bindings |
| [`src/app/ml-engine/README.md`](src/app/ml-engine/README.md) | "por que os specs do motor não moram no motor?" — a restrição do Karma que explica a pasta |
| [`src/app/languages/README.md`](src/app/languages/README.md) | "como funciona a seção de Línguas?" — por que é seção e não curso, o dicionário + parágrafos segmentados, os quatro controles e o gate de conteúdo |
| [`src/app/progress/README.md`](src/app/progress/README.md) | "como retomar e contabilizar progresso sem carregar conteúdo na home?" — chaves, IDs, índice e fallbacks |
| [`docs/UX_DIDATICA_ROADMAP.md`](docs/UX_DIDATICA_ROADMAP.md) | "o que melhorar na experiência e na didática, e em que ordem?" — diagnóstico holístico, backlog priorizado, dependências, critérios de aceite e registro de execução |
| [`docs/UX_DIDATICA_BASELINE.md`](docs/UX_DIDATICA_BASELINE.md) | "o que foi verificado antes/depois da primeira entrega?" — matriz de fluxos, resultados automatizados e limitações |
| [`docs/SEO_ROADMAP.md`](docs/SEO_ROADMAP.md) | "como tornar os conteúdos públicos descobríveis na busca?" — diagnóstico, oito tarefas de SEO aprovadas, critérios de aceite e integração com UX/didática |
| [`docs/TON_ROADMAP.md`](docs/TON_ROADMAP.md) | Laboratório de tons do mandarim — roadmap validado de TON-01 a TON-06, critérios de aceite e registro de execução |
| [`docs/HOME_ROADMAP.md`](docs/HOME_ROADMAP.md) | Evolução da página inicial — HOME-01 a HOME-11, ordem das entregas, critérios de aceite e registro de execução |
| [`src/app/studies/README.md`](src/app/studies/README.md) | "como a home e o menu orientam a jornada?" — âncoras, destaques, disponibilidade e metadados leves |
| [`src/app/calculus/README.md`](src/app/calculus/README.md) | "como Cálculo distingue observação e checagem?" — formatos, correções conceituais e critérios locais |
| [`src/app/lab/README.md`](src/app/lab/README.md) | "como funciona a seção de Experimentos?" — o que é um módulo, trilhas e filtros, o contrato JSON v1, como criar um e o registro de decisões |
| [`lab-inbox/README.md`](lab-inbox/README.md) | "quero trazer um experimento novo, como faço?" — a caixa de entrada, os dois casos (módulo JSON ou experimento novo) e a skill `/portar-experimento` |
| [`brand/README.md`](brand/README.md) | "de onde veio o ícone?" — arte de origem, os dois sha256, e por que o PNG não vai para `public/` |

## O que tem aqui dentro

```
projects/ml-platform/
├── README.md               ← este índice
├── docs/                  ← plano de evolução de UX/didática e linha de base
├── brand/                  ← arte de origem do ícone (fora do bundle) + registro
├── content-source/         ← Camada 1: a fonte, imutável
│   ├── mml/ nndl/          ← um arquivo por capítulo do livro
│   ├── prompts/            ← execuções da Camada 3 (não são fonte: citam headings de propósito)
│   └── PIPELINE.md CAMADA3.md
├── lab-inbox/              ← caixa de entrada dos Experimentos (material de origem, fora do bundle)
├── manifests/              ← Camada 2: 12 contratos + schema + registries + book-sections
├── syllabus-content/       ← o dump bruto do NotebookLM, origem da Camada 1
├── public/                 ← favicon.ico e os ícones das matérias
└── src/
    ├── index.html          ← <title> e og:* da marca; canonical definida pelo roteador
    ├── styles.scss
    └── app/
        ├── app.routes.ts   ← liga módulo do catálogo → componente; gera as rotas
        ├── studies/        ← o hub e o catálogo (dados, não código)
        ├── languages/      ← Línguas: hub de leitura, dicionário e leitor de mandarim
        ├── lab/            ← Experimentos: trilhas, hub, lição, experimentos e validador
        ├── lessons/        ← lição gerada + runtime escrito à mão + player
        ├── widgets/        ← as widgets que os manifestos contratam
        ├── ml-engine/      ← specs do motor (o motor é lib — ver o README da pasta)
        ├── calculus/ calculus-practice/ calculus-process-lab/   ← Cálculo
        └── _ml-shared.scss
```

## Estado atual

Cada número abaixo traz a data em que foi medido; o gate é a fonte:

- **12 manifestos, 0 erros** (2026-10-09) no gate (7 do módulo teoria, 5 do aplicada). A saída traz 2 avisos e
  1 nota conhecidos, cada um nomeado em [`manifests/README.md`](manifests/README.md) — nenhum é
  surpresa.
- **57 headings** (2026-10-09) endereçáveis na fonte, todos conferidos contra o sumário do livro (52 IDs de
  seção + 5 de capítulo). O número sai do próprio gate.
- **1 de 12 lições** (2026-10-09) tem conteúdo: `fundamentos-teoria-01`, `status: "audited"`, jogável de ponta
  a ponta. As outras 11 são contratos sem derivado, e é por isso que o módulo anuncia "1 de 7".
- **2 widgets implementadas** (2026-10-09) (`VectorSpaceWidget`, da lição 01, e `ProjectionWidget`, da lição
  02 — esta ainda sem conteúdo gerado); as outras 33 são nomes registrados em
  `manifests/registries.json`, à espera de uma lição que as contrate.
- Só o Curso 1 (Fundamentos) tem lições contratadas. Cálculo está no ar com três módulos (2026-10-09); as
  outras três matérias de ML estão em `coming-soon`, e os limites delas estão declarados em
  [`content-source/README.md`](content-source/README.md).
- A seção de Experimentos está no ar em `/experimentos`: os módulos incluídos `natureza`, `natureza-das-funcoes`,
  `matematica-dos-ciclos`, `da-ordem-ao-caos`, `realidade-em-bits` e `arquitetura-da-linguagem` (6 lições cada), mais `quando-o-simples-se-torna-complexo` (4 lições) e **26 tipos de experimento** (2026-12-19). Os specs de `src/app/lab/` entram na mesma suíte.
- A seção de Línguas está no ar em `/linguas`: **22 textos** (contados em `mandarin-texts.ts` em 2026-12-17: HSK 1 a 5 com 4, 6, 6, 4 e 2) cobrindo
  histórias, cultura, humor e expressões, com dicionário próprio (o "273 palavras" de 2026-11-09 está velho e não foi remedido; cada entrada com simplificado,
  tradicional, pinyin e glosa pt-BR) e tema claro/escuro persistido por seção. O gate é
  `npm run test:headless` — a suíte inteira passou com ela (`208 SUCCESS (1 ignorado)` em 2026-12-17, mais os
  specs do tema), e o build de produção gera os dois chunks lazy
  (`mandarin-reader-component`, `language-hub-component`).

## O que não é aqui

- **Cálculo** (`calculus/`, `calculus-practice/`, `calculus-process-lab/`) é matéria irmã, com
  runtime, widgets e formato de dados próprios. Ele é o **exemplo que funciona** — o arco didático
  de `CAMADA3.md` foi medido nas 7 lições dele. O motor de lições do Cálculo **não** foi promovido
  a lib compartilhada, e a nota de escopo de `../../libs/shared-learning/index.ts` registra por
  quê: contrato de lição desenhado do zero em vez de fundir dois engines.
- **O motor** (`@ml/engine`) e as libs `@shared/*` vivem em `../../libs/`, fora deste app.
- **A seção de Línguas não é pipeline.** Os textos são autorados, não gerados da fonte; o gate dela
  são os specs de conteúdo (`src/app/languages/mandarin-content.spec.ts`), e o modelo de dados
  (dicionário + parágrafos segmentados) não é compartilhado com as lições de ML. Ver
  [`src/app/languages/README.md`](src/app/languages/README.md).
- **A seção de Experimentos também não é pipeline.** Os módulos são JSON autorado; o gate dela é
  `src/app/lab/lab-content.spec.ts`. Ver [`src/app/lab/README.md`](src/app/lab/README.md).
- **O portfolio** (`../portfolio/`) é o outro app do workspace.

## Armadilhas conhecidas

1. **Rodar comando da pasta errada.** Sem `package.json` aqui e sem `defaultProject` no
   workspace, `ng serve` e `ng build` puros falham — e a mensagem do CLI sugere "mudar para a
   pasta do projeto", conselho que também não funciona neste layout. Sempre da raiz, nomeando o
   projeto.
2. **`ng test` grava em `dist/test-out/`, na raiz do monorepo** — não dentro do projeto. Um
   ambiente que só permite escrever em `projects/ml-platform/` vê `ENOENT` antes de qualquer teste.
3. **Specs moram em `src/`, inclusive os do motor.** O builder do Karma só coleta sob o
   `sourceRoot` do projeto, então um spec em `libs/` é invisível. A explicação inteira está em
   [`src/app/ml-engine/README.md`](src/app/ml-engine/README.md).
4. **Mudar a fonte reabre `keyFormulas`.** Reextrair uma seção pode trocar a grafia de um operador
   (`\dim` → `\text{dim}` → `\operatorname{dim}`), e aí o gate recusa toda lição que cita aquela
   seção até a fórmula ser recopiada. Não é regressão: é a regra de notação funcionando.
5. **Os números deste README envelhecem; os comandos não.** Se algum divergir, o gate é a fonte e
   este arquivo está velho — prefira citar a saída de `npm run validate:manifests` a repetir o
   número.

## Deploy

Na raiz do monorepo, `vercel.json` executa o build de produção e o gate que gera os arquivos
de descoberta antes de publicar `dist/ml-platform/browser`. O host canônico usado nos metadados
e no sitemap é `https://www.visualab.dev`, definido em
[`src/app/page-metadata.ts`](src/app/page-metadata.ts).

As páginas públicas e os aliases são servidos pelos HTMLs pré-renderizados. A Vercel serve
`404.html` para endereços inválidos. A exceção são URLs de Experimentos compatíveis com
o contrato v1 cujo ID de módulo não está no catálogo empacotado. Elas recebem
`index.csr.html` com `noindex` e o navegador decide se o módulo está salvo localmente.
Para verificar respostas de um preview ou domínio após o deploy, rode
`node scripts/verify-seo-build.cjs --origin https://www.visualab.dev` nesta pasta
com o build local do mesmo código.

O CI (`../../.github/workflows/ci.yml`) roda em todo PR para `main` com
`validate:manifests`, `ng test` e builds de produção dos dois apps. O build do VisuaLab roda
também o gate de SEO e gera o sitemap e o robots.txt.

## Convenções

- **Idioma:** docs e conteúdo em pt-BR; identificadores, comentários de código e mensagens de
  commit em inglês. Os termos técnicos aparecem em inglês entre parênteses na primeira aparição.
- **Nunca edite um trecho extraído.** Se o conteúdo está errado, a extração é regerada. A única
  exceção é a normalização de headings, que é endereço e formato, não conteúdo.
- **Decisão sem registro é opinião.** As escolhas deste projeto estão datadas e justificadas nos
  READMEs, com o que foi medido e o que ficou em aberto. Ao mudar uma delas, mude o registro —
  e mova as pendências que ela fecha.

## Próximos passos

**Ciclo prioritário:** consolidar SEO-01–03, conferir o aceite dessas entregas após
publicação, concluir o aceite da VD-02, seguir com SEO-04, retomar a VD-05 e integrar SEO-05–08 às
melhorias transversais de UX e conteúdo. Acompanhar os dois planos em
[`docs/UX_DIDATICA_ROADMAP.md`](docs/UX_DIDATICA_ROADMAP.md) e [`docs/SEO_ROADMAP.md`](docs/SEO_ROADMAP.md).

Em linguagem de produto. A lista completa, com o motivo de cada item, está em
[`src/app/lab/README.md`](src/app/lab/README.md#ideias-para-o-futuro).

- **Backup de módulos e progresso em arquivo.** Hoje o que o aluno importa some se os dados do
  navegador forem limpos.
- **Mais experimentos.** Huffman, Zipf, Fourier, caos e geometria, cada um como tipo novo no motor.
- **Ponte entre Línguas e teoria da informação.** Entropia e frequência de caracteres num texto de
  mandarim.
- **Conferência visual da seção Experimentos no navegador.** Os specs testam DOM e números, não o
  visual, e isso ainda não foi feito.
- **Percurso sugerido entre módulos.** Um mapa para quem não sabe por onde começar, sem obrigar ordem.
