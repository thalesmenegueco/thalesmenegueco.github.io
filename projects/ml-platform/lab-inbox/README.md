# lab-inbox — a caixa de entrada dos Experimentos

Coloque aqui o que você quer levar para a seção [Experimentos](../src/app/lab/README.md) do
VisuaLab: um módulo em JSON, ou um experimento novo em HTML/CSS/JS. A pasta fica **fora de
`src/`** de propósito (como `brand/`): nada daqui entra no bundle, é material de origem.

## Como usar

1. Solte o arquivo (ou uma pasta) aqui. Pode ser sujo: um protótipo de uma página só serve.
2. Peça: `/portar-experimento <nome do arquivo ou pasta>`.
3. A skill [`portar-experimento`](../../../.claude/skills/portar-experimento/SKILL.md) classifica a
   entrada, porta, roda os testes e o build, e move o original para [`portados/`](portados/).

Dois casos, e a diferença importa:

| O que você traz | O que acontece | Custo |
| :--- | :--- | :--- |
| Um **módulo** em JSON v1 que usa só os tipos de experimento registrados | o JSON vai para `src/app/lab/modules/` e é registrado em `lab-catalog.ts` | baixo, sem código novo |
| Um **experimento novo** (simulação, gráfico, visualização) | vira um tipo novo no motor: matemática pura + spec + componente + um módulo que o use | médio, é código Angular |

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
