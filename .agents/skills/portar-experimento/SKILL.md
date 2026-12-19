---
name: portar-experimento
description: Porta um experimento ou módulo da pasta lab-inbox/ (HTML/CSS/JS ou JSON) para a seção Experimentos do VisuaLab, em Angular. Use quando o usuário colocar algo em lab-inbox/ e pedir para integrar, portar ou publicar.
argument-hint: <nome do arquivo ou pasta dentro de lab-inbox/>
disable-model-invocation: true
---

# Portar um experimento para o VisuaLab

Argumentos: `$ARGUMENTS` (um arquivo ou pasta dentro de `projects/ml-platform/lab-inbox/`).

A seção Experimentos vive em `projects/ml-platform/src/app/lab/`. O contrato dela é o JSON v1
(`MODULE_SPEC.md`), e o motor só renderiza os tipos de experimento que existem em código. Por isso
há **dois casos**, e o primeiro passo é descobrir em qual você está.

## Passo 0: ler a entrada e classificar

Leia só o que está em `lab-inbox/$ARGUMENTS`. Não explore o resto do repositório antes de classificar.

| O que veio | Caso | O que fazer |
| :--- | :--- | :--- |
| Um `.json` no formato v1 que usa só os 6 tipos (`entropy`, `surprise`, `bits`, `rle`, `log`, `function`) | **A. Módulo** | só conteúdo, nenhum código novo |
| Um `.json` que pede um `type` que não existe | **B. Módulo + experimento novo** | portar o experimento, depois o módulo |
| `.html` / `.css` / `.js` com uma simulação ou visualização interativa | **B. Experimento novo** | portar para Angular e, se não houver módulo, criar um mínimo |
| `.html` que é um app inteiro (vários experimentos, mapa, importador) | **C. Pacote** | liste os experimentos que ele contém e **pergunte** quais portar antes de mexer em código |

Se a classificação não for óbvia, diga qual caso você entendeu em duas linhas e siga; só pergunte no
caso C ou se a simulação não couber no modelo descrito em "O limite do motor".

## Caso A: módulo em JSON

1. Valide mentalmente contra `src/app/lab/MODULE_SPEC.md` (leia-o) e confira os **índices `correct`**
   e os cálculos das fórmulas: o validador não pega resposta errada, só índice fora da faixa.
2. Copie o JSON para `src/app/lab/modules/<id>.json` (o nome do arquivo é o `id` do módulo).
3. Em `src/app/lab/lab-catalog.ts`: `import <camelCase> from './modules/<id>.json';` e acrescente
   `<camelCase> as unknown as LabModule` ao fim de `BUNDLED_LAB_MODULES`.
4. O `id` não pode repetir o de módulo incluído. `lab-content.spec.ts` valida todos os módulos
   automaticamente, então **não** é preciso escrever spec novo.
5. Rode `npm run test:headless` (da raiz do monorepo).

## Caso B: experimento novo

O padrão é **um tipo novo por experimento**, aditivo: os seis existentes e o JSON v1 não mudam.

### 1. Decida o contrato do tipo

- **`type`**: kebab-case curto, em inglês como os atuais (`entropy`, `rle`). Não reutilize um existente.
- **Faixa do slider**: `min`, `max`, `step`, `integer`. Todo experimento tem um controle principal,
  que o JSON chama de `initial`.
- Se o experimento precisa de mais parâmetros que `initial` (como `coefficients` no tipo `function`),
  acrescente **campos opcionais** em `LabExperiment` e valide-os no validador **só para o seu tipo**.
  Nunca torne obrigatório um campo novo para os tipos antigos.

### 2. Arquivos a tocar, nesta ordem

