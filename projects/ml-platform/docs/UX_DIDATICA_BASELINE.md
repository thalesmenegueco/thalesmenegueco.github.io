# VisuaLab — linha de base e primeira entrega de UX e didática

**Data:** 2026-12-20 · **Itens:** VD-00 e VD-01 do [plano](UX_DIDATICA_ROADMAP.md).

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

**Pendência de aceite:** executar B01–B12 em navegador, registrar capturas/defeitos reais
e executar Karma/build normal em ambiente com recursos necessários. VD-00 e VD-01
permanecem abertos até conferência dos critérios; as restrições do ambiente não são
defeitos do aplicativo.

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
