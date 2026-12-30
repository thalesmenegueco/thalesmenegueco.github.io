# lab-inbox — a caixa de entrada dos Experimentos

Coloque aqui o que você quer levar para a seção [Experimentos](../src/app/lab/README.md) do
VisuaLab: um módulo em JSON, ou um experimento novo em HTML/CSS/JS. A pasta fica **fora de
`src/`** de propósito (como `brand/`): nada daqui entra no bundle, é material de origem.

## Princípio editorial

Ao propor uma entrada, comece com um fenômeno intrigante da ciência, da natureza ou da
ficção. A interação deve permitir investigá-lo antes da formalização matemática, de acordo
com a [especificação de módulos](../src/app/lab/MODULE_SPEC.md).

## Como usar

1. Solte o arquivo (ou uma pasta) aqui. Pode ser sujo: um protótipo de uma página só serve.
2. Peça: `/portar-experimento <nome do arquivo ou pasta>`.
3. A skill [`portar-experimento`](../../../.claude/skills/portar-experimento/SKILL.md) classifica a
   entrada, porta, roda os testes e o build, e move o original para [`portados/`](portados/).

Dois casos, e a diferença importa:

| O que você traz | O que acontece | Custo |
| :--- | :--- | :--- |
| Um **módulo** em JSON v1 que usa só os tipos de experimento registrados | o JSON vai para `src/app/lab/modules/` e é registrado em `lab-catalog.ts` e associado a uma ou mais trilhas em `lab-tracks.ts` | baixo, sem código novo no motor |
| Um **experimento novo** (simulação, gráfico, visualização) | vira um tipo novo no motor: matemática pura + spec + componente + um módulo que o use | médio, é código Angular |

Nos dois casos, a inclusão de um módulo no repositório só fica completa quando seu ID
está em pelo menos uma trilha de `src/app/lab/lab-tracks.ts`. Escolha as trilhas conforme
os conceitos do módulo (podem ser várias), ou crie uma nova com título, uma pergunta
investigável pelas lições disponíveis (`question`), ícone, conceitos e IDs dos módulos.
Não duplique o JSON ou o ID para associá-lo a outra trilha.
Confira essa associação antes de executar o gate de conteúdo e registrar o porte.

Para gerar um módulo em JSON num chat novo, anexe
[`MODULE_SPEC.md`](../src/app/lab/MODULE_SPEC.md) e use o [`PROMPT.md`](../src/app/lab/PROMPT.md).
Se o tema precisar de um experimento que não existe, o prompt manda o chat dizer isso em vez de
inventar suporte: aí você traz o protótipo do experimento para cá.

## O limite do motor

Um experimento é **um slider** (mais botões de ação). Curvas, distribuições, sequências, grades e
contagens cabem. Vários controles independentes, arrastar com o mouse, animação contínua, áudio ou
câmera **não cabem ainda**: a skill descreve o que o motor teria de ganhar e pergunta antes.

## O que não vai aqui

- Segredos ou dados pessoais.
- Dependências pesadas: o porte reescreve com SVG simples, sem biblioteca nova.

## Registro

Uma linha por entrada processada (a skill preenche).

| Data | Entrada | Caso | O que virou |
| :--- | :--- | :--- | :--- |
| 2026-12-17 | `information-lab` (protótipo) | C, pacote | portado à mão: os 6 experimentos, o módulo `natureza` e o validador. Original guardado fora do repositório (`~/Documentos/information-lab-prototipo/`), porque nunca foi versionado |
