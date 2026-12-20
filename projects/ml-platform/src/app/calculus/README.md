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
A [linha de base](../../../docs/UX_DIDATICA_BASELINE.md) registra o que foi executado e
a matriz de aceite ainda pendente.

## Navegação (VD-03, 2026-12-20)

O menu persistente e o link contextual “Todos os módulos de Cálculo” no shell
retornam para `/#calculo`, em vez de exigir voltar ao topo da home. As rotas
canônicas e seus aliases identificam a mesma área por metadados. Os três módulos,
seus estados internos e seu progresso permanecem inalterados.
