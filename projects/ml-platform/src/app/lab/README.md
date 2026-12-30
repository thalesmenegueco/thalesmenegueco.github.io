# lab — a seção de Experimentos

Um tema por vez, sem compromisso de curso. Cada módulo é um conjunto de lições que parte de uma
pergunta, deixa o aluno mexer num experimento e só depois dá nome à fórmula: pergunta → experimento
→ fórmula. Módulos são soltos, não há ordem entre eles e nenhum deles cobra conclusão para o
próximo. Um módulo nasce de um arquivo JSON escrito numa conversa (ver `MODULE_SPEC.md`) e entra no
site por importação em `/experimentos`, ou por inclusão no repositório. Nada aqui passa pelo
pipeline de lições de ML: o conteúdo é autorado, e o gate dele são os specs, não `validate:manifests`.

## Princípio editorial

Cada experimento parte de um fenômeno intrigante da ciência, da natureza ou da ficção,
tornando a matemática uma ferramenta de investigação, em vez de apresentá-la como um fim
em si mesma. Formule uma pergunta observável, permita manipular o fenômeno, proponha uma
descoberta e só então formalize o conceito. Uma referência de ficção deve contextualizar
a investigação, sem confundir o modelo matemático com o universo ficcional.

## A decisão: seção própria, fora do catálogo e fora do pipeline (2026-12-17)

O hub de matérias (`studies/`) lista `StudySubject`s, e o contrato deles vem de `@shared/learning`:
um `ModuleKind` com o vocabulário das exatas e chaves de progresso em `@shared/progress`. Um módulo
de Experimentos não tem livro-fonte, não tem manifesto e não tem o mesmo critério de conclusão.

Três saídas estavam na mesa:

| | O que é | O que custava |
| :--- | :--- | :--- |
| (a) Esticar o catálogo | um `StudySubject` por módulo, ou um "Experimentos" com módulos dentro | a etiqueta de `kind` mentiria, e o progresso teria de caber numa chave de lição que não foi feita para módulos importados |
| (b) Entrar no pipeline | o módulo vira manifesto e passa por `validate:manifests` | o pipeline pede `sourceRefs` num livro, e um módulo de Experimentos é JSON autorado em chat: não há fonte para citar |
| **(c) Seção própria** ← **escolhida** | pasta `src/app/lab/`, rotas próprias, catálogo local `lab-catalog.ts` | rotas escritas à mão (ver abaixo) |

**Por que (c):** o módulo é um JSON autorado num chat, sem livro-fonte, e o que pode dar errado é
outra coisa: um índice de resposta fora do lugar, um `initial` fora da faixa, um experimento que
não existe. O gate para isso é `lab-content.spec.ts`, que roda todo módulo incluído pelo mesmo
validador usado na importação. A seção também não toca `@shared/*`: ela tem o próprio contrato
(`lab.types.ts`) e o próprio armazenamento (`visualab-lab-v1`).

**Custo aceito:** as duas rotas (`/experimentos` e `/experimentos/:moduleId/:lessonId`) são escritas
à mão em `app.routes.ts`. Não há geração a partir do catálogo, porque um módulo não tem endereço
próprio antes de existir: o `:moduleId` é resolvido no store, no carregamento da página.

## O formato

O formato v1 está descrito em [`MODULE_SPEC.md`](MODULE_SPEC.md), que é a especificação para quem
autora (estrutura obrigatória, limites, os tipos de experimento e suas faixas, pedagogia). A
mesma regra existe em forma de tipos em [`lab.types.ts`](lab.types.ts), e
[`lab-validator.ts`](lab-validator.ts) é quem a aplica em tempo de execução. Se a spec e o validador
divergirem, o validador é o que a página aceita, e a spec está velha.

### Feedback e pistas (VD-02)

