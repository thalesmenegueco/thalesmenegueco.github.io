# VisuaLab — Plano de evolução da página inicial

29 de dezembro de 2026 · Plano v1, com acompanhamento da implementação no repositório.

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
| HOME-05 | Alta | Baixa | Ordenar Cálculo I, Cálculo em processo e Matemática aplicada ao Cálculo. Sugerir “Comece aqui” no primeiro card e manter acesso independente aos três. | Planejada |
| HOME-06 | Alta | Baixa | Usar uma pergunta por trilha no lugar de texto redundante. Confirmar que os módulos disponíveis permitem investigar a pergunta. | Planejada |
| HOME-07 | Média | Baixa | Substituir Outros Cursos por Matemática para Machine Learning na seção e no menu. Destacar a lição de vetores em card compacto, indicar desenvolvimento e transferir os módulos planejados para a página do curso. | Planejada |
| HOME-08 | Alta | Média | Verificar como o projeto registra progresso. Reaproveitar dados existentes ou salvar localmente a última atividade retomável. Exibir título, ponto de retorno e link direto. Omitir o bloco quando os dados faltarem, forem inválidos ou o destino tiver sido removido. | Planejada; verificar reaproveitamento de VD-04 |
| HOME-09 | Média | Média | Demonstrar uma frase em mandarim com pinyin, tradução e consulta por palavra via toque, teclado e mouse. Manter acesso às histórias. Avaliar entrada para o Laboratório de Tons quando estiver maduro e publicado. | Planejada |
| HOME-10 | Média | Média | Propor um desafio opcional na curva, dar retorno quando a inclinação estiver próxima de zero e oferecer acesso à lição relacionada. Manter pausa, operação por teclado e preferência por movimento reduzido. | Planejada |
| HOME-11 | Alta | Média | Revisar a experiência completa em celular e desktop, incluindo contraste, foco, ordem de navegação, toque, links, animação e retomada. Registrar resultados e pendências. | Planejada |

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

Até HOME-04, nenhuma alteração nas configurações compartilhadas foi necessária.
Não há ajuste de configuração específico pendente; há validações técnicas ainda
pendentes por restrições do ambiente. Após a validação da HOME-04, a próxima
implementação é HOME-05; preservar as alterações locais ainda não commitadas
de HOME-01/02/03/04. A ordem vigente do catálogo e do menu é Experimentos →
Cálculo → Línguas → Outros Cursos; manter essa decisão nos documentos e nas
instruções de projeto que descrevam a hierarquia da home.

## Exemplos editoriais para implementação

**Abertura** — Explore matemática, ciência e línguas por meio de experiências interativas. Manipule variáveis, descubra padrões e construa sua intuição antes de conhecer a teoria.

| Trilha | Pergunta |
|---|---|
| Matemática e padrões | Como uma equação pode produzir um movimento aparentemente imprevisível? |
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

## Validação final

- [ ] Na primeira visita, explorar uma ideia sem conhecer o nome do conceito e encontrar o curso de Cálculo pelo menu.
- [ ] Voltar após iniciar uma lição ou leitura e retomar o ponto correto. Verificar também a página com armazenamento indisponível.
- [ ] Percorrer a página por teclado e por toque, sem depender de passar o mouse ou de perceber cores.
- [ ] Comparar capturas antes e depois na mesma largura, conferindo a posição de Cálculo e a visibilidade de Línguas.
- [ ] Registrar quais hipóteses foram confirmadas por observação e quais ainda precisam de feedback dos alunos.
