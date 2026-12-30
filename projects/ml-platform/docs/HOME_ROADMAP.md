# VisuaLab — Plano de evolução da página inicial

29 de dezembro de 2026 · Plano v1, com acompanhamento da implementação no repositório.

**Estado em 2026-12-30:** HOME-01 a HOME-11 implementadas; revisão final aprovada pelo usuário. Roadmap de implementação encerrado. As verificações técnicas ainda não executadas em navegador permanecem registradas na matriz de validação.

**Princípio editorial** — O visitante deveria conseguir aprender alguma coisa interessante antes mesmo de escolher o que quer estudar.

## Diagnóstico e decisão

A avaliação visual da [home publicada](https://www.visualab.dev/) considerou uma primeira visita no desktop. Cálculo abria o catálogo pela maturidade do curso. Com quatro trilhas de experimentos e 22 textos de mandarim, a página já pode mostrar a diversidade do laboratório mais cedo. Uma pergunta investigativa oferece uma entrada acessível a quem ainda não escolheu uma disciplina.

Na captura de 1.348 px de largura, a página ocupava cerca de 3.750 px de altura. Experimentos consumia aproximadamente 1.140 px, com a quarta trilha sozinha na segunda linha. Compactar essa seção antes de promovê-la evita empurrar Cálculo para longe do início. Avaliar uma redução de 20% a 25% na altura total na mesma largura, preservando legibilidade e espaçamento. É uma referência exploratória. Ainda faltam observações em celular, com progresso salvo e com visitantes reais.

## Estrutura proposta (ao concluir o plano)

1. Cabeçalho com navegação na ordem do catálogo.
2. Apresentação e animação interativa.
3. Continue aprendendo, apenas quando houver uma atividade que possa ser retomada.
4. Explore, Estude e Pratique, com links diretos.
5. Experimentos.
6. Cálculo.
7. Línguas.
8. Matemática para Machine Learning.
9. Rodapé.

Preservar a identidade escura, o verde e o laranja, os ícones vetoriais, a tipografia, o controle de pausa e a liberdade de navegação sem cadastro. Evitar carrosséis, gamificação e menus complexos.

## Plano de execução e critérios de aceite

Executar de cima para baixo. Validar cada alteração em telas largas e estreitas desde o início. HOME-11 consolida a revisão do conjunto.

| Etapa | Prioridade | Complexidade | Entrega verificável | Estado |
|---|---|---|---|---|
| HOME-01 | Alta | Baixa | Manter “Primeiro você vê. Depois você nomeia.” e encurtar a introdução. Citar áreas disponíveis e reservar a discussão sobre teoria da informação para uma futura página Sobre. | Introdução validada pelo usuário; verificações técnicas abaixo |
| HOME-02 | Alta | Baixa | Transformar Explore, Estude e Pratique em links com ícones e foco visível. Levar a experimentos, estudo guiado e atividades, respectivamente. Usar destinos existentes e conferir se cada rótulo corresponde ao destino. | Implementada; validação abaixo |
| HOME-03 | Alta | Média | Exibir as quatro trilhas em grade 2 × 2 no desktop e uma coluna em telas estreitas. Mostrar até três conceitos por card e manter a lista completa na trilha. Preservar “Ver todos os experimentos”. | Implementada; visualmente validada pelo usuário |
| HOME-04 | Alta | Baixa | Após HOME-03, colocar Experimentos antes de Cálculo e alinhar o menu. Conferir links diretos, âncoras e acesso rápido a Cálculo. | Implementada; validação abaixo |
| HOME-05 | Alta | Baixa | Ordenar Cálculo I, Cálculo em processo e Matemática aplicada ao Cálculo. Sugerir “Comece aqui” no primeiro card e manter acesso independente aos três. | Implementada; visualmente validada pelo usuário |
| HOME-06 | Alta | Baixa | Usar uma pergunta por trilha no lugar de texto redundante. Confirmar que os módulos disponíveis permitem investigar a pergunta. | Implementada; aprovada pelo usuário |
| HOME-07 | Média | Baixa | Substituir Outros Cursos por Matemática para Machine Learning na seção e no menu. Destacar a lição de vetores em card compacto, indicar desenvolvimento e transferir os módulos planejados para a página do curso. | Implementada; visualmente validada pelo usuário |
| HOME-08 | Alta | Média | Verificar como o projeto registra progresso. Reaproveitar dados existentes ou salvar localmente a última atividade retomável. Exibir título, ponto de retorno e link direto. Omitir o bloco quando os dados faltarem, forem inválidos ou o destino tiver sido removido. | Implementada; visualmente validada pelo usuário |
| HOME-09 | Média | Média | Demonstrar uma frase em mandarim com pinyin, tradução e consulta por palavra via toque, teclado e mouse. Manter acesso às histórias. Avaliar entrada para o Laboratório de Tons quando estiver maduro e publicado. | Implementada; visualmente validada pelo usuário |
| HOME-10 | Média | Média | Propor um desafio opcional na curva, dar retorno quando a inclinação estiver próxima de zero e oferecer acesso à lição relacionada. Manter pausa, operação por teclado e preferência por movimento reduzido. | Implementada; visualmente validada pelo usuário |
| HOME-11 | Alta | Média | Revisar a experiência completa em celular e desktop, incluindo contraste, foco, ordem de navegação, toque, links, animação e retomada. Registrar resultados e pendências. | Implementada; aprovada pelo usuário |

## Continuidade em outro chat e configurações do projeto

**A pedido do usuário (2026-12-29):** ao retomar este plano em outro chat, ler
este roadmap antes de implementar a próxima etapa e verificar o estado do Git,
as instruções do projeto e a permissão de gravação na raiz do monorepo.

- [ ] Reavaliar as configurações compartilhadas do projeto (`angular.json`,
  `package.json`, configurações de build, testes e publicação) quando uma etapa
  exigir alterações nelas. Editar os arquivos pertinentes no chat com acesso
  autorizado à raiz e registrar a justificativa e a etapa correspondente.
- [ ] Manter as instruções e os documentos de referência do projeto coerentes com
  as decisões estruturais do plano, especialmente a nova ordem das seções e
  a navegação após HOME-04. Se a configuração a atualizar estiver fora da pasta
  `ml-platform`, registrar o arquivo e a ação pendente para o próximo chat com acesso.
- [ ] Executar o build com a configuração original, os testes de home/rotas e a
  inspeção responsiva em um ambiente que permita rede, portas locais e navegador.
  Não transformar as adaptações temporárias de validação em configurações
  permanentes sem necessidade técnica.

Até HOME-11, nenhuma alteração nas configurações compartilhadas foi necessária.
Não há ajuste de configuração específico pendente; há validações técnicas ainda
pendentes por restrições do ambiente. HOME-06, HOME-07, HOME-08, HOME-09 e HOME-10 foram aprovadas pelo usuário em
2026-12-30; HOME-01 a HOME-04 já estão no histórico do Git. Preservar as alterações
locais de HOME-05/06/07/08/09/10/11 até o commit. A ordem vigente do catálogo e do menu é
Experimentos → Cálculo → Línguas → Matemática para Machine Learning; a âncora
`/#outros-cursos` foi mantida por compatibilidade. Manter essa decisão nos
documentos e nas instruções de projeto que descrevam a hierarquia da home.
HOME-11 registra a revisão técnica integrada e o aceite final do usuário.
O plano de implementação foi encerrado. A matriz abaixo preserva as verificações
que não tiveram execução técnica registrada, para futura regressão em navegador.

## Exemplos editoriais para implementação

**Abertura** — Explore matemática, ciência e línguas por meio de experiências interativas. Manipule variáveis, descubra padrões e construa sua intuição antes de conhecer a teoria.

| Trilha | Pergunta |
|---|---|
| Matemática e padrões | Como uma regra matemática pode gerar padrões regulares ou aparentemente imprevisíveis? |
| Entre a ordem e a complexidade | Como regras simples podem criar estruturas tão complexas? |
| Informação e mundo digital | Quantos bits são necessários para representar uma imagem? |
| Linguagem e informação | É possível prever a próxima palavra de uma frase? |

**Mandarim** — 我喜欢学习中文。 · Wǒ xǐhuan xuéxí Zhōngwén. · Eu gosto de aprender chinês.

**Curva** — “Em que ponto a reta fica horizontal?” Ao se aproximar de um extremo, mostrar “Aqui a inclinação está próxima de zero.” Oferecer “Descobrir o que é uma derivada”.

## Entregas e validação por etapa

### HOME-01 — 2026-12-29

- Abertura aplicada conforme o exemplo editorial; título e animação preservados.
- O texto reduzido evita anunciar temas não disponíveis como áreas do catálogo e desloca a discussão sobre a teoria da informação para uma futura página Sobre, sem mudar o princípio editorial.
- Teste de regressão adicionado em `studies.component.spec.ts` para a abertura e a continuidade do microexperimento. As seções e rotas existentes permanecem intactas.
- Build: a configuração original não conseguiu baixar a fonte Roboto (DNS bloqueado). Em uma cópia temporária, desativando apenas a incorporação de fontes externas, o build de produção concluiu a pré-renderização de 74 rotas. Há avisos de orçamento CSS em três componentes de Cálculo não modificados nesta etapa.
- O HTML pré-renderizado confirmou o título, as duas frases da abertura, o microexperimento e a ordem atual das quatro seções.
- Os bundles dos testes de home e microexperimento compilaram, mas a execução via Karma foi bloqueada pela permissão de abrir uma porta local. O Chrome headless também foi bloqueado pela restrição de sockets; a inspeção responsiva em desktop e celular e a execução dos testes permanecem pendentes em ambiente com navegador disponível.
- Nenhuma alteração de configuração de build ou estilos foi feita no repositório.
- Introdução aprovada pelo usuário em 2026-12-29; verificação técnica completa ainda sujeita às limitações registradas.

### HOME-02 — 2026-12-29

- Explore leva ao catálogo `/experimentos`, Estude a `/calculo/teoria` e Pratique a `/calculo/aplicada`. Os dois últimos textos citam Cálculo explicitamente, pois são atalhos para módulos existentes, não seletores de todos os cursos ou atividades da plataforma.
- Links nativos com `RouterLink`, em uma região de navegação nomeada, com ícones reaproveitados, setas decorativas e destaque de foco. Grade de três cartões em telas largas e uma coluna até 720 px, sem exigir hover.
- Teste de regressão verifica rótulos, ícones, destinos canônicos existentes e links com foco nativo. Não foram adicionadas rotas nem alterada a ordem das seções.
- A checagem de tipos e templates Angular (`ngc -p projects/ml-platform/tsconfig.spec.json --noEmit`, na raiz) passou. O build de produção em cópia temporária, sem incorporação de fontes externas, pré-renderizou 74 rotas. As regras de CSS da home foram enxugadas após o primeiro build para respeitar o orçamento de 6 kB; permaneceram apenas os avisos preexistentes em Cálculo.
- O HTML/CSS do build final confirmou os três `href`, seus ícones e a existência de cada página de destino pré-renderizada; confirmou também a regra de foco, o breakpoint responsivo, a ordem do catálogo e o título/microexperimento da HOME-01.
- A raiz do monorepo permanece sem permissão de escrita neste chat; a pasta `ml-platform` é gravável. O DNS de fontes externas, a abertura de portas locais e os sockets do Chrome continuam bloqueados. Execução efetiva de Karma e inspeção visual/por teclado em navegador real ficam pendentes para validação. A configuração original do monorepo permanece intacta.

### HOME-03 — 2026-12-29

- Grade específica de Experimentos: duas colunas em telas largas, uma até 720 px. Ícone de 48 px ao lado do título e da quantidade de módulos; espaçamentos reduzidos; descrição integral, até três conceitos (os primeiros da lista editorial), CTA com foco e nome acessível específico por trilha. Preservado o link “Ver todos os experimentos”.
- O catálogo filtrado mostra todos os conceitos de `LabTrack.concepts` no cabeçalho; o catálogo geral e o filtro inválido não mostram conceitos de uma trilha arbitrária. A fonte de metadados, os IDs, o conteúdo, as rotas e o progresso permanecem iguais. A ordem do catálogo e do menu só mudará na HOME-04; a descrição por pergunta pertence à HOME-06.
- A checagem de tipos e templates Angular passou. O teste da home verifica a seleção dos conceitos, o ícone, o título, a descrição, a contagem e os links; o teste de rotas verifica a lista completa para cada filtro e sua ausência sem trilha válida.
- Depois de remover redundâncias de CSS (a home herda a paleta já definida em `src/styles.scss`), o build em cópia temporária, sem incorporação de fontes externas, pré-renderizou as 74 rotas sem exceder o orçamento CSS da home de 6 kB. Permanecem apenas os três avisos de CSS em Cálculo. A configuração original do monorepo não foi alterada.
- Inspeção automatizada do HTML/CSS pré-renderizado confirmou os quatro cartões, os três conceitos de cada um, os links filtrados, a ação geral, os estilos de duas/uma coluna e foco, a ordem anterior das seções e a preservação da abertura, do microexperimento e dos atalhos.
- Os bundles dos specs de home e de rotas do lab compilaram, mas Karma não pôde abrir a porta local (EPERM). O Chrome headless também não pôde iniciar por restrição de sockets. A execução efetiva dos testes de rotas com query params, a conferência visual em desktop/celular, o teclado e a medição comparativa de altura permanecem pendentes. Nenhuma configuração compartilhada precisa ser alterada.
- **Aceite visual:** o usuário confirmou a HOME-03 em 2026-12-29 e autorizou HOME-04. A validação visual do usuário não substitui a matriz de testes responsivos e de navegação ainda pendente.

### HOME-04 — 2026-12-29

- Ordem da home e de `SITE_NAVIGATION`: Experimentos → Cálculo → Línguas → Outros Cursos. O HTML foi reordenado, sem inversão por CSS, para manter a ordem de leitura e de foco. Os separadores agora dependem da posição real no catálogo, sem borda ou padding adicional antes da primeira seção.
- As quatro âncoras (`/#experimentos`, `/#calculo`, `/#linguas`, `/#outros-cursos`) mantêm seus IDs e `tabindex="-1"`. O menu Experimentos e Línguas continua apontando aos hubs; Cálculo continua apontando diretamente a `/#calculo`. Os atalhos Explore, Estude e Pratique, links filtrados, retomada, progresso, retornos e ordem interna dos módulos de Cálculo foram preservados.
- Atualizados os specs de navegação, shell e home. Os três testes puros de `site-navigation.spec.ts` executaram com sucesso via Jasmine em Node. A checagem de tipos e templates Angular passou; os bundles dos specs de home, shell, navegação e rotas compilaram.
- O build de produção em cópia temporária, sem incorporação de fontes externas, pré-renderizou 74 rotas (nenhum aviso novo, apenas os três avisos preexistentes de CSS em Cálculo). A inspeção estática verificou a ordem do menu nas 74 páginas, a ordem das seções da home, os quatro anchors, as três rotas e retornos de Cálculo, os destaques de área, os estilos de separadores e o menu móvel de duas colunas.
- Karma voltou a falhar ao abrir porta local (EPERM); a navegação interativa, o foco/rolagem real por âncora e a inspeção visual responsiva da HOME-04 aguardam validação em ambiente liberado. Não houve alteração da configuração original nem de arquivos fora de `ml-platform`.

### HOME-05 — 2026-12-29

- Ordem dos módulos de Cálculo definida na fonte `study-catalog.ts`: Cálculo I → Cálculo em processo → Matemática aplicada ao Cálculo. A progressão pedagógica sugerida é compreender o conceito, observar um problema resolvido passo a passo e praticar de forma independente. A ordem vale também para o DOM, o foco e a grade em telas estreitas; o layout existente foi preservado.
- O selo “Teoria · Comece aqui” reaproveita a aparência do selo Teoria e aparece apenas sem posição ou conclusão registrada em Cálculo I. O texto é uma recomendação de entrada, não uma condição de acesso. As três rotas, aliases, IDs, títulos, descrições, ícones, contagens, progresso e CTAs independentes (incluindo Continuar/Revisar) foram preservados.
- Checagem de tipos e templates Angular aprovada; regeneração do índice de aprendizagem sem diferenças. Os specs de home e rotas compilaram, incluindo os novos casos de ordem, recomendação exclusiva, acesso independente, retomada, revisão e progresso legado. Karma não pôde executar os specs por restrição de abertura da porta local (EPERM).
- O build de produção em cópia temporária, sem incorporação de fontes externas, pré-renderizou 74 rotas. Permaneceram os três avisos preexistentes de CSS em Cálculo, sem novo aviso. A inspeção do HTML confirmou os três cartões na sequência prevista, o selo somente no primeiro, os CTAs, as seis páginas canônicas/aliases de Cálculo com retorno e canonical corretos, além das seções e atalhos anteriores.
- Nenhuma alteração nas configurações compartilhadas. Validação visual em desktop/celular, navegação por teclado e execução efetiva dos specs com progresso salvo aguardam ambiente liberado. Próxima etapa após aceite: HOME-06.
- **Aceite visual:** o usuário confirmou HOME-05 em 2026-12-29 e autorizou HOME-06. A inspeção visual do usuário não substitui a execução completa da matriz técnica de testes.

### HOME-06 — 2026-12-29

- As quatro descrições de trilha foram substituídas por uma pergunta cada em `LabTrack.question` (fonte leve única). Tanto a home quanto o hub filtrado a exibem; o catálogo geral e o filtro inválido mantêm a introdução geral. A grade e os estilos da HOME-03, o nome acessível dos links, as contagens, os conceitos, os IDs dos módulos e das trilhas, as rotas e o progresso permanecem intactos. Nenhum JSON de lição foi alterado.
- A primeira pergunta do exemplo editorial foi ampliada de movimento imprevisível para padrões regulares e aparentemente imprevisíveis: os experimentos investigam funções, periodicidade, iterações e caos, não apenas movimento físico. As outras três perguntas seguem os exemplos do plano.
- Correspondência editorial conferida nas lições já incluídas:

| Trilha | Lição ou módulo que permite investigar a pergunta |
|---|---|
| Matemática e padrões | `matematica-dos-ciclos/periodicidade` com comparação de ciclos de seno/cosseno e `da-ordem-ao-caos/comportamento-caotico` com iterações de regra determinística; `da-ordem-ao-caos/ciclos` contrasta ciclos com outros regimes. |
| Entre a ordem e a complexidade | `quando-o-simples-se-torna-complexo/uma-celula-um-universo` e `um-mundo-de-regras`: reproduzir padrões fractais e comparar regras de autômatos celulares. |
| Informação e mundo digital | `realidade-em-bits/mundo-em-pixels` e `tons-de-cinza`: variar resolução e profundidade de bits, medindo o custo da representação no modelo utilizado. |
| Linguagem e informação | `arquitetura-da-linguagem/surpresa-da-proxima-palavra`: comparar probabilidades com e sem contexto de pares de palavras, sem prometer previsão certa de toda frase. |

- O gate de conteúdo exige uma pergunta única, não vazia e terminada em um único ponto de interrogação por trilha. A adequação pedagógica permanece uma responsabilidade editorial. Os specs de home e rotas foram atualizados para verificar a pergunta e os conceitos da trilha ativa, bem como o retorno à introdução geral em filtros vazios ou inválidos.
- Os 15 testes do gate de conteúdo executaram com sucesso via Jasmine em Node. A checagem de tipos e templates Angular passou; a regeneração do índice de aprendizagem não produziu diferenças. Os bundles dos specs de home, conteúdo e rotas do lab compilaram, mas Karma não conseguiu abrir a porta local (EPERM).
- O build em cópia temporária, sem incorporação de fontes externas, pré-renderizou as mesmas 74 rotas, com apenas os três avisos preexistentes de CSS de Cálculo. A inspeção do HTML verificou as quatro perguntas (todas mais curtas que os textos anteriores), a preservação de ícones, contagens, conceitos, links e nomes acessíveis, a introdução geral do hub com os sete módulos, a ordem e textos das demais seções, e o selo da HOME-05. O conjunto de URLs publicadas permaneceu igual.
- Configurações compartilhadas e estilos preservados. Validação em navegador de desktop/celular, troca de filtros e inspeção por teclado aguardam ambiente liberado e aceite visual. Próxima etapa após aceite: HOME-07.

- **Aceite:** o usuário aprovou HOME-06 em 2026-12-30 e autorizou HOME-07.

### HOME-07 — 2026-12-30

- A quarta seção, o menu persistente e o retorno de Fundamentos usam “Matemática para Machine Learning”. A âncora `/#outros-cursos`, o identificador interno da área, as rotas canônica e alias, o destaque de navegação e o comportamento de progresso foram preservados. O menu móvel continua em duas colunas com quebra de linha do rótulo mais longo.
- Somente módulos de ML disponíveis e com rota são apresentados na home: a lição de vetores tem cartão compacto com ícone de 48 px, nome do curso, título, descrição, disponibilidade 1/7 e progresso. O CTA de estudo/continuação/revisão fica ao lado em telas largas e embaixo até 720 px. A seção sinaliza “Área em desenvolvimento”; a estrutura dos três módulos de Cálculo e os outros elementos da home permanecem intactos.
- Os sete módulos planejados dos quatro cursos foram transferidos para um painel recolhível, sem links inativos, após o player e a nota de próximas lições de `/fundamentos/teoria` (também no alias). A lista continua derivada de `STUDY_SUBJECTS` e distingue módulos planejados das seis lições futuras da teoria. Não foram alterados conteúdos, manifestos, IDs ou armazenamento.
- A checagem de tipos e templates Angular passou, assim como os três testes puros de navegação via Jasmine em Node; a regeneração do índice de aprendizagem não produziu diferenças. Atualizados os specs de home, shell, navegação e rotas, incluindo a disponibilidade/progresso do card, os sete módulos no destino e a compatibilidade dos links. Os bundles desses specs e de `app.routes.spec.ts` compilaram, mas Karma não pôde abrir a porta 9876 (EPERM).
- O build original em cópia temporária foi bloqueado pelo DNS da fonte externa Roboto. Desativando somente a incorporação de fontes nessa cópia, o build de produção pré-renderizou 74 rotas, sem novos avisos de orçamento (permaneceram os três preexistentes em Cálculo). A conferência estática validou o menu em todas as páginas, as quatro seções, a âncora original, o card e CTA de vetores, a ausência do planejamento na home, a preservação da HOME-01 a HOME-06, a lista de sete módulos recolhida e a disponibilidade 1/7 nas duas rotas de Fundamentos, além das regras responsivas, de foco e de movimento reduzido. O gate de SEO verificou 69 páginas canônicas, quatro aliases, títulos/descrições e 23 imagens.
- Nenhuma configuração compartilhada do monorepo foi alterada ou precisa ser alterada nesta etapa. A validação visual responsiva, a navegação por teclado/toque, a execução dos testes DOM com progresso e o aceite do usuário continuam pendentes. Após aceite, retomar HOME-08 e verificar a retomada já implementada em VD-04.

- **Aceite visual:** o usuário confirmou HOME-07 em 2026-12-30 e autorizou HOME-08.

### HOME-08 — 2026-12-30

- A VD-04 já implementava a última atividade global, posições por curso e retomada por IDs. Foi preservado o contrato `visualab-learning-position-v1` e os demais formatos de armazenamento; nenhuma nova chave, rota ou carregamento de conteúdo integral na home foi necessário.
- `resume-activity.ts` resolve a atividade usando o catálogo leve e os serviços existentes. O bloco fica após o microexperimento, antes de Explore/Estude/Pratique, sem placeholder na primeira visita. Exibe o título em uma linha própria, área/curso e ponto de retorno (etapa, exercício, passo, lição ou texto com nível HSK). O CTA continua nativo, com foco e descrição associada ao título/contexto; o layout flexível permite empilhamento e quebra de títulos extensos.
- Nos três módulos de Cálculo e na lição ML, o link canônico abre diretamente o módulo no item corrente e passo recuperável. Experimentos e mandarim recebem a URL exata e a trilha válida, se aplicável. Não se promete restaurar respostas, controles dos widgets ou rolagem. “Retomar revisão”/“Revisar atividade” aparecem somente para item concluído ou texto marcado como lido; a cache de conclusões tornou-se reativa para refletir a alteração sem uma nova visita.
- Um registro de curso precisa ter posição v1 estruturalmente válida e item corrente coincidente com a última referência; a normalização rejeita objetos incompletos e não converte recuperação genérica do item corrente em visita global. Passos recuperáveis seguem a lógica existente de checagens de Cálculo. Destinos removidos/inconsistentes são omitidos, sem recorrer a uma atividade anterior arbitrária; conclusões legadas isoladas não geram retomada. Uma visita válida em memória continua utilizável após falha de escrita, com o aviso existente.
- Casos de verificação: primeira visita e progresso legado sem posição; retorno ao passo de teoria, exercício, processo e ML; lição de Experimentos com trilha e remoção de importado; texto de mandarim e alternância de marcação; estado malformado/ausente, armazenamento bloqueado, reset e atualização de revisão. Specs puros, serviços, DOM e rotas adicionados/ampliados para esses casos.
- A checagem de tipos e templates Angular passou e a regeneração do índice de aprendizagem não produziu diferenças. Os 16 testes puros de resolução/estado/índice passaram via Jasmine em Node. Uma verificação adicional em Node com injetor Angular e armazenamento simulado confirmou os serviços reais: ausência inicial, restauração de posição após recriar os serviços, atualização reativa da conclusão, texto e marcação/desmarcação, trilha válida, lição removida e registro malformado.
- Os bundles dos specs de home, retomada (resolução/rotas) e progresso compilaram. Karma não conseguiu abrir a porta 9876 (EPERM), portanto os novos testes DOM e de navegação pelo CTA não foram executados em navegador. A validação visual responsiva e por teclado permanece pendente.
- O build original em cópia temporária foi bloqueado pelo DNS da fonte externa Roboto. Desativando somente a incorporação dessa fonte na cópia, a produção pré-renderizou 74 rotas com os mesmos três avisos preexistentes de Cálculo e nenhum novo aviso. A inspeção do HTML pré-renderizado confirmou uma primeira visita sem bloco de retomada nem aviso de armazenamento, microexperimento seguido dos três atalhos, as quatro seções/links da HOME-07 e regras previstas de quebra, foco e empilhamento. O gate de SEO verificou 69 páginas canônicas, quatro aliases, títulos/descrições e 23 imagens.
- Nenhuma configuração compartilhada do monorepo foi alterada. Para aceite visual, iniciar uma atividade em cada modalidade, voltar à home e conferir título, posição, CTA e retorno; em uma janela sem progresso, conferir que o bloco não aparece. Próxima etapa após aceite: HOME-09.

- **Aceite visual:** o usuário confirmou HOME-08 em 2026-12-30 e autorizou HOME-09.

### HOME-09 — 2026-12-30

- O cartão de Mandarim incorpora a frase editorial 我喜欢学习中文。, organizada em quatro palavras com pinyin visível, pontuação chinesa e tradução integral. O cabeçalho do cartão reúne ícone de 48 px, título e identificação de leitura guiada.
- A consulta usa botões nativos com área mínima de 44 px, indicação visual e `aria-pressed`, foco visível, marcação de idioma e painel de significado com `role="status"`. A primeira palavra tem a glosa visível por padrão; o mouse, foco de teclado e ativação por toque/clique consultam a palavra correspondente. O significado persiste até outra palavra ser consultada, sem tooltip flutuante. Em larguras até 820 px, frase e glosa ficam empilhadas, com quebra entre palavras; não há animação.
- A amostra editorial de quatro palavras fica isolada em `MandarinPreviewComponent`, sem carregar o dicionário ou os textos na home, nem alterar preferências, progresso, última visita ou armazenamento. O CTA “Ler textos”, a rota `/linguas`, a contagem, os níveis e os focos permanecem. O Laboratório de Tons continua acessível apenas pela rota direta: TON-03 foi aceita como protótipo, mas seu piloto TON-04 ainda não foi publicado; nenhuma entrada prematura foi adicionada.
- Specs de home verificam a segmentação, pinyin, tradução, seleção inicial, consulta por mouse/foco/ativação nativa, anúncio da glosa, preservação de progresso e acesso ao hub. A checagem Angular de tipos e templates passou, e a regeneração do índice não gerou diferenças.
- O build original em cópia temporária foi bloqueado pelo DNS da fonte externa Roboto. Desativando apenas a incorporação de fontes nessa cópia, a produção pré-renderizou 74 rotas com os mesmos três avisos preexistentes de CSS de Cálculo e nenhum novo aviso. O HTML da home confirmou a primeira visita sem retomada, as quatro seções, as quatro palavras, pinyin, tradução, glosa inicial, atributos dos botões, CTA, 22 textos, HSK 1–5, quatro focos e as regras de foco, quebra e empilhamento. O gate SEO conferiu 69 páginas canônicas, quatro aliases, títulos/descrições e 23 imagens.
- A verificação com Angular SSR em Node e handlers simulados confirmou a atualização reativa das quatro glosas e de `aria-pressed` pela ligação dos eventos. Os bundles dos specs de home e conteúdo de mandarim compilaram, mas o Karma não pôde abrir a porta 9876 (EPERM); o Chrome headless também falhou por restrição de sockets. Os eventos reais de teclado/toque e a validação visual em desktop/celular permanecem pendentes. Nenhuma configuração compartilhada foi alterada.
- Para o aceite visual, testar a consulta das quatro palavras no desktop, verificar a permanência do significado, percorrer os botões e “Ler textos” com Tab e ativá-los com Enter/Espaço, repetir por toque em celular e conferir a ausência de nova atividade retomável. Após aceite, seguir para HOME-10.

- **Aceite visual:** o usuário confirmou HOME-09 em 2026-12-30, elogiou a experiência interativa dentro do cartão e autorizou HOME-10.

### HOME-10 — 2026-12-30

- A pergunta “Em que ponto a reta fica horizontal?” e a instrução para mover o ponto laranja substituem a pista genérica abaixo da curva. A composição de onda, tangente e 学习 permanece a mesma, com os mesmos períodos, dimensões, controle Pausar/Retomar, arrasto, teclado, pausa fora da tela e preferência por movimento reduzido. O desafio não exige iniciar uma rodada nem impede explorar livremente ou seguir para o catálogo.
- A direção da tangente deriva da mesma fase da senoide usada no desenho. Para a posição horizontal normalizada `u` entre 0 e 1, a inclinação relativa é `cos(3πu)`; o limiar `|cos(3πu)| ≤ 0,12` (12% do módulo máximo da inclinação) é independente das dimensões do canvas e alcançável com passos de teclado de 2%. Os três extremos em 1/6, 1/2 e 5/6 são aceitos, não uma única coordenada aproximada.
- A exploração manual apresenta “A reta sobe/desce da esquerda para a direita” ou “Aqui a inclinação está próxima de zero.” em região viva. O feedback muda ao sair da região e é limpo ao retomar a animação; passagem automática por um extremo, foco e pausa sem mover não contam como descoberta. O slider informa a direção em `aria-valuetext` quando pausado. Não há pontos, conclusão, armazenamento, bloqueio ou atividade retomável pela exploração na home. A pausa e o link têm foco visível e altura mínima de 44 px; os controles se reorganizam até 540 px.
- “Descobrir o que é uma derivada” está disponível desde o início e abre a lição existente **Da secante à tangente**, pelo endereço `/calculo/teoria?licao=secant-to-tangent`. O host de Cálculo valida a entrada pelo ID real, prioriza a lição explícita sobre a última do módulo e restaura o passo validado daquela lição. Um ID desconhecido recorre à lógica anterior de retomada, ou mantém a lição aberta se o host for reutilizado. Escolher outra lição ou reiniciar progresso remove somente o parâmetro `licao` do endereço, preservando outros parâmetros e o fragmento. Links normais e de HOME-08 não mudam; a canonical, as 74 rotas pré-renderizadas, o índice e o contrato de persistência também não mudam. Visitar a lição é registrado normalmente, sem conceder conclusão.
- A checagem de tipos/templates Angular e a regeneração do índice passaram. Os três testes puros da direção, tolerância e alcançabilidade por teclado passaram via Jasmine em Node. Uma verificação Angular SSR em Node com desenho e geometria simulados confirmou a ligação dos handlers de teclado/arrasto, os três extremos, feedback, pausa, ausência de progresso na home, CTA, navegação efetiva, retomada de passo, alias, parâmetro inválido e troca de lição com limpeza do parâmetro. Os specs de home, curva, Cálculo e retomada foram ampliados ou recompilados, mas Karma não pôde abrir a porta 9876 (EPERM).
- O build original em cópia temporária voltou a ser bloqueado pelo DNS da fonte Roboto. Desativando apenas a incorporação da fonte na cópia, a produção pré-renderizou 74 rotas com os mesmos três avisos preexistentes de CSS de Cálculo. O HTML confirmou a pergunta, slider, pausa, status inicialmente vazio, CTA com a lição, regras de foco e responsividade, as quatro seções, a demonstração HOME-09 e a ausência de retomada em primeira visita. O gate SEO conferiu 69 páginas canônicas, quatro aliases, títulos/descrições e 23 imagens. O Chrome headless foi bloqueado por sockets; inspeção visual e eventos reais de mouse/toque/teclado continuam pendentes. Nenhuma configuração compartilhada foi alterada.
- Para o aceite visual, deixar a onda rodar sem feedback automático; arrastar o ponto até os três extremos e para fora deles, retomar o movimento, usar teclado e tocar no celular. Conferir o link da lição antes e depois do desafio, a manutenção do ponto escolhido ao retomar e a ausência de progresso gerado na home. Após aceite, executar HOME-11.

- **Aceite visual:** o usuário confirmou HOME-10 em 2026-12-30 e autorizou HOME-11.

### HOME-11 — 2026-12-30

Revisão do conjunto HOME-01–10, sem criar outra seção, mudar a ordem editorial,
renomear rotas ou chaves de progresso, substituir a identidade visual ou importar
conteúdo de lições na home.

| Achado na revisão de código e estilos | Ajuste |
| --- | --- |
| O menu persistente não tinha mecanismo explícito de salto; o link do rodapé não tinha foco definido pelo projeto. | Primeiro link de Tab “Ir para o conteúdo”, visível ao receber foco, com destino no `main` focável programaticamente. A ativação normal não modifica a rota/fragmento. Foco também na atribuição do rodapé. |
| CTAs de módulos iniciados podiam ter o mesmo nome acessível “Continuar” ou “Revisar”; marca, link geral de experimentos e atribuição não garantiam 44 px de altura. | Rótulos dos CTAs de Cálculo/ML incluem a ação visível e o título do módulo; alvos dos links e CTAs da home e do shell têm altura mínima de 44 px. |
| Translação de hover de todos os cartões era aplicada mesmo em dispositivos sem hover; a regra de movimento reduzido não abrangia os cartões de Cálculo. | Elevação apenas com hover e ponteiro fino; transição e translação suprimidas em todos os cartões e atalhos sob movimento reduzido. |
| Borda dos botões de palavras tinha contraste baixo contra o próprio fundo; tangente semitransparente tinha margem de contraste pequena. | Borda das palavras não selecionadas com contraste nominal de 3,33:1 contra a superfície e 3,89:1 contra o fundo; opacidade da tangente de 55% para 80%, de aproximadamente 3,44:1 para 5,96:1 sobre o fundo com brilho máximo. A reta e o ponto mantêm o laranja original. |
| Retorno de uma aba oculta poderia computar o tempo decorrido fora dela; cartões extensos podiam ficar sujeitos à largura mínima implícita do grid/flex. | A animação cancela o quadro pendente ao ocultar a aba e reinicia a referência temporal quando visível, sem mudar a intenção de Pausar/Retomar; cartões podem encolher e quebrar palavras longas em vez de exceder a largura. |

Verificações:

- Cálculo nominal de contraste na paleta escura, considerando a composição das
  transparências relevantes: texto secundário sobre hover 5,38:1; verde sobre
  hover 5,41:1; texto escuro do CTA sobre laranja 9,43:1; selo de leitura 5,51:1;
  selo teal 5,76:1; glosa teal 6,72:1. São amostras calculadas a partir das cores
  declaradas, não uma auditoria WCAG completa nem medição de pixels em navegador.
- Novos specs verificam o salto para o conteúdo, os 20 controles da home em
  ordem natural de Tab (sem retomada), rótulos de continuação distintos e
  suspensão/retorno da animação por visibilidade, inclusive pausa manual.
  Checagem Angular de tipos/templates aprovada; 22 specs puros de curva,
  retomada, persistência e navegação executados em Node sem falhas; o índice
  de aprendizagem regenerado ficou idêntico.
- Simulação em Node com Angular SSR, usando os componentes e rotas reais,
  confirmou ordem do catálogo/menu, handler do salto, três extremos da curva
  e consulta das quatro glosas sem gravar atividade na home. Conferiu o link
  da tangente, a retomada de teoria, prática, processo, ML, experimento com
  trilha e texto em estado de revisão; posição recuperável, nomes de CTAs,
  ausência de conclusão automática, aviso de armazenamento indisponível e
  ocultação de referência removida. Uma simulação adicional do agendamento
  de quadros confirmou ocultação, retorno sem salto temporal, suspensão fora
  da tela e manutenção da pausa manual. Desenho, geometria e eventos de interação
  foram simulados; isso não verifica foco real, toque nem layout.
- Build original em cópia temporária novamente bloqueado por DNS da Roboto.
  Sem incorporar a fonte externa nessa cópia, o build final pré-renderizou
  74 rotas, exatamente o conjunto de HOME-10; orçamento de CSS da home dentro
  do limite de 6 kB e somente os três avisos anteriores de Cálculo. SEO:
  69 páginas canônicas, quatro aliases, 23 imagens de compartilhamento verificadas.
  Inspeção estática confirmou os 20 links internos renderizados na primeira
  visita (incluindo menu e salto), destinos e fragmentos únicos, ícones, presença
  do salto nas 74 páginas, 20 controles da home em ordem de DOM, ausência de
  retomada inicial, glosa selecionada e regras de foco, toque e responsividade.
- Bundles dos specs de home, shell, rotas, lab e retomada compilaram, mas Karma
  não abriu a porta local (EPERM). Chrome headless falhou por restrição à criação
  de sockets; não havia navegador com servidor local disponível. Nenhum ajuste fora
  da pasta do projeto nem alteração da configuração compartilhada foi realizado.

- **Aceite:** o usuário confirmou a validação de HOME-11 em 2026-12-30.
  Todas as entregas do roadmap estão implementadas e a revisão final foi aprovada.
  O aceite não implica execução documentada de cada cenário da matriz técnica.

## Validação final

| Cenário de aceite manual | Critério | Estado |
| --- | --- | --- |
| Primeira visita, desktop a 1.348 px | Hero e atalhos, quatro trilhas em 2 × 2, acesso a Cálculo pelo menu, Línguas e ML visíveis no catálogo, sem retomada vazia. Comparar captura/altura com a referência de 3.750 px da home anterior na mesma largura. | Ordem, rotas e estados confirmados em HTML/SSR; comparação visual e altura pendentes. |
| Celular a 320, 360 e 390 px; tablet a 768 px; desktop com zoom de 200% | Menu e cards sem corte/rolagem horizontal; CTA de ML e retomada legíveis; quebra por palavra e glosa abaixo quando necessário; nenhuma ação depende de hover. | Regras de CSS verificadas; geometria, zoom e toque reais pendentes. |
| Teclado e leitor de tela | Tab começa no salto, ativa-o com Enter e segue para o conteúdo; testar também o menu, as âncoras, a curva com setas/Home/End/Page Up/Down, pausa, os quatro botões de palavras, CTAs e rodapé. Shift+Tab percorre o inverso e o foco permanece visível. | Ordem DOM, semântica e handlers verificados; foco, leitura e ativação reais pendentes. |
| Animação | Encontrar os três extremos apenas por exploração manual, sair deles, retomar sem salto; rolar para fora da tela, alternar aba, habilitar movimento reduzido; verificar rolagem vertical ao tocar na curva. | Lógica verificada por specs puros e simulação; movimento, captura de ponteiro e preferência reais pendentes. |
| Retomada | Iniciar uma atividade de cada modalidade e voltar, inclusive após recarregar; reabrir o ponto/título corretos. Conferir texto lido, trilha, reset, registro inválido e armazenamento bloqueado. | Resolução, rotas e estado em memória verificados; persistência/reload e navegação em navegador pendentes. |
| Didática | Um visitante sem conhecimento de derivadas entende o que investigar, consulta uma palavra e encontra uma atividade adequada sem confundir a demonstração com progresso. | Hipótese editorial sustentada pelos componentes e pelos aceites incrementais; ainda requer observação de novos alunos, não houve teste de usabilidade. |

Executar a matriz no ambiente autorizado com `npm run test:headless` (raiz do
monorepo), `npm run build -- ml-platform` e `npx ng serve ml-platform`. O gate de
SEO pode ser executado depois do build com
`node projects/ml-platform/scripts/verify-seo-build.cjs`. Usar perfis de teste
separados para primeira visita e armazenamento bloqueado, sem apagar o progresso
pessoal do usuário. Registrar as evidências das verificações que ainda não foram
executadas, sem confundir a aprovação do conjunto com a execução integral da matriz.