O quiz informa imediatamente o resultado da alternativa selecionada, com uma região viva
para anúncio por tecnologias assistivas. O módulo-piloto **A matemática dos ciclos** (seis
lições) usa a extensão opcional v1 `quiz.optionFeedback` para pistas por distrator e
`quiz.retryHint` para uma segunda pista voluntária. `quiz.feedback` explica o acerto.
Sem as extensões, o quiz v1 continua aceito e recebe a orientação geral ao errar.
`lab-quiz.ts` distingue ausência de resposta, erro e acerto; o validador confere textos
e alinhamento de índices. Pistas e escolhas são reiniciadas ao trocar de lição.
Não há penalidade, mudança de gabaritos, alteração das chaves nem conclusão automática
ao selecionar uma alternativa. O critério anterior, inclusive para revisão, permanece.
As demais lições não foram reautoradas nesta entrega; o novo formato está disponível
para adoção após aceite do piloto (ver [especificação](MODULE_SPEC.md)).

## Como criar um módulo

1. **Gerar.** Abra um chat novo, anexe `MODULE_SPEC.md` e use o texto de [`PROMPT.md`](PROMPT.md),
   trocando `[TEMA]`. O resultado é um arquivo `.json` UTF-8.
2. **Importar para testar.** Em `/experimentos`, abra **Importar um módulo próprio**, abaixo dos cartões, e escolha o arquivo.
   Se algo estiver fora do contrato, a página diz qual lição e qual campo, e nada é salvo. O módulo
   importado fica só neste navegador.
3. **Guardar no repositório (opcional).** Coloque o JSON em `modules/` e acrescente o import em
   `lab-catalog.ts`, no array `BUNDLED_LAB_MODULES`. Adicione o ID em uma ou mais trilhas
   de `lab-tracks.ts`: o mesmo módulo pode aparecer em várias trilhas, com progresso compartilhado.
   Rode `npm run test:headless` da raiz, porque `lab-content.spec.ts` é quem
   confirma que o módulo incluído cumpre o contrato.

Um experimento que o módulo pede e que não está na lista de tipos não se resolve com JSON. Ele exige
código no motor (ver a seção de armadilhas).

## Como trazer um experimento novo

Há dois caminhos, e a diferença é o custo. O ponto de entrada é a caixa de entrada
[`lab-inbox/`](../../../lab-inbox/README.md), fora de `src/` e fora do bundle: solte o arquivo lá e
peça `/portar-experimento <nome>`. A skill mora em `.claude/skills/` na raiz do monorepo
([`SKILL.md`](../../../../../.claude/skills/portar-experimento/SKILL.md)) e classifica a entrada
antes de mexer em código.

| O que você traz | O que acontece | Custo |
| :--- | :--- | :--- |
| **Módulo JSON** que usa só os tipos registrados | o JSON vai para `modules/`, é registrado em `lab-catalog.ts` e associado a uma ou mais trilhas em `lab-tracks.ts` | baixo, sem código novo no motor |
| **Experimento novo** (um tipo que não existe) | vira um tipo no motor: matemática pura em `lab-math.ts`, spec, componente e um módulo que o use | médio, é código Angular |

Um módulo que pede um `type` fora da lista é rejeitado na importação; o caminho para ele é o segundo
caso. Para gerar o JSON, use `MODULE_SPEC.md` e `PROMPT.md`, como na seção acima.