| Arquivo | O que entra |
| :--- | :--- |
| `lab.types.ts` | o tipo em `LAB_EXPERIMENT_TYPES`, a faixa em `LAB_EXPERIMENT_RANGES`, campos opcionais em `LabExperiment` |
| `lab-math.ts` | a **matemática pura** do experimento (sem DOM, sem signals) |
| `lab-math.spec.ts` | números conhecidos: valores que dá para calcular à mão, casos de borda, simetrias |
| `lab-validator.ts` | só se houver campos novos: a validação deles dentro de `validateExperiment`, atrás de `if (type === '<novo>')`. A faixa de `initial` já é validada em geral |
| `lab-experiment.component.ts` | os `computed` do novo tipo, no mesmo estilo dos existentes |
| `lab-experiment.component.html` | um novo `@case ('<novo>')` dentro do `@switch (type())` |
| `lab-experiment.component.scss` | só o que os estilos atuais não cobrem |
| `modules/<id>.json` + `lab-catalog.ts` | um módulo que **use** o tipo (obrigatório: um tipo sem módulo é código morto) |
| `MODULE_SPEC.md` | a linha do tipo na tabela "Experimentos disponíveis" e o campo novo, se houver |

### 3. Como traduzir o HTML/CSS/JS de origem

- **Separe a matemática da interface.** O que no protótipo está misturado em `innerHTML` vira função
  pura em `lab-math.ts` (testável) e `computed` no componente.
- **Nunca `innerHTML`, `[innerHTML]`, `bypassSecurityTrust*`, `eval` ou `new Function`.** Gráficos são
  SVG escrito no template com `[attr.*]`, como os atuais. O JSON é conteúdo de terceiros.
- **Sem dependências novas e sem rede.** Se o protótipo usa uma biblioteca (d3, Chart.js, p5), reescreva
  com SVG/canvas simples; se não for razoável, pare e pergunte.
- **Estado local com signals.** `value = linkedSignal(() => this.experiment().initial)` é o controle
  principal; estados derivados do `value` usam `linkedSignal`/`computed`, para que trocar de lição
  reinicie tudo sem código de limpeza. `Math.random` só dentro de `linkedSignal`/handler, nunca em
  `computed`.
- **Cores só por variável CSS** (`--color-study-teal`, `--color-accent-warm`, `--color-accent-secondary`,
  `--color-text-muted`, `--color-border`, `--color-surface`): a seção herda o tema escuro da plataforma.
  Não copie as cores do protótipo.
- **Acessibilidade mínima:** todo controle com `<label for>`, todo `<svg>` com `role="img"` e
  `aria-label`, texto de resultado em `aria-live` quando muda por ação do usuário.
- Padrão de código do app: componentes `OnPush`, `input.required()`, sem `NgModule`, strict templates.
  Comentários e identificadores em inglês; textos para o aluno em pt-BR.

### O limite do motor

O componente é centrado **em um slider** (mais, no máximo, botões de ação como o "Novo alvo" do `bits`).
Cabem: curvas, distribuições, grades, sequências, contagens. **Não cabem** sem decisão do usuário:
vários controles independentes, arrastar com o mouse numa tela, animação contínua com `requestAnimationFrame`,
áudio, câmera. Nesses casos **descreva o que o motor teria de ganhar** (um campo `controls`, um
componente de experimento por arquivo, etc.), dê a estimativa de custo e pergunte antes de implementar.

## Fechamento (os dois casos)

1. Da **raiz do monorepo**: `npm run test:headless` e `npx ng build ml-platform --configuration production`.
   Reporte os números reais (a suíte tinha 208 SUCCESS com 1 ignorado em 2026-12-17). Não diga "passou"
   sem ter rodado.
2. Mova a entrada processada para `lab-inbox/portados/<nome>/` (nunca apague o original do usuário) e
   acrescente uma linha à tabela de `lab-inbox/README.md` (data, nome, caso A/B, o que virou).
3. Em `src/app/lab/README.md`, seção de registro: uma linha datada com o que foi portado, e o que ficou
   de fora e por quê.
4. **Não faça commit.** Resuma: o que foi portado, o que mudou no motor, o que não coube.
5. Se algo não foi verificado em navegador, diga: os specs testam DOM e matemática, não o visual.

## O que não fazer

- Não reescrever o conteúdo pedagógico do usuário (perguntas, explicações, feedbacks). A tarefa é
  portar. Se achar um erro de conteúdo (resposta errada, fórmula inconsistente), **aponte e pergunte**.
- Não mudar os seis tipos existentes nem o formato JSON v1.
- Não mexer na home, no catálogo de cursos nem no pipeline de manifestos.
- Não persistir nada novo em `localStorage` sem registrar a chave no README do `lab/`.
