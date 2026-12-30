# VisuaLab — linha de base e primeira entrega de UX e didática

**Data:** 2026-12-20 · **Itens:** VD-00 e VD-01 do [plano](UX_DIDATICA_ROADMAP.md).

A [execução da VD-00 em 2026-12-26](#execução-da-vd-00-em-2026-12-26) registra o
comportamento observado em navegador na árvore de trabalho atual. As matrizes anteriores
preservam o estado de verificação de cada entrega.

O inventário abaixo é histórico. A HOME-04, de 2026-12-29, reorganizou a home
e o menu. Desde HOME-07 (2026-12-30), a ordem é Experimentos → Cálculo → Línguas →
Matemática para Machine Learning, sem modificar os destinos existentes.
O caso B15 da matriz de VD-03 agora deve verificar a prévia de vetores na home
e a lista de planejados na página do curso. O caso B17 agora deve verificar a
demonstração de HOME-09 por mouse, foco e toque, a preservação da contagem e do
link para as histórias, e a ausência de alterações no progresso da leitura.
O caso B01 agora também deve verificar o desafio de HOME-10: três extremos,
feedback apenas na exploração manual, pausa/retomada, teclado/toque, movimento
reduzido e acesso direto à lição de tangente sem conclusão automática.
HOME-11 revisou o conjunto, reforçou os controles e registrou evidências
técnicas e uma matriz de aceite em desktop/celular. O salto do menu para o
conteúdo, a ordem de Tab, os nomes acessíveis dos CTAs, os alvos de 44 px,
o contraste e a suspensão da animação em aba oculta integram os casos de
acessibilidade da home. O usuário aprovou HOME-11 em 2026-12-30; a execução
técnica integral da matriz em navegador real continua sem evidência registrada.
Ver [plano HOME](HOME_ROADMAP.md).

A referência anterior às correções é a árvore de trabalho recebida, incluindo a animação da
home e seus specs, já modificados antes desta entrega. O código da animação não foi
alterado aqui. A inspeção foi estática, complementada por testes puros e builds executados
em cópia temporária do monorepo (a raiz original está fora da área autorizada para escrita).
Não houve coleta de dados de alunos, aprovação visual ou avaliação de usabilidade.

## Inventário de referência (antes e depois)

| Seção / modalidade | Conteúdo | Rota canônica | Progresso / preferência local |
| --- | --- | --- | --- |
| Home | Cálculo → Experimentos → Línguas → Outros Cursos | `/` | Agregado de Cálculo e Fundamentos, sem armazenamento próprio |
| Cálculo · teoria | 7 lições | `/calculo/teoria` | `calculus-completed-lessons` |
| Cálculo · aplicada | 6 exercícios | `/calculo/aplicada` | `calculus-practice-completed` |
| Cálculo · processo | 1 processo, 8 etapas | `/calculo/processo` | `calculus-process-completed` |
| Experimentos | 7 módulos, 40 lições, 26 tipos, 4 trilhas sobrepostas | `/experimentos`, `/experimentos/:moduleId/:lessonId` | `visualab-lab-v1` (importações e conclusões) |
| Línguas | 22 leituras: HSK 1–5 (4, 6, 6, 4, 2), 4 apoios | `/linguas`, `/linguas/mandarim/:textId` | `visualab:languages-theme` (tema apenas) |
| ML | 12 contratos, uma lição auditada/jogável, 7 módulos indisponíveis | `/fundamentos/teoria` | `ml-fundamentos-teoria-completed` |

Os quatro módulos disponíveis de exatas mantêm o alias
`/curso/:subjectId/:moduleKind/:moduleId`. As rotas de módulos e seções continuam lazy
(a home é eager); IDs de conteúdos, chaves locais e schema JSON v1 não mudaram.
Essa continuidade foi conferida no código e nas fixtures, não em navegador.

## Verificações automatizadas

| Verificação | Antes | Após VD-01 |
| --- | --- | --- |
| Gate de manifests | 12, 0 erros, 2 avisos, 1 nota | 12, 0 erros, 2 avisos, 1 nota |
| Specs puros (Jasmine, sem DOM) | 82 aprovados | 89 aprovados (7 novos), 0 falhas |
| Suíte Angular/Karma em Chrome | Bundle compilou; execução bloqueada por `listen EPERM` na porta 9876 | Bundle compilou após reconexão; execução novamente bloqueada por `listen EPERM` em 9876 |
| Build de produção normal | Bloqueio de DNS para fontes externas | Bloqueio reproduzido: `getaddrinfo ENOTFOUND fonts.googleapis.com` |
| Build de produção offline | Compilou: 329,17 kB iniciais, 3 avisos preexistentes de orçamento de estilos de Cálculo | **Compilou após todas as correções:** 329,16 kB iniciais; mesmos três avisos de estilos |
| Servidor local de teste | Bloqueado por restrição de sockets | Após reconexão, teste de abertura de socket local ainda retorna `Operation not permitted` |

O build offline mantém otimização de scripts e estilos; apenas `optimization.fonts: false`
é configurado na cópia temporária, sem alterar o `angular.json` real.
Os testes puros foram executados usando Jasmine 5.8 instalado no monorepo; o esbuild empacotou
os quatro specs de matemática do lab, conteúdo/validador do lab, conteúdo/expressões do
mandarim e, após as alterações, `calculus-content.spec.ts`. Não representam a suíte integral. Os quatro novos casos de interação (três de Cálculo
e um de autoinformação) foram compilados junto com a suíte Angular, mas não executados.
Os três avisos de estilo já existiam: teoria 8,78 kB, aplicada 7,75 kB e processo 8,44 kB
para o orçamento de aviso de 6 kB.

## Matriz de verificação manual (VD-00)

Repetir antes/depois de alterações de jornada, em desktop (1440 × 900), celular
(390 × 844; estresse em 320 × 568) e tablet quando aplicável. Em todos os casos,
**não verificado** significa ausência de execução em navegador/captura visual. Os
passos abaixo são reproduzíveis e os resultados esperados não são resultados observados.

| ID | Rota e ação | Resultado esperado / aspecto a observar | Desktop | Celular |
| --- | --- | --- | --- | --- |
| B01 | `/` em primeira visita | Ordem das quatro seções; cards, onda interativa, pausa, teclado; sem overflow | Não verificado | Não verificado |
| B02 | `/calculo/teoria`, primeira lição: observar, avançar, reduzir diferença até 0,20 s, errar/acertar fórmula | Após VD-01: observação livre, segundo passo não passa em 0,8 s, passa em 0,2 s; concluir após fórmula correta | Não verificado | Não verificado |
| B03 | Cálculo teoria, A derivada como função | t=2 s, v=4 m/s; t=0, v=0 não satisfaz velocidade positiva; t=1 satisfaz; conferir rótulos e inclinação | Não verificado | Não verificado |
| B04 | `/calculo/aplicada`, capacitor: inserir 1,8394 e 0,9197, tentar campo vazio e recarregar | Após VD-01: rejeita valor antigo, aceita resposta correta, vazio não quebra; persiste o ID de exercício concluído | Não verificado | Não verificado |
| B05 | `/calculo/processo`, etapas de limite, tangente e resultado; marcar etapa; recarregar | 7,585 V e 1,4715 V/s no alvo; marcar etapa não implica compreensão demonstrada | Não verificado | Não verificado |
| B06 | `/experimentos` e `/experimentos?trilha=<id>`, abrir módulo compartilhado e voltar | Filtro e retorno preservados; conclusão compartilhada entre trilhas; cartões e importação | Não verificado | Não verificado |
| B07 | `/experimentos/natureza/informacao`, slider em 1% e 100%; errar/acertar quiz e recarregar | Curva começa em p=0,01; 6,644 bits em 1%; 0 em 100%; não desenha valor finito em p=0 | Não verificado | Não verificado |
| B08 | `/experimentos/matematica-dos-ciclos/frequencia-e-periodo`, 1 e 2 Hz | Período 1 e 0,5 s; comparar gráfico, quiz e conclusão | Não verificado | Não verificado |
| B09 | `/linguas`, HSK 1 + foco; `/linguas/mandarim/hsk1-meu-domingo`; alternar apoios e tema; voltar | Glosas, leitura, contraste, persistência do tema e perda de filtros (a tratar em VD-04) | Não verificado | Não verificado |
| B10 | `/fundamentos/teoria`, caminhos errado e correto no player; recarregar | Checagem por passo e progresso persistido; módulo informa limitação da oferta | Não verificado | Não verificado |
| B11 | Abrir links diretos, aliases, rota desconhecida, retornar pelo histórico | Rotas válidas resolvem; IDs desconhecidos no lab/leitor têm estado de ausência; demais rotas desconhecidas voltam à home | Não verificado | Não verificado |
| B12 | Repetir com armazenamento indisponível/dados malformados; teclado, toque, zoom, foco e tema | Fallback sem quebrar navegação; progresso anterior preservado; confirmar acessibilidade e elevar bloqueios a P0 | Não verificado | Não verificado |

Os defeitos de conteúdo/comportamento detectados estaticamente em B02–B04/B07 tiveram
correções implementadas e compiladas; a interação real ainda precisa ser verificada. Nenhum novo bloqueio visual foi confirmado; riscos de layout não devem ser
registrados como defeitos observados.

## Revisão conceitual VD-01

- **Cálculo teoria:** sete lições e suas alternativas revisadas. No limite estima-se a posição
  (4 m), não a velocidade; primeiro há observação explícita, depois aproximação obrigatória
  de 0,05 a 0,20 s. A questão da descontinuidade retoma o salto (2 e 5), e não a assíntota;
  continuidade não é sinônimo de suavidade. A tarefa da potência não pede alteração de um
  expoente que o seletor não oferece. O explorador da derivada emite tempo e velocidade
  separadamente; a primeira etapa verifica tempo e a segunda, velocidade positiva.
  Em s(t)=t², v(t)=2t e a(t)=2 m/s²; a pergunta agora é sobre o sentido do movimento.
  Alternativas corretas passaram de 6 primeiras e 1 segunda para 3 primeiras e 4 segundas,
  preservando IDs. Estados iniciais que já satisfazem metas foram explicitados como
  observação; a revisão mais ampla sobre transferência e conclusão permanece VD-06.
- **Cálculo aplicado e processo:** os seis resultados numéricos foram recalculados.
  No capacitor de 5 V, V'(2)=2,5/e ≈ 0,9197 V/s (antes 1,8394 V/s). A resposta agora
  aceita números do input Angular, strings decimais e campo vazio/nulo sem exceção.
  Explicitados domínios físicos da frenagem, área, receita e hipóteses/unidades do tanque.
  O gráfico de frenagem termina em t=4 s. No processo RC de 12 V, preservam-se 7,585 V
  e 1,4715 V/s em t=3 s; a continuidade exige limite igual ao valor da função. A decisão de
  ativação do sensor depende de um critério não fornecido.
- **Experimentos:** revisão estática das fórmulas, hipóteses e quizzes das 40 lições incluídas.
  Correções na quantidade mínima de bits para código de comprimento fixo, domínio do
  ponto fixo não nulo do mapa logístico (1 < r ≤ 4), convergência não necessariamente
  monotônica, quadruplicação de pixels ao dobrar ambas as dimensões e gráfico de
  autoinformação a partir de p=0,01, sem valor finito em p=0. O contrato v1 permanece
  válido; não é uma auditoria visual de todos os experimentos ou módulos importados.
- **Línguas:** introduções da home e do hub não generalizam caracteres como desenhos;
  esclarecem origem pictográfica e pistas de sentido e pronúncia. Coleção e apoios intactos.

O progresso antigo foi preservado, incluindo o ID de quem já concluiu o exercício RC.
Corrigir gabaritos não invalida conquistas retroativamente. Observação, seleção correta
e conclusão continuam a ser evidências distintas, não provas de domínio.

**Pendência registrada em 2026-12-20:** executar B01–B12 em navegador, registrar capturas/defeitos reais
e executar Karma/build normal em ambiente com recursos necessários. Os dois itens
ficaram abertos naquela data. Ver a [execução da VD-00 em 2026-12-26](#execução-da-vd-00-em-2026-12-26)
para o resultado posterior.
O [aceite da VD-01](#aceite-da-vd-01-em-2026-12-26) registra a revisão focada e
os ajustes feitos durante a conferência.

## Entrega VD-03 — navegação e hierarquia

**Data:** 2026-12-20. Implementação iniciada por solicitação do usuário, com o aceite
visual de VD-00/VD-01 pendente pela restrição de ambiente. O comportamento do
menu e catálogo está documentado em [studies/README.md](../src/app/studies/README.md).

| Verificação | Após VD-01 | Após VD-03 |
| --- | --- | --- |
| Specs puros | 89 aprovados | 93 aprovados, 0 falhas (+3 do modelo de navegação, +1 contagem de textos) |
| Gate de manifests | 12, 0 erros, 2 avisos, 1 nota | Mesmo resultado |
| Build otimizado offline | 329,16 kB iniciais | 339,17 kB iniciais, abaixo do aviso de 500 kB; mesmos três avisos de estilos de Cálculo |
| Lazy-loading | Lab, leitor e módulos em chunks lazy | Chunks lazy preservados; IDs de leitura `hsk1-meu-domingo` e lição `uma-celula-um-universo` ausentes dos scripts/preloads iniciais e presentes nos chunks lazy |
| Karma/Chrome | Bundle compilado, porta bloqueada | Bundle recompilado; `listen EPERM` em 9876. Testes DOM/rotas não executados |
| Build normal | DNS de fontes externas indisponível | Build offline repetido na cópia temporária; configuração do repositório intacta |

**Casos adicionais para o aceite manual** (repetir B01, B06, B09, B10 e B11 também):

| ID | Rota e ação | Resultado esperado após VD-03 | Desktop | Celular |
| --- | --- | --- | --- | --- |
| B13 | Menu principal: usar Tab/Enter e toque nos quatro itens, acessar `/#calculo`, `/#experimentos`, `/#linguas`, `/#outros-cursos` diretamente | Layout sem corte; todos os links acessíveis; seção ancorada recebe foco e rolagem; Experimentos/Línguas abrem hubs; destaque único por área | Não verificado | Não verificado |
| B14 | Abrir rota canônica e alias de Cálculo/ML, lição do lab com `trilha` e leitor; usar retorno contextual e histórico | Destaque corresponde à área; retorno às seções da home/hubs; parâmetro de trilha preservado; histórico restaura posição quando armazenada | Não verificado | Não verificado |
| B15 | Inspecionar Outros Cursos; expandir a lista de planejados, entrar na lição de vetores | Única lição de ML disponível visível fora da lista; sete módulos planejados sem links falsos; disponibilidade de 1/7 clara; painel técnico recolhido | Não verificado | Não verificado |
| B16 | Abrir hub de Experimentos, painel de importação e subseção técnica; escolher JSON válido/inválido via teclado/toque; revisar módulo completo | Catálogo principal sem jargão técnico; input de arquivo operável; erro exibido; validação v1 e importação existentes intactas; módulo completo oferece Revisar | Não verificado | Não verificado |
| B17 | Comparar card de mandarim, lista de textos sem filtros e tema claro/escuro | Ambos mostram 22 textos; menu e foco legíveis nos dois temas; nenhum widget de leitura na home | Não verificado | Não verificado |

Não foram criadas novas rotas de curso, chaves de armazenamento ou mudanças no
microexperimento. VD-03 está implementado, mas o aceite visual/interativo permanece
aberto. A etapa VD-04 permanece pendente.

## Entrega VD-04 — continuidade local

**Data:** 2026-12-21. O commit anterior `292382a` já contém VD0–VD3; árvore
inicial limpa. O contrato de armazenamento está em
[progress/README.md](../src/app/progress/README.md). Não há alteração das chaves
existentes nem migração destrutiva. O índice leve contém somente IDs/títulos e
tem script de regeneração e teste de paridade. Os tipos de conclusão permanecem
distintos; leitura marcada voluntariamente não equivale a uma prova de compreensão.

| Verificação | Após VD-03 | Após VD-04 |
| --- | --- | --- |
| Specs puros | 93 aprovados | 101 aprovados (+8 de índice, estado e storage), 0 falhas |
| Smoke isolado dos serviços Angular via DI e armazenamento simulado (Node) | — | Legado, recarga, marcação de leitura, importação, deduplicação, remoção e falha de escrita aprovados |
| Gate de manifests | 12, 0 erros, 2 avisos, 1 nota | Mesmo resultado |
| TypeScript specs | Compilação OK | `tsc --noEmit -p projects/ml-platform/tsconfig.spec.json` OK |
| Build de produção | Offline: 339,17 kB iniciais | Normal: 369,97 kB iniciais (102,33 kB transferência estimada), abaixo de 500 kB; mesmos três avisos de estilos de Cálculo |
| Lazy-loading | IDs de leitura/experimento ausentes dos chunks iniciais | IDs e títulos agora são metadados iniciais por design; amostras de cenário de Cálculo, narrativa de ML, introdução do lab e parágrafo de mandarim apareceram somente em chunks lazy |
| Karma/Chrome | Bundle compilado, porta bloqueada | Bundle compilado, servidor iniciou em localhost:9876. Chrome não abriu por `socket() failed: Operation not permitted` e configuração somente leitura. Specs DOM não executados |
| Navegador real | Pendente | Pendente |

**Casos adicionais para o aceite manual** (usar navegador com armazenamento
limpo, legado e dados inválidos; repetir B06, B09–B10 e B13–B17):

| ID | Ação | Resultado esperado | Desktop | Celular |
| --- | --- | --- | --- | --- |
| B18 | Estudar Cálculo I até etapa 2, fechar/voltar/recarregar; trocar lição e voltar | ID da etapa anterior restaurado, sem marcar visita como conclusão; as checagens anteriores persistem e a etapa atual requer ação | Não verificado | Não verificado |
| B19 | Abrir exercícios e processo em itens diferentes; redefinir um módulo | Posições independentes, contagem válida, reset local ao módulo; primeira pendente quando não há posição | Não verificado | Não verificado |
| B20 | ML: satisfazer passo 1, abrir passo 2 e recarregar; saltar até último sem satisfazer todos | Posição e checagens verificadas restauradas; saltar não permite conclusão; lição pode ser revisada | Não verificado | Não verificado |
| B21 | Visitar uma lição de trilha sobreposta; voltar à home; concluir/importar/remover módulo v1 | Retorno preserva trilha válida e lição; primeira pendente continua acessível; contagem por ID único (inclusive importados); remoção elimina bookmark e progresso | Não verificado | Não verificado |
| B22 | Selecionar nível/foco, abrir texto, alternar quatro apoios, voltar pelo link e histórico; recarregar | Filtros e apoios preservados; restaurar apoios devolve defaults; visita não marca lido; marcar/desmarcar atualiza o hub e a home | Não verificado | Não verificado |
| B23 | Inserir chaves legadas, duplicatas, IDs removidos, JSON inválido; bloquear escrita | Legado válido continua; contagem sem duplicatas; referência removida não rende link; app funciona com aviso e estado em memória | Não verificado | Não verificado |
| B24 | Visitar/concluir atividades de tipos distintos e retornar à home em viewport estreito | CTA contextual sem sobrepor microexperimento; medidas por tipo, sem agregado enganoso; foco e navegação funcionam | Não verificado | Não verificado |

O smoke isolado executou serviços reais com um mapa em memória em vez do DOM,
com reinicialização do injetor. Não substitui interação/recarga em Chrome.
Sem commit da VD-04 nesta entrega. O próximo item funcional é VD-02.

## Entrega VD-02 — feedback e vocabulário

**Data:** 2026-12-21. O usuário confirmou ter validado as últimas mudanças e autorizou
VD-02; essa confirmação não especificou todos os casos da matriz, portanto os resultados
não executados anteriormente continuam marcados como tais. As alterações da VD-04 ainda
estavam na árvore de trabalho, sem commit, e foram preservadas.

**Decisões:** usar as explicações por alternativa já previstas no contrato interno de
Cálculo, com retorno imediato, segunda pista voluntária e revelação da formalização
após o acerto. Os oito tipos de visualização receberam títulos em português; as regras
de derivação foram traduzidas e o índice de retomada foi regenerado. Nos exercícios
numéricos, o erro abre a dica existente. O piloto de feedback dos Experimentos é
*A matemática dos ciclos* (seis lições), também previsto para VD-05. A extensão opcional
v1 `optionFeedback` + `retryHint` não altera gabaritos, IDs, rotas, chaves ou critérios de
conclusão. Nenhuma previsão, métrica de domínio ou pontuação foi adicionada nesta etapa.
Os outros módulos v1 mantêm o fallback de feedback, sem reautoria em massa.
Ver [Cálculo](../src/app/calculus/README.md) e [contrato do lab](../src/app/lab/MODULE_SPEC.md).

| Verificação | Após VD-04 | Após VD-02 |
| --- | --- | --- |
| Specs puros | 101 aprovados | 105 aprovados, 0 falhas (+4: feedback de Cálculo, contrato opcional, conteúdo do piloto e fallback v1) |
| Smoke isolado de serviços via DI | Legado, importação e recarga aprovados | Repetido; importação de v1 legado e estendido, persistência de pistas, rejeição de pistas inválidas sem importar e progresso preservado |
| Gate de manifests | 12, 0 erros, 2 avisos, 1 nota | Mesmo resultado |
| TypeScript specs | OK | OK |
| Build normal | 369,97 kB iniciais | Bloqueado por DNS de fonts.googleapis.com |
| Build otimizado offline | — | Aprovado: 360,22 kB iniciais (101,28 kB transferência estimada), abaixo de 500 kB. Mesmos três avisos de orçamento de estilos: teoria 8,96 kB, aplicada 7,75 kB, processo 8,44 kB |
| Karma/Chrome | Compilado; Chrome bloqueado | Bundle compilado; servidor não iniciou por `listen EPERM` na porta 9876. Specs DOM não executados |
| Leitor de tela, desktop/celular | Pendente | Regiões vivas e estado de seleção implementados; anúncio real e inspeção visual pendentes |

O build offline alterou apenas `optimization.fonts: false` numa cópia temporária.
A configuração do repositório ficou intacta. Os resultados automatizados não são uma
avaliação de eficácia didática nem teste de leitura assistiva. Sem commit nesta entrega.

**Casos de aceite específicos VD-02** (repetir também B02, B04, B08, B16, B18 e B21):

| ID | Ação | Resultado esperado | Desktop | Celular |
| --- | --- | --- | --- | --- |
| B25 | Cálculo I, O que é um limite?: avançar até a escolha, continuar sem resposta, errar, abrir outra pista, acertar | Mensagem de escolha ausente; pista sobre tempo e posição; pista adicional voluntária; explicação formal só após acerto; conclusão só ao clicar em Concluir | Não verificado | Não verificado |
| B26 | Cálculo I: revisar os títulos das sete lições, alterar faixas e trocar de etapa/retomar | Títulos em português, intervalo e variável no erro; sem feedback ou pista vazados de uma etapa a outra; IDs/progresso preservados | Não verificado | Não verificado |
| B27 | Cálculo aplicado, capacitor: errar número, editar e acertar | Dica específica aparece ao errar, feedback anterior some ao editar; acerto mostra solução; não apaga conclusão prévia | Não verificado | Não verificado |
| B28 | `/experimentos/matematica-dos-ciclos/frequencia-e-periodo`: selecionar 2 s, ver outra pista, selecionar 4 s e depois 0,5 s | Pistas distintas sobre unidades e janela do gráfico; pista adicional recolhida ao trocar; acerto explicado; conclusão só ao continuar | Não verificado | Não verificado |
| B29 | Importar módulo v1 original e outro com pistas opcionais; recarregar; testar campo inválido; revisar lição concluída | Ambos válidos e persistidos; campo inválido rejeitado; fallback no legado; revisão continua livre, mesmo após erro | Não verificado | Não verificado |
| B30 | Usar Tab/Enter/espaço e leitor de tela nas alternativas e no botão de pista; testar largura de 320/390 px | Estado de escolha anunciado sem controles aninhados; feedback e pista anunciados sem mover foco; texto legível sem corte; possibilidade de novas tentativas | Não verificado | Não verificado |

O próximo item funcional, depois do aceite do piloto de feedback, é VD-05.

## Execução da VD-00 em 2026-12-26

A referência atual é a árvore de trabalho sobre `292382a`, com VD-04 e VD-02
já presentes. A auditoria abriu o build de produção em um servidor local com fallback
para as rotas do Angular e usou um perfil temporário do Chrome Headless 159 no Linux.
Foram usadas as dimensões do roteiro: desktop 1440 × 900, celular emulado 390 × 844
e checagens de largura nas dez telas capturadas também em 320 × 568 e 834 × 1112.
As ações usaram mouse, teclado e toques emulados. O roteiro automatizado aplicou
valores exatos aos campos e sliders por eventos de entrada. A análise visual
usou as capturas abaixo. Dispositivos físicos, leitores de tela, zoom de navegador
no desktop e testes com alunos ficam sem verificação nesta execução.

### Inventário da versão auditada

As rotas e os totais do inventário inicial seguem como referência. Na interface,
o Chrome exibiu 7 lições de Cálculo, 6 exercícios, 8 etapas de processo, 7 módulos
experimentais em 4 trilhas, 22 textos e 1 de 7 lições disponíveis no módulo teórico
de Fundamentos. O catálogo e o gate continuam registrando 40 lições experimentais,
26 tipos de experimento e 12 contratos de ML. Os quatro aliases dos cursos disponíveis
foram exercitados em B11.

Além das chaves do inventário histórico, a versão auditada usa
`visualab-learning-position-v1` para a última atividade e posições de retomada e
`visualab-mandarin-progress-v1` para filtros, apoios e progresso de leitura.
O [contrato de progresso](../src/app/progress/README.md) lista as oito chaves e
seus formatos. Foram observadas gravações e recargas reais nos fluxos abaixo.

### Verificações automatizadas da versão auditada

| Verificação | Resultado |
| --- | --- |
| Gate de manifests | 12 manifests, 0 erros, 2 avisos e 1 nota |
| TypeScript dos specs | `tsc --noEmit -p projects/ml-platform/tsconfig.spec.json` aprovado |
| Karma + Chrome Headless 159 | 303 executados, 0 falhas, 1 ignorado via `xit` (exemplo qualitativo sem `expectedValues`). O runner emitiu avisos `NG0956` e 404 de fontes KaTeX sob `/base/media/`. |
| Build de produção normal | Bloqueado pelo DNS de `fonts.googleapis.com` |
| Build de produção usado na auditoria | 360,22 kB iniciais, 101,28 kB de transferência estimada e os mesmos três avisos de estilos de Cálculo. A cópia temporária usou `optimization.fonts: false`. |

Para verificar o CSS completo sem rede externa, o Chrome recebeu uma resposta CSS
vazia interceptada para `fonts.googleapis.com` e usou os fallbacks tipográficos.
A primeira execução, com falha de resolução do host, revelou o achado VD-00.3.

Karma rodou com uma configuração temporária restrita a `127.0.0.1`, com os
plugins Jasmine e Chrome e o reporter `dots`. O cenário de navegação também foi
servido por loopback. Para repetir manualmente, iniciar `npx ng serve ml-platform`
na raiz do monorepo, abrir um perfil novo e seguir as ações de B01–B12 na
[matriz original](#matriz-de-verificação-manual-vd-00). Fazer o cenário de
armazenamento em um perfil descartável. As operações de QA usam IDs de conteúdo
do repositório e um módulo de exemplo sem dados pessoais.

### Capturas

| Tela | Desktop 1440 × 900 | Celular emulado 390 × 844 |
| --- | --- | --- |
| Home e onda | [Desktop](vd-00/01-home-desktop.webp) | [Celular](vd-00/01-home-celular.webp) |
| Cálculo · teoria | [Desktop](vd-00/02-teoria-desktop.webp) | [Celular](vd-00/02-teoria-celular.webp) |
| Cálculo · aplicada | [Desktop](vd-00/03-aplicada-desktop.webp) | [Celular](vd-00/03-aplicada-celular.webp) |
| Cálculo · processo | [Desktop](vd-00/04-processo-desktop.webp) | [Celular](vd-00/04-processo-celular.webp) |
| Experimentos · catálogo | [Desktop](vd-00/05-experimentos-desktop.webp) | [Celular](vd-00/05-experimentos-celular.webp) |
| Experimentos · autoinformação | [Desktop](vd-00/06-informacao-desktop.webp) | [Celular](vd-00/06-informacao-celular.webp) |
| Experimentos · frequência e período | [Desktop](vd-00/07-ciclos-desktop.webp) | [Celular](vd-00/07-ciclos-celular.webp) |
| Línguas · catálogo | [Desktop](vd-00/08-linguas-desktop.webp) | [Celular](vd-00/08-linguas-celular.webp) |
| Línguas · leitor com os apoios alternados | [Desktop](vd-00/09-leitor-desktop.webp) | [Celular](vd-00/09-leitor-celular.webp) |
| Fundamentos · vetores | [Desktop](vd-00/10-ml-desktop.webp) | [Celular](vd-00/10-ml-celular.webp) |

A home também foi capturada em [320 × 568](vd-00/01-home-estreito.webp) e
[834 × 1112](vd-00/01-home-tablet.webp). As dez telas não apresentaram rolagem
horizontal global em 1440, 834 ou 390 px. Em 320 px, **Cálculo aplicado** mediu
`scrollWidth = 333` px (VD-00.4). O [catálogo de Línguas](vd-00/layout-linguas-estreito.webp)
mediu 321 px, com 1 px de desvio no documento. As outras oito telas ficaram
dentro da largura disponível.

### Matriz observada

| ID | Desktop | Celular emulado | Resultado e limites |
| --- | --- | --- | --- |
| B01 · Home | Executado | Executado | Quatro seções na ordem do plano, com 3 cartões de Cálculo, 4 trilhas, entrada de Mandarim e 1 módulo de ML disponível. Pausar e retomar funcionaram. O ponto da onda respondeu a Home/seta no desktop e a arrasto por toque no celular. |
| B02 · Limite | Executado | Executado | Etapa de observação avançou livremente. A etapa seguinte recusou 0,80 s e aceitou 0,20 s. A fórmula errada exibiu pista, a correta permitiu concluir e o progresso sobreviveu à recarga. |
| B03 · Derivada | Executado | Executado | A interface mostrou 4 m/s em 2 s. Na etapa de movimento positivo, 0 s ficou bloqueado e 1 s avançou. |
| B04 · Capacitor | Executado | Executado | 1,8394 exibiu erro e dica. Campo vazio exibiu erro sem interromper o fluxo. 0,9197 mostrou a solução e o progresso permaneceu em 1/6 após recarga. A checagem adicional a 320 px concluiu o exercício apesar do corte lateral dos cartões (VD-00.4). |
| B05 · Processo | Executado | Executado | Limite, tangente e resultado exibiram 7,585 V e 1,4715 V/s nos pontos conferidos. A marcação voluntária permaneceu em 1/8 e a etapa final foi restaurada. |
| B06 · Trilhas e importação | Executado | Executado | A arquitetura da linguagem manteve a trilha no retorno e mostrou 1 lição concluída na trilha sobreposta. Um JSON v1 válido, criado a partir da primeira lição do módulo `natureza` com ID novo, abriu a lição e permaneceu no catálogo após recarga. O seletor nativo de arquivos foi preenchido pela automação. |
| B07 · Autoinformação | Com ressalva | Com ressalva | Exibiu 6,644 bits a 1%; a curva iniciou depois de p = 0. Quiz bloqueou a conclusão após erro e guardou o acerto. Em 100%, exibiu `-0,000 bits` (ver achados). |
| B08 · Frequência | Executado | Executado | O gráfico mudou. Em 1 Hz o período foi 1 s e em 2 Hz foi 0,5 s. O erro exibiu a pista sobre unidades e o acerto permitiu concluir. |
| B09 · Mandarim | Com ressalva | Com ressalva | HSK 1 e foco Histórias filtraram o catálogo; a glosa abriu por clique/toque. Os quatro apoios alternaram e os filtros persistiram no retorno. A escolha de tema persistiu e a paleta clareou com a folha principal ativa. Com falha do host de fontes, a preferência foi salva e a paleta permaneceu escura (ver VD-00.3). O contraste não foi medido. |
| B10 · Vetores | Executado | Executado | O player exigiu o alvo (2, 3) e λ negativo. Bloqueou a fórmula errada e concluiu com a correta. O selo sobreviveu à recarga. A oferta de 1/7 estava visível. |
| B11 · Rotas | Executado | Executado | Quatro aliases válidos, estados de ausência no lab/leitor, rota genérica desconhecida voltou à home e o histórico voltou do leitor ao hub. |
| B12 · Armazenamento e acesso | Com bloqueio de acessibilidade | Com bloqueio de acessibilidade | Progresso legado deduplicado, JSON inválido tratado, navegação e preferências operaram em memória com armazenamento bloqueado e houve aviso de falha no salvamento. Tab/Enter acionaram Cálculo no desktop. Testado aumento do viewport visual móvel para 2×. Sliders essenciais sem nome acessível em Cálculo e ML (ver achados). |

### Achados reproduzíveis

- **VD-00.1 · P0 · Controles essenciais sem nome acessível.** Abrir
  `/calculo/teoria` na primeira lição, `/calculo/processo` na etapa **Encontre o
  limite** e `/fundamentos/teoria` na lição de vetores. No painel *Acessibilidade*
  do Chrome, inspecionar os `input[type=range]` das simulações. O Chrome mostrou
  papel `slider` e nome vazio para a diferença de tempo, para a distância até o
  alvo no processo e para todos os cinco controles de vetores. Em ML, por exemplo,
  c₁ e c₂ começam em 0 e têm papel, nome e valor iguais na árvore, o que impede
  distinguir os controles necessários para atingir o alvo pelo nome anunciado.
  A captura mostra os rótulos visuais de c₁ e c₂.
  [Desktop](vd-00/vd00-achado-ml-desktop.webp) · [Celular](vd-00/vd00-achado-ml-celular.webp)
- **VD-00.2 · P2 · Zero exibido com sinal negativo.** Abrir
  `/experimentos/natureza/informacao`, focar o controle de probabilidade e
  levá-lo a 100% com End. O indicador mostra `-0,000 bits`; o valor a exibir é
  zero. A escala e o quiz continuaram disponíveis.
  [Captura](vd-00/vd00-achado-zero-celular.webp)
- **VD-00.3 · P1 · Falha na fonte remota mantém a folha principal fora do modo
  de tela.** Servir o build que usa `optimization.fonts: false`, com o host
  `fonts.googleapis.com` indisponível por DNS. Em `/linguas/mandarim/hsk1-meu-domingo`,
  acionar **Tema claro**. A preferência passa a `light` e o documento ganha
  `lang-theme-light`, mas a folha de estilos principal permanece em `media="print"`.
  No modo claro e no escuro, o fundo computado foi `rgb(10, 15, 16)`. Com uma
  resposta CSS vazia ao pedido de fontes, a folha principal passou a `media="all"`
  e o fundo claro foi `rgb(246, 242, 233)`. Esse cenário foi reproduzido no build
  usado na auditoria.
- **VD-00.4 · P2 · Cartões de Cálculo aplicado ultrapassam a largura a 320 px.**
  Abrir `/calculo/aplicada` em 320 × 568 com a folha principal aplicada e
  rolar até a resposta do capacitor. A borda direita dos dois cartões chega
  a 333 px e fica parcialmente cortada. O campo e o botão **Verificar** ficam
  até x = 294 px. A resposta 0,9197 foi aceita nesse tamanho.
  [Captura](vd-00/layout-aplicada-estreito.webp)

As tarefas foram registradas no [roadmap](UX_DIDATICA_ROADMAP.md#etapa-0--confiabilidade-e-linha-de-base).
O aceite da VD-00 cobre a existência da referência reproduzível. B13–B30 continuam
com os estados de verificação das respectivas entregas.

## Aceite da VD-01 em 2026-12-26

A rodada dirigida partiu das correções registradas na [revisão conceitual](#revisão-conceitual-vd-01)
e dos resultados B02–B05 e B07–B09. Na inspeção de Cálculo, as alternativas de
Continuidade e Regras ultrapassavam o cartão a 390 px. As alternativas agora
combinam texto com trechos matemáticos em KaTeX. As questões de Continuidade e
Regras ficaram mais diretas e o gráfico da derivada identifica as duas curvas
por traço e unidade. Em Experimentos, a pergunta de resolução pede o fator de
multiplicação ao dobrar largura e altura. O hub de Línguas descreve a consulta ao
significado pela seleção da palavra.

| Verificação | Resultado observado |
| --- | --- |
| Cálculo I · sete lições | Em cada lição, a alternativa incorreta exibiu feedback e bloqueou a conclusão. A correta permitiu concluir. A conclusão das sete lições persistiu após recarga. O gabarito ficou na primeira posição em três lições e na segunda em quatro. |
| Cálculo I · exploração e grandezas | O limite começou com observação livre e a checagem seguinte exigiu aproximação a 0,20 s. No salto, os limites laterais foram 2 e 5. Na derivada, t = 2 s mostrou 4 m/s, t = 0 s bloqueou a etapa de movimento positivo e t = 1 s permitiu avançar. |
| Cálculo aplicado e processo · B04/B05 | No capacitor de 5 V, 1,8394 e o campo vazio foram recusados e 0,9197 foi aceito. No processo de 12 V, o resultado em t = 3 s mostrou 7,585 V e 1,4715 V/s. Os dois formatos preservaram o progresso ao recarregar. |
| Experimentos · autoinformação e ciclos | A curva começou em p = 1%, com 6,644 bits. A grafia do zero a 100% segue registrada em VD-00.2. O período passou de 1 s para 0,5 s entre 1 Hz e 2 Hz. O erro bloqueou a conclusão e o acerto permitiu avançar. |
| Experimentos · códigos, mapa logístico e resolução | Quatro bits produziram 16 possibilidades. O mapa convergiu para 0,5 com r = 2 e alternou entre dois valores com r = 3,2. O ensaio de sensibilidade indicou separação no passo 15 em r = 3,9 e permaneceu abaixo do limiar em r = 2,8. A imagem passou de 256 para 1.024 pixels e o quiz aceitou o fator 4. |
| Línguas · home e hub | As duas introduções foram conferidas no navegador. A home situa a leitura no contexto de histórias e o hub distingue origem pictográfica, pistas de sentido e pronúncia. A entrada da home abriu o catálogo com os 22 textos. |

O Chrome Headless 159 executou os fluxos em desktop (1440 × 900) e celular
emulado (390 × 844), com mouse, toque e eventos de entrada para valores exatos.
As alternativas das sete lições foram medidas também a 320 × 568, sem corte
horizontal. Na questão do limite, Tab percorreu as alternativas e Enter e Espaço
acionaram as escolhas com o feedback esperado. Dispositivos físicos, leitores de tela e avaliação com alunos ficam
fora desta rodada. Para repetir, abrir as rotas de B02–B05, B07–B09 e, em
`/experimentos`, as lições `natureza/bit`, `da-ordem-ao-caos/pontos-fixos`,
`da-ordem-ao-caos/sensibilidade` e `realidade-em-bits/mundo-em-pixels`.

| Captura | Antes | Depois |
| --- | --- | --- |
| Continuidade, 390 px | [Corte](vd-01/continuidade-antes-celular.webp) | [Alternativas](vd-01/continuidade-celular.webp) |
| Regras da derivação, 390 px | [Corte](vd-01/regras-antes-celular.webp) | [Alternativas](vd-01/regras-celular.webp) |
| Limites laterais e tangente, 320 px | — | [Limites laterais](vd-01/limites-laterais-estreito.webp) · [Tangente](vd-01/tangente-estreito.webp) |
| Posição e velocidade, 390 px | — | [Curvas e unidades](vd-01/posicao-velocidade-celular.webp) |

TypeScript, gate de manifests (12, 0 erros, 2 avisos e 1 nota) e Karma no Chrome
(303 aprovados, 1 ignorado, 0 falhas) passaram. O build otimizado offline passou
com 360,22 kB iniciais e os três avisos conhecidos de orçamento de estilos. O
build normal permaneceu bloqueado pelo DNS de `fonts.googleapis.com`. A configuração
offline foi aplicada na cópia de teste.