**Limite do motor.** Um experimento é um slider, mais no máximo botões de ação. Curvas,
distribuições, sequências, grades e contagens cabem. Vários controles independentes, arrastar com o
mouse, animação contínua, áudio e câmera **não cabem** hoje: a skill descreve o que o motor teria de
ganhar e pergunta antes de implementar. É o item (f) de [Ideias para o futuro](#ideias-para-o-futuro).

## Trilhas de experimentos

Desde HOME-04, a home exibe Experimentos como primeira seção do catálogo, antes de Cálculo.
Cada cartão de trilha mostra
ícone SVG (em `public/icons/`, com a identidade visual do Cálculo), título, pergunta investigativa, até três
conceitos, quantidade de módulos e o link **Explorar trilha**. Desde HOME-03, os cartões
ocupam duas colunas no desktop e uma até 720 px; a trilha filtrada apresenta todos os seus
conceitos no cabeçalho. Desde HOME-06, a mesma pergunta abre o cartão da home e
o cabeçalho do hub filtrado; é um convite à investigação, não uma lista de conceitos.
Os metadados vivem em `lab-tracks.ts`:
`id`, `title`, `question`, `icon`, `concepts` e `moduleIds`. A contagem vem de
`moduleIds.length`; a prévia usa os primeiros três elementos de `concepts`, em ordem
editorial. A home não importa o JSON das lições, mantendo o carregamento lazy.

Trilhas iniciais:

| Trilha (ID) | Módulos (IDs) |
| :--- | :--- |
| Matemática e padrões (`matematica-e-padroes`) | `natureza-das-funcoes`, `matematica-dos-ciclos`, `da-ordem-ao-caos`, `quando-o-simples-se-torna-complexo` |
| Entre a ordem e a complexidade (`entre-a-ordem-e-a-complexidade`) | `quando-o-simples-se-torna-complexo`, `da-ordem-ao-caos` |
| Informação e mundo digital (`informacao-e-mundo-digital`) | `natureza`, `realidade-em-bits`, `arquitetura-da-linguagem` |
| Linguagem e informação (`linguagem-e-informacao`) | `arquitetura-da-linguagem` |

**Comportamento:**
- O menu Experimentos abre `/experimentos` sem filtro; o retorno do hub aponta
  para `/#experimentos`. A home chama a ação geral de “Ver todos os experimentos”.
- A importação fica abaixo dos módulos, em um painel nativo recolhível “Importar um
  módulo próprio”; o formato v1 e a lista de tipos ficam em uma subseção técnica
  recolhível. O campo de arquivo permanece acessível por teclado, e mensagens de
  erro permanecem no painel. O contrato e a validação não mudaram (VD-03).
- O card mostra “Começar” quando não há lição concluída, “Continuar” quando há
  pendências e “Revisar” quando todas estão concluídas; o último abre a primeira
  lição como antes. A VD-03 não mudou o progresso; a continuidade foi acrescentada na VD-04.
- `/experimentos?trilha=<id>` filtra os módulos pelo ID da trilha. O hub oferece links para
  alternar entre as trilhas e para **Todos os módulos**.
- `/experimentos` sem filtro (ou com um ID de trilha desconhecido) mostra todos os módulos uma
  única vez, inclusive os importados localmente. A importação continua disponível no hub;
  módulos importados não são associados automaticamente às trilhas editoriais.
- Ao abrir uma lição de uma trilha, o parâmetro `trilha` é preservado na navegação entre lições
  e no retorno ao hub. Sem esse parâmetro, as URLs das lições permanecem as mesmas.
- As trilhas são agrupamentos temáticos, não um currículo obrigatório: não há ordem nem bloqueio
  entre módulos. Um mesmo ID pode ocorrer em várias trilhas (como `arquitetura-da-linguagem`),
  sem duplicar o conteúdo nem o progresso. O formato JSON v1 e a chave de armazenamento continuam
  iguais; a associação é editorial, não um campo novo do JSON.

**Manutenção:** para cada módulo incluído no site, registre o JSON uma única vez no catálogo e
adicione seu ID a pelo menos uma trilha. Para criar uma trilha, adicione uma entrada em
`LAB_TRACKS` e o respectivo ícone em `public/icons/`. Escreva uma única pergunta breve
que possa ser investigada nas lições efetivamente disponíveis, sem prometer módulos futuros.
O teste de conteúdo exige IDs e perguntas de trilha únicos, pergunta não vazia, ao menos
um módulo por trilha, IDs de módulos válidos e sem repetição dentro da mesma trilha, e
cobertura de todos os módulos incluídos. A correspondência pedagógica entre a pergunta
e as lições deve ser conferida editorialmente. A associação entre trilhas admite sobreposição.
Desde SEO-02, regenere o [índice leve](../progress/README.md) ao alterar os IDs, títulos
ou perguntas de abertura das lições públicas: esses campos geram os metadados sem expor
respostas antecipadas. Módulos importados no navegador permanecem fora do SEO público.

Ao adicionar ou renomear um módulo empacotado, atualize também a lista de IDs reservados
no rewrite de Experimentos em `../../../../../vercel.json`, na raiz do monorepo.
Endereços inválidos para esses módulos retornam 404. Endereços com dois IDs v1 de
módulos não empacotados abrem o Angular com `noindex`, pois só o navegador pode consultar
os módulos importados pelo aluno.

## Mapa dos arquivos

| Arquivo | Papel |
| :--- | :--- |
| `lab.types.ts` | o contrato v1 como tipos; `LAB_EXPERIMENT_TYPES` (a fronteira do que um módulo pode pedir), `LAB_EXPERIMENT_RANGES` (faixa e passo de cada tipo) e `LAB_LIMITS` |
| `lab-validator.ts` | `validateLabModule` e `parseLabModule`: o único lugar que decide se um módulo entra. Usado na importação, no carregamento do store e no gate |
| `lab-math.ts` | a aritmética dos experimentos, pura e sem DOM: H(p), autoinformação, polinômio, RLE, intervalo da busca binária, círculo, ondas e mapa logístico |
| `lab-store.ts` | `LabStore`: módulos importados e progresso, persistidos em `visualab-lab-v1`; `LAB_STORAGE_KEY` |
| `lab-storage.ts`, `lab-summary.ts` | leitura e validação v1 compartilhadas, resumo leve sem os JSON incluídos |
| `lab-tracks.ts` | metadados das trilhas para a home e os filtros do hub; sem carregar JSON |
| `lab-catalog.ts` | `BUNDLED_LAB_MODULES`, a lista dos módulos que vêm com o site |
| `modules/natureza.json` | o módulo inicial: 6 lições sobre informação, bit, surpresa, entropia, redundância e log |
| `modules/natureza-das-funcoes.json` | 6 lições de pré-cálculo sobre funções polinomiais, domínio, imagem, crescimento, raízes e simetria |
| `modules/matematica-dos-ciclos.json` | 6 lições sobre radianos, projeções, periodicidade e parâmetros de ondas |
| `lab-cycle-visual.component.*` | visualização de círculo unitário sincronizado com seno/cosseno e comparação de ondas |
| `modules/arquitetura-da-linguagem.json` | 6 lições sobre frequência, Zipf, contexto, redundância, Markov e entropia de textos |
| `lab-language-corpus.ts` | quatro histórias HSK 1, traduções e segmentação compartilhadas da seção Línguas, e versões inglesas |
| `lab-language-math.ts` | contagem Unicode, distribuição, sucessores, entropias, máscaras e geração pseudoaleatória |
| `lab-language-visual.component.*` | gráficos, texto interativo, geração e métricas de linguagem |
| `modules/realidade-em-bits.json` | 6 lições sobre resolução, profundidade, canais RGB, RLE, quantização com perdas e reconstrução |
| `lab-image-math.ts` | geração de raster original, redução, ampliação, quantização, máscara RGB, codificação/decodificação RLE e diferenças |
| `lab-image-visual.component.*` | comparação de imagens por canvas, paleta, sequências e métricas |
| `modules/da-ordem-ao-caos.json` | 6 lições sobre iteração, pontos fixos, ciclos, bifurcações e sensibilidade |
| `lab-logistic-visual.component.*` | diagrama em teia, trajetórias, bifurcação amostrada e comparação de condições iniciais |
| `modules/quando-o-simples-se-torna-complexo.json` | 4 lições sobre autômatos elementares, 256 regras, distância de Hamming e emergência no Jogo da Vida |
| `lab-cellular-math.ts` | regras elementares, histórico, distância de Hamming e Jogo da Vida, atualizações simultâneas com exterior inativo |
| `lab-cellular-visual.component.*` | diagramas espaço-tempo, tabela de transições, diferenças entre sementes e grade bidimensional |
| `testing/funcoes-exemplo.json` | fixture de importação (módulo de funções). Não é incluído; é o arquivo que os specs importam |
| `lab-hub.component.*` | `/experimentos`: um card por módulo (incluído ou importado), filtros de trilha por query param, botão Importar, remover módulo importado |
| `lab-lesson.component.*` | `/experimentos/:moduleId/:lessonId`: pergunta, intro, experimento, observe, fórmula, explicação, ponte, exercício e conexão; "Continuar" só libera depois do acerto |
| `lab-experiment.component.*` | o experimento: um slider sobre os tipos registrados, com o gráfico ou a visualização de cada um |
| `MODULE_SPEC.md` | a especificação de autoria, para anexar num chat |
| `PROMPT.md` | o prompt de autoria que acompanha a spec |
| `lab-math.spec.ts`, `lab-validator.spec.ts`, `lab-content.spec.ts`, `lab-store.spec.ts`, `lab.routing.spec.ts` | o gate (ver a seção de gate) |
| `README.md` | este arquivo |

## Persistência

- A chave é **`visualab-lab-v1`** em `localStorage`. Ela não reutiliza a do protótipo avulso
  (`information-lab-v1`), para que os dois nunca se sobrescrevam.
- O que é salvo: **só os módulos importados** e o **mapa de lições concluídas** (chave
  `módulo/lição`). O formato desta chave não mudou. Posições de retomada são gravadas separadamente.
- **Módulos incluídos nunca persistem.** Eles vêm de `BUNDLED_LAB_MODULES` a cada carregamento, então
  uma correção no JSON do repositório chega sem migração.
- Ao carregar, **cada módulo armazenado é validado de novo** com `validateLabModule`. Um módulo
  corrompido ou editado à mão é descartado em silêncio, sem derrubar a página. Um módulo importado
  com o ID de um incluído também é descartado.
- Progresso que não seja `true` é ignorado no carregamento.
- Remover um módulo importado apaga o módulo, o progresso dele e sua referência de retomada.
  Remover um incluído não faz nada.
- VD-04: a visita à lição registra o módulo, a lição e a trilha válida em `LearningSession`
  (ver [contrato](../progress/README.md)); o hub mantém a primeira pendente como ação principal
  e oferece a última lição não concluída quando diferente. Módulos concluídos oferecem revisão.
  `lab-storage.ts` valida o formato legado também para o resumo leve; `LabSummary` conta
  somente IDs de lições válidas, incluindo módulos importados, uma vez por módulo/lição, nunca
  por trilha. Não importa os JSON de módulos incluídos para a home.
- Se a escrita falhar (armazenamento cheio ou bloqueado), a página `/experimentos` mostra um aviso de
  que o progresso não está sendo salvo neste navegador. O resumo em memória ainda é utilizável
  durante a sessão; ao recarregar o que não foi escrito pode ser perdido.

## Segurança

Todo texto de módulo é renderizado como **texto**, por interpolação do Angular (`{{ ... }}`). Não há
`innerHTML`, não há `[innerHTML]` e não há `bypassSecurityTrust*` em `src/app/lab/`. Por isso um
JSON importado não executa nada: uma `<script>` ou um `<img onerror>` dentro de `intro` aparece
como os caracteres `<script>`, e só isso. A única coisa que um módulo pode pedir ao motor é um dos
tipos da lista fechada.

## Gate

O que cada spec cobre:

| Spec | O que cobre |
| :--- | :--- |
| `lab-cellular-math.spec.ts` | convenção binária, regras 0/30/90/255, propagação de diferenças, bordas, bloco, oscilador e planador |
| `lab-math.spec.ts` | a aritmética: entropia (H(0,5) = 1, simetria, extremos), autoinformação (1 bit a cada metade), polinômio com coeficientes de grau crescente, mapeamento do slider para x ∈ [−5, 5], as 32 células do RLE, o intervalo da busca binária, ângulos, parâmetros de ondas, órbitas e ciclos logísticos |
| `lab-validator.spec.ts` | o contrato inteiro: cabeçalho, 1 a 100 lições com ID único, campos de texto, tipo de experimento desconhecido, faixa e inteiridade de `initial`, `coefficients` só no tipo function, 2 a 8 opções, `correct` como índice válido, JSON inválido e arquivo acima de 2 MB |
| `lab-content.spec.ts` | todo módulo incluído passa por `validateLabModule`; os IDs incluídos são únicos; a fixture de funções é válida; e a fixture não colide com um ID incluído; as trilhas têm IDs válidos e cobrem todos os módulos incluídos, podendo se sobrepor |
| `lab-store.spec.ts` | estado inicial sem progresso; marcar lição como feita e persistir; importar, persistir e recusar ID repetido (inclusive o de um incluído); remover módulo com o progresso dele, nunca um incluído; descartar módulo corrompido; sobreviver a `localStorage` ilegível |
| `../studies/studies.component.spec.ts` | ordem das quatro seções da home, prévia compacta em Matemática para Machine Learning, cartões de trilha com ícones, até três conceitos e links filtrados |
| `lab.routing.spec.ts` | as duas rotas são lazy; o hub sem filtro tem um card por módulo; filtros de trilha mostram o subconjunto correto e compartilham progresso; trilha inválida mostra todos; o contexto da trilha é preservado ao navegar por lições; uma lição abre com título e experimento; "Continuar" fica travado até o acerto; concluir grava o progresso e avança; módulo inexistente mostra aviso em vez de página vazia; a rotação e a frequência atualizam as visualizações e reiniciam o controle ao trocar de lição |

O que o gate **não** cobre: se o conteúdo está bem explicado, se a pergunta da lição é boa, se o
feedback do exercício é didático, e se a fórmula está correta além do que a validação de estrutura
enxerga. Número errado num `correct` é pego; uma fórmula errada num `formula` não é. Isso é revisão
humana.

## Fora de escopo: o que não foi portado do protótipo

O protótipo avulso (`information-lab`, um `index.html` com o motor antigo) foi a fonte desta
portagem. Ele **nunca foi versionado no git**: a pasta `ideia/` onde ele vivia foi removida do
repositório, e não há cópia no histórico. A cópia que restou (byte a byte, conferida por sha256) está
em `~/Documentos/information-lab-prototipo/`, fora do repositório. Estas funções dele **não** existem na seção:

- **Backup e restauração em arquivo** ("Exportar progresso e módulos" / "Restaurar backup"). O
  progresso e os módulos importados vivem só no `localStorage`. Não há exportação.
- **Tema claro próprio** (o botão "Tema" do protótipo). A seção segue o tema da plataforma.
- **Mapa lateral** com a lista de todas as lições e a barra "N de M concluídas", e a tela de
  "horizontes de estudo". A navegação é o hub e o "Continuar" de cada módulo.

## Armadilhas

1. **Experimento novo exige código.** Um JSON não cria um tipo de experimento. Um módulo que pede
   `"type": "fourier"` é rejeitado na importação, com a lista dos tipos aceitos na mensagem. Para
   aceitar um tipo novo é preciso um componente, a entrada em `LAB_EXPERIMENT_TYPES`, a faixa em
   `LAB_EXPERIMENT_RANGES`, a validação em `lab-validator.ts` e o ramo em
   `lab-experiment.component`. Os tipos existentes ficam, e o armazenamento e o JSON v1 não mudam.
2. **`initial` fora da faixa é rejeitado.** Essa regra é mais estrita que o protótipo, que deixava o
   navegador ajustar o slider em silêncio e mostrava ao aluno um número diferente do que o módulo
   pediu. Um `bits` com `initial: 7` ou um `surprise` com `initial: 0` não entram.
3. **O módulo importado vive só no navegador onde foi importado.** Não há sincronização entre
   dispositivos, e limpar os dados do site apaga módulos e progresso. Para compartilhar um módulo,
   compartilhe o arquivo JSON, não o navegador.
4. **Um ID de módulo é também a chave do progresso.** Por isso ele não pode repetir o de um incluído
   nem o de outro importado. Trocar o ID de um módulo faz dele outro módulo, sem o progresso do
   anterior.
5. **A home lê os metadados das trilhas, não os módulos.** Os cartões da home usam
   `lab-tracks.ts` e nunca importam `lab-catalog.ts`. O JSON dos módulos não entra no bundle
   inicial. Não duplique um módulo para colocá-lo em outra trilha: reusa-se o seu ID.
6. **Texto longo é rejeitado.** Cada campo de texto tem menos de 20.000 caracteres. Um `intro` muito
   longo não é truncado: o módulo inteiro falha na importação.

## Registro

Decisão sem registro é opinião. Cada mudança de desenho da seção fica aqui, com a data.

| Data | Decisão | Onde está |
| :--- | :--- | :--- |
| 2026-12-17 | **Reposicionamento do site como laboratório.** Hero, metadados e README passam a dizer "aprender explorando". O card "Lab das Palavras" virou "Línguas". | `src/index.html`, `README.md`, `src/app/languages/README.md` |
| 2026-12-17 | **Seção Experimentos criada**, em `src/app/lab/`, fora do catálogo e do pipeline. Escopo portado do protótipo: os seis tipos, o módulo `natureza` e o validador. O que ficou de fora está listado acima. | "A decisão" e "Fora de escopo" |
| 2026-12-17 | **Validador mais estrito que o protótipo**: `initial` fora da faixa é rejeitado, em vez de o navegador ajustar o slider em silêncio. | "Armadilhas", item 2 |
| 2026-12-17 | **`ideia/` removida do repositório.** O protótipo nunca tinha sido versionado. A cópia fica em `~/Documentos/information-lab-prototipo/` (sha256 de `index.html`: `2290bb96…`). | "Fora de escopo" |
| 2026-12-17 | **Caixa de entrada e skill.** Criadas `lab-inbox/` (fora de `src/`, fora do bundle) e a skill `/portar-experimento`, em `.claude/skills/` na raiz do monorepo. | "Como trazer um experimento novo" |
| 2026-12-17 | **Pré-cálculo: A natureza das funções.** Novo módulo autorado com 6 lições usando o tipo existente `function`, sem alteração no motor ou no contrato v1. | `modules/natureza-das-funcoes.json`, `lab-catalog.ts` |
| 2026-12-17 | **Pré-cálculo: A matemática dos ciclos.** Novos tipos `unit-circle` e `wave`, com um slider por lição, e módulo autorado de 6 lições. Compatíveis com JSON v1; os tipos anteriores e a persistência não mudam. | `lab.types.ts`, `lab-math.ts`, `lab-cycle-visual.component.*`, `modules/matematica-dos-ciclos.json` |
| 2026-12-17 | **Pré-cálculo: Da ordem ao caos.** Novos tipos `logistic-iteration` e `logistic-map` com vistas de trajetória, bifurcação e sensibilidade, módulo de 6 lições. Um slider por lição; amostras numéricas finitas. Compatíveis com JSON v1. | `lab.types.ts`, `lab-math.ts`, `lab-logistic-visual.component.*`, `modules/da-ordem-ao-caos.json` |
| 2026-12-17 | **A realidade em bits.** Módulo de 6 lições e seis tipos de experimentos de raster. Dados originais calculados localmente, um slider por lição; tamanhos teóricos, sem dependências novas e com compatibilidade JSON v1. | `lab-image-math.ts`, `lab-image-visual.component.*`, `modules/realidade-em-bits.json` |
| 2026-12-18 | **A arquitetura da linguagem.** Seis lições e seis tipos com dados de histórias HSK 1 do VisuaLab e traduções em português e inglês. Estatísticas de amostras finitas, geração Markov com semente e botão de confirmação de lacunas. Compatível com JSON v1. | `lab-language-corpus.ts`, `lab-language-math.ts`, `lab-language-visual.component.*`, `modules/arquitetura-da-linguagem.json` |
| 2026-12-19 | **Home reorganizada e trilhas de Experimentos.** Cálculo → Experimentos → Línguas → Outros Cursos. Trilhas editoriais com ícones e conceitos, associação não exclusiva de módulos, filtro por URL e progresso compartilhado. Sem mudança do JSON v1 ou de persistência. | `studies/studies.component.*`, `lab-tracks.ts`, `lab-hub.component.*`, `lab-lesson.component.*`, `public/icons/lab-*.svg` |
| 2026-12-19 | **Princípio editorial e autômatos celulares.** Fenômeno → investigação → formalização; módulo de quatro lições, quatro tipos retrocompatíveis e trilha Entre a ordem e a complexidade. Um slider por lição, botões de atalho para regras, sem animação contínua. | `MODULE_SPEC.md`, `PROMPT.md`, `lab-cellular-math.ts`, `lab-cellular-visual.component.*`, `modules/quando-o-simples-se-torna-complexo.json`, `lab-tracks.ts` |

## Ideias para o futuro

Ideias, não compromisso: nenhuma está planejada. Cada uma diz por que importa.

- **(a) Backup em arquivo.** Exportar e restaurar módulos e progresso. O protótipo tinha; hoje o módulo
  importado vive só no `localStorage`, e limpar os dados do site apaga os dois.
- **(b) Mapa de módulos e percurso sugerido.** O protótipo tinha a tela de "Horizontes de estudo". Ajuda
  quem não sabe por onde começar, sem voltar a impor ordem: o percurso seria sugestão, não bloqueio.
- **(c) Tema claro, como o da seção de Línguas.** Só se a leitura em tela clara fizer falta. Hoje a
  seção segue o tema escuro da plataforma.
- **(d) Mais tipos de experimento.** Codificação de Huffman, ruído e correção de erro, derivada e inclinação sobre a curva de entropia, séries de Fourier, expoentes de Lyapunov,
  geometria (transformações, projeção). Cada um é um tipo novo no motor, e é o que tira um módulo do
  caso de JSON puro.
- **(e) Ampliar a ponte com a seção de Línguas.** O módulo A arquitetura da linguagem já usa quatro histórias HSK 1; no futuro, permitir escolher outros textos e níveis para comparar as distribuições.
- **(f) Experimentos com mais de um controle ou animação.** Exige estender o motor: um campo `controls`
  no JSON, ou um componente por arquivo de experimento. Sem isso, arrastar e animar ficam de fora.
- **(g) Home com "um experimento por visita".** Hoje a home apresenta trilhas temáticas. Sugerir um
  experimento por visita dá entrada sem exigir escolha, e a hero poderia mostrar um experimento vivo em
  vez de uma animação fixa.
- **(h) Refinar os filtros temáticos.** As trilhas já permitem filtrar os módulos no hub; no futuro,
  conceitos individuais poderiam funcionar como filtros adicionais.
- **(i) Compartilhar um módulo por link ou arquivo.** Hoje a única forma é mandar o JSON à mão. Um link
  evita que cada aluno importe o arquivo separadamente.
- **(j) Aproximar Cálculo e Lab.** Lições do Cálculo que já existem poderiam virar módulos de
  Experimentos, sem o pipeline. Reaproveita conteúdo pronto e leva o método para fora de ML.
- **(k) Conferência visual no navegador.** Ainda não foi feita. Os specs testam DOM e números, não o
  visual: layout, contraste e texto sobreposto podem estar errados com a suíte toda verde.

## Precisão conceitual (VD-01, 2026-12-20)

Correções pontuais nos módulos incluídos: códigos de comprimento fixo usam no mínimo
⌈log₂ N⌉ bits; no mapa logístico em [0, 1] com 0 ≤ r ≤ 4, o ponto fixo não nulo
existe para 1 < r ≤ 4 e a convergência não é necessariamente monotônica; dobrar
cada dimensão de uma imagem quadrada quadruplica o número de pixels. A curva de
autoinformação começa em p=0,01 (menor valor do controle), sem desenhar um valor finito
em p=0. A curva de entropia mantém os extremos. Schema v1, IDs, trilhas e conclusões
armazenadas não mudaram. A lição de resolução explicita que largura e altura dobram
e pede o fator que multiplica a contagem de pixels. Os resultados do gate e dos
cenários em navegador estão na [linha de base](../../../docs/UX_DIDATICA_BASELINE.md#aceite-da-vd-01-em-2026-12-26).
