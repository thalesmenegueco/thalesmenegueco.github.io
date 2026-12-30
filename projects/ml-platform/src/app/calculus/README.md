# Cálculo — teoria, aplicação e processo

Os três formatos são independentes: teoria em `calculus/`, exercícios numéricos em
`calculus-practice/` e processo guiado em `calculus-process-lab/`. Os conteúdos vivem em
`lesson-data.ts`, `problem-data.ts` e `process-data.ts`, respectivamente. IDs e chaves
de progresso de `@shared/progress` são persistidos e não devem ser renomeados.

## Precisão conceitual e checagens (VD-01, 2026-12-20)

- A exploração inicial de limite é livre (`observation`): não simula validação de tabela.
  A comparação posterior usa `range` para verificar a diferença de tempo em
  [0,05; 0,20] s. A seleção de uma faixa não demonstra, sozinha, compreensão.
- O explorador da derivada emite `{ time, velocity }`. A primeira etapa verifica o
  instante, a segunda verifica velocidade efetiva positiva. Velocidade positiva
  indica sentido de movimento, não necessariamente aceleração positiva.
- Alternativas são ordenadas editorialmente (3 certas em primeiro, 4 em segundo
  no catálogo atual); a validação usa IDs, nunca a posição.
- `parseAppliedAnswer` aceita número/string decimal ou null do input Angular e
  rejeita vazio/não finito. No exercício RC de 5 V, V'(2)=2,5/e ≈ 0,9197 V/s.
  A frenagem usa o modelo até t=4 s. O processo RC de 12 V e constante de
  tempo 3 s é outro modelo, com V'(3)=4/e ≈ 1,4715 V/s.
- Conclusões anteriores, inclusive as do capacitor, não são apagadas.

`calculus-content.spec.ts` verifica exemplos numéricos, critérios e alternativas;
`calculus.routing.spec.ts` verifica controles e resposta do capacitor em navegador.
A [linha de base](../../../docs/UX_DIDATICA_BASELINE.md#aceite-da-vd-01-em-2026-12-26)
registra a execução dos fluxos de aceite.

As alternativas usam texto com trechos matemáticos entre `$$...$$`. Assim, as
frases podem quebrar linha sem perder a notação das fórmulas. O gráfico de
posição e velocidade distingue a curva contínua de s(t), em metros, da curva
tracejada de v(t), em metros por segundo. Os indicadores abaixo do gráfico
repetem os traços junto às unidades.

## Navegação (VD-03, 2026-12-20)

O menu persistente e o link contextual “Todos os módulos de Cálculo” no shell
retornam para `/#calculo`, em vez de exigir voltar ao topo da home. As rotas
canônicas e seus aliases identificam a mesma área por metadados. Os três módulos,
seus estados internos e seu progresso permaneceram inalterados nessa entrega.

**HOME-10 (2026-12-30):** a entrada opcional `/calculo/teoria?licao=secant-to-tangent`
abre “Da secante à tangente” no passo validado da sessão. O parâmetro `licao`
é um pedido de entrada por ID do catálogo, aceito também no alias; um ID
inexistente não substitui a retomada padrão ou a lição corrente. A escolha de
outra lição ou o reset removem apenas esse parâmetro, sem nova entrada no histórico,
preservando os demais parâmetros/fragmento. O progresso anterior é preservado,
e a visita não equivale a conclusão. A rota e a canonical continuam as mesmas;
os links sem parâmetro (incluindo retomada da home) não mudaram.

## Continuidade (VD-04, 2026-12-21)

A última atividade de cada módulo e as etapas verificadas da lição teórica são
salvas por ID estável em `LearningSession` (ver [contrato](../progress/README.md)).
Cada etapa teórica tem um novo ID editorial, independente do título e da ordem.
Só etapas cuja validação foi satisfeita podem permitir retomar adiante; uma
posição inconsistente recua para a primeira checagem faltante. O exercício
aplicado e a etapa do processo retomam pelo ID; respostas, dicas e sliders
voltam a seus defaults. Sem posição válida, abre o primeiro item pendente ou
o primeiro para revisão. As listas de conclusão legadas são lidas nas mesmas
chaves, com deduplicação e filtragem de IDs obsoletos. Reiniciar progresso apaga
a lista de conclusão e as posições daquele módulo, sem limpar os outros.


## Feedback e vocabulário (VD-02, 2026-12-21)

- Os oito modelos de visualização usam títulos de conceitos em português;
  as regras de derivação e o índice leve de retomada usam o mesmo título da lição.
  Os nomes técnicos continuam nos contratos e no código.
- Nas sete questões de escolha, cada seleção mostra imediatamente o texto de
  `FormulaOption.feedback` com indicação explícita de acerto ou erro. A explicação
  formal da etapa aparece após acertar, não antes da resposta. `LessonStep.retryHint`
  é uma segunda pista opcional depois do erro; novas escolhas e etapas limpam seu estado.
- As alternativas são botões de seleção com `aria-pressed`, sem controles interativos
  aninhados; o retorno da resposta e da pista usa regiões vivas. O botão Continuar/Concluir
  ainda efetiva a checagem, e selecionar a resposta não conclui a lição.
- Nas tarefas de faixa, o retorno indica a variável e o intervalo esperado; no Cálculo
  aplicado, uma resposta numérica incorreta abre a dica específica do exercício e o
  acerto mantém a solução comentada. Editar a resposta limpa o feedback anterior.
- Sem mudança de IDs, critérios de verificação, posição de retomada ou conclusão.
  O processo guiado continua com seu fluxo próprio; mudanças de critérios pedagógicos
  e questões de transferência são VD-06.
