# VisuaLab — plano de evolução de UX e didática

**Origem:** análise holística do projeto em 2026-12-19.  
**Estado:** VD-00 e VD-01 concluídos em 2026-12-26. As demais entregas implementadas mantêm seus critérios de aceite. Evidências e limitações no controle de execução e na [linha de base](UX_DIDATICA_BASELINE.md).
**Objetivo:** consolidar a experiência existente antes de ampliar significativamente o catálogo.

Este documento é a referência para a priorização das melhorias transversais do VisuaLab. Os
READMEs de cada seção e as especificações dos contratos continuam sendo a referência sobre o
comportamento efetivamente implementado. Ao entregar uma etapa, atualizar ambos: este plano
(com estado e evidências) e os documentos locais afetados (com o comportamento real).

O [roadmap de SEO](SEO_ROADMAP.md), validado em 2026-12-25, complementa este plano.
A implementação da SEO-01 e da SEO-02 foi antecipada a pedido do usuário em 2026-12-26
e 2026-12-27, respectivamente. O aceite visual/interativo da VD-02 continua pendente.
A SEO-03 já foi validada localmente. A publicação e a SEO-04 têm prioridade temporária
para tornar o catálogo descobrível. Em seguida, retomar a VD-05 e integrar
SEO-05–08 às entregas de acessibilidade (VD-07), metadados (VD-09) e conexões (VD-10),
sem duplicar implementações nem mudar a ordem didática interna.

O [plano de evolução da home](HOME_ROADMAP.md) detalha as mudanças de apresentação
e descoberta do catálogo. Desde HOME-07 (2026-12-30), a ordem editorial vigente é
Experimentos → Cálculo → Línguas → Matemática para Machine Learning, sem alteração
dos critérios de acessibilidade, das rotas ou dos retornos definidos pela VD-03.
A área de ML apresenta apenas módulos disponíveis na home; o planejamento está
na página do curso. HOME-09 acrescenta uma amostra editorial interativa à
entrada de Mandarim, preservando a separação entre catálogo e leitor e mantendo
o progresso de leitura independente da demonstração. HOME-10 acrescenta o
desafio opcional de inclinação à curva do hero, sem pontuação ou gravação na
home, com acesso à lição existente de tangente por ID validado. HOME-11
consolida a revisão técnica das dez entregas anteriores com melhorias de foco,
contraste, alvos de toque, reflow e movimento. O usuário aprovou HOME-11 em
2026-12-30, encerrando o roadmap de implementação da home. Os critérios de aceite em
navegador ficam na matriz do plano HOME e devem complementar a VD-07, não
substituir sua auditoria das outras páginas. A linha de base
abaixo preserva a ordem histórica de 2026-12-19.

## 1. Diagnóstico e linha de base

A análise examinou o código, os estilos, os contratos de conteúdo e os fluxos das seções,
não uma amostra de alunos. Uma compilação de desenvolvimento em cópia temporária teve êxito;
o servidor local não pôde ser iniciado naquele ambiente, portanto não houve inspeção
visual em navegador, medição de acessibilidade em execução ou teste de usabilidade. Os riscos
de layout são hipóteses a validar, não defeitos visuais comprovados.

Linha de base em 2026-12-19:

- **Cálculo:** 7 lições teóricas, 6 exercícios aplicados e um processo de 8 etapas.
- **Experimentos:** 7 módulos, 40 lições, 26 tipos de experimento e 4 trilhas não exclusivas.
- **Línguas:** 22 textos em mandarim, HSK 1–5, quatro apoios de leitura independentes.
- **ML:** 12 lições contratadas (Fundamentos), uma com conteúdo auditado e jogável;
  sete cartões de módulos indisponíveis no catálogo dos quatro cursos de ML.
- **Home:** ordem Cálculo → Experimentos → Línguas → Outros Cursos; microexperimento
  interativo de onda e tangente, com suporte a toque, teclado, pausa e movimento reduzido.

A identidade pedagógica e a variedade das investigações são pontos fortes. O maior gargalo
é a integração entre experiências: retomar estudos, navegar entre conceitos, receber feedback
explicativo e distinguir exploração, prática e compreensão. Aumentar o volume de conteúdos
sem resolver esses pontos tende a ampliar o custo de manutenção e de orientação do aluno.

### Achados verificáveis

| Achado | Onde foi observado | Itens do plano |
| --- | --- | --- |
| A etapa "Onde o carro acelera?" solicita velocidade positiva, não aceleração. | `src/app/calculus/lesson-data.ts`, `derivative-function-explorer.component.ts` | VD-01 |
| Seis de sete lições teóricas de Cálculo têm a alternativa correta na primeira posição; a validação de `limitTableCompletion` é sempre verdadeira e alguns widgets emitem valores iniciais que satisfazem metas. | `src/app/calculus/lesson-data.ts`, `calculus.engine.ts`, widgets do Cálculo | VD-01, VD-06 |
| Feedback incorreto dos Experimentos é genérico; marcar conclusão depende de acertar o quiz (ou haver conclusão anterior), não de investigar o widget. | `src/app/lab/lab-lesson.component.{html,ts}` | VD-02, VD-05 |
| Nomes internos de widgets e termos técnicos escapam para a interface; o catálogo de Experimentos expõe a lista de tipos JSON na entrada do aluno. | Templates de Cálculo e de `src/app/lab/lab-hub.component.html` | VD-02, VD-03 |
| A navegação persistente usa "Formas" e "Palavras", embora a home já tenha quatro seções. | `src/app/app.html`, `studies/studies.component.html` | VD-03 |
| O agregado da home contempla Cálculo e Fundamentos, mas não Experimentos; o card de mandarim anuncia 20 textos, enquanto a coleção tem 22. | `src/app/studies/studies.component.{html,ts}`, `lab/lab-store.ts`, `languages/mandarin-texts.ts` | VD-03, VD-04 |
| Cálculo abre na primeira lição/etapa; Experimentos abre na primeira não concluída; mandarim perde filtros e apoios por recriação da página. | Componentes de Cálculo, `lab-store.ts`, `language-hub.component.ts`, `mandarin-reader.component.ts` | VD-04 |
| Indicadores de lições experimentais têm 30 × 30 px; glosas de mandarim são marcadas como `aria-hidden`. | `lab-lesson.component.scss`, `mandarin-reader.component.html` | VD-07 |
| Fórmulas de Experimentos são texto simples, ao contrário de Cálculo/ML; não há metadados comuns de dificuldade recomendada. | `lab-lesson.component.html`, `lab.types.ts`, `lab-tracks.ts` | VD-08, VD-09 |

## 2. Princípios que devem sobreviver às mudanças

1. **Primeiro você vê. Depois você nomeia.** Em atividades investigativas, começar por uma
   pergunta, observar e formalizar; não antecipar a resposta por conveniência da UI.
2. **Descoberta guiada, não interação pela interação.** Cada controle deve ajudar a responder
   uma pergunta. A previsão antes da manipulação é uma ferramenta opcional, não uma regra
   que obrigue toda lição a funcionar como quiz.
3. **Matemática como ferramenta de investigação.** Partir de fenômenos da ciência, natureza
   ou ficção, preservando a distinção entre realidade, modelo, analogia e ficção. A teoria da
   informação é fio condutor, não uma obrigação de encaixar todo conceito em entropia.
4. **Três modalidades complementares:** explorar (curiosidade), estudar (sequência estruturada)
   e praticar (contato recorrente e aplicação). Não são novas categorias obrigatórias da home.
5. **Liberdade com orientação.** Indicar caminhos, duração e conhecimentos úteis sem bloquear
   módulos independentes. Trilhas continuam não exclusivas e podem compartilhar módulos.
6. **Consistência comportamental, não uniformidade de telas.** Preservar a identidade visual,
   ícones, animação da home, tema de leitura e os três formatos do Cálculo. Compartilhar padrões
   de navegação, retorno, feedback, acessibilidade e retomada, sem fundir os motores de lição.
7. **Conclusão não significa domínio.** Diferenciar conclusão de quiz/exercício/etapa, visita,
   leitura autodeclarada e avaliação de compreensão. Não transformar tudo em pontos.
8. **Privacidade e simplicidade.** Priorizar estado local, sem exigir conta, sincronização na
   nuvem ou telemetria. Preservar rotas, IDs, chaves de progresso existentes, compatibilidade
   de módulos JSON v1 e carregamento lazy das seções. Alteração de contrato exige migração
   explícita, testes de compatibilidade e atualização da documentação de autoria.

## 3. Prioridades, dependências e ordem de entrega

**P0 (crítica):** corrigir desinformação e falhas bloqueadoras.  
**P1 (alta):** melhorar a qualidade didática e a jornada essencial.  
**P2 (média):** ampliar a integração, acessibilidade e autonomia depois das bases.
Problemas de acessibilidade bloqueadores identificados em qualquer etapa são P0, não aguardam P2.  
**P3 (futura):** expansão que requer maior infraestrutura, conteúdo ou validação.

A ordem abaixo considera prioridade **e dependência**: uma melhoria local precede a mudança
do motor; a navegação precede a retomada; identificadores estáveis e metadados precedem links
contextuais; um piloto validado precede a adoção em massa.

| Ordem | Etapa | Prioridade | Itens | Depende de | Resultado |
| --- | --- | --- | --- | --- | --- |
| 0 | Linha de base e correções de precisão | P0/P1 | VD-00, VD-01 | — | Conteúdo e fluxos atuais confiáveis |
| 1 | Jornada essencial e continuidade | P1 | VD-03, VD-04 | 0 | Entrada, navegação e retomada coerentes |
| 2 | Qualidade da investigação e do feedback | P1 | VD-02, VD-05, VD-06 | 0; jornada da etapa 1 estável | Piloto aprovado antes de escalar |
| 3 | Acessibilidade e legibilidade | P2/P0 | VD-07, VD-08 | padrões de 1–2 | Acesso e representação consistentes |
| 4 | Descoberta e rede de conhecimento | P2 | VD-09, VD-10 | 1 e 3; IDs estabilizados | Catálogo orientador e links entre conceitos |
| 5 | Aprendizagem de línguas | P2/P3 | VD-11, VD-12 | 1, 3 | Leitura com compreensão, áudio e revisão em incrementos |
| 6 | Completar um percurso de ML | P3 | VD-13 | 0–3; pipeline íntegro | Um percurso curto e concluível, auditado |

Não é necessário terminar todo o backlog para publicar uma melhoria. Cada etapa deve ser
dividida em entregas pequenas, revisáveis e independentes quando possível. A ordem é proposta
para o próximo ciclo; pode ser alterada com justificativa registrada, sem expandir por
inércia todas as disciplinas ao mesmo tempo.

## 4. Backlog de implementação

Todos os itens abaixo estavam **pendentes** na criação deste plano; os iniciados têm estado indicado e registro de execução. Cada ID é estável, para
permitir referências em issues, commits e revisões.

### Etapa 0 — Confiabilidade e linha de base

- [x] **VD-00 · P0 — Estabelecer referência verificável.** Concluído em 2026-12-26, com [matriz B01–B12, capturas e resultados dos testes](UX_DIDATICA_BASELINE.md#execução-da-vd-00-em-2026-12-26).
  - **Justificativa:** há análise estática e build, mas nenhuma observação em navegador nesta
    revisão. Não atribuir notas de usabilidade como se fossem medidas de usuários.
  - **Implementação:** registrar capturas e fluxos representativos em desktop e celular:
    home, Cálculo (3 formatos), Experimentos (hub e lição), Línguas (hub e leitor) e ML.
    Registrar contagens, chaves locais, rotas e estado da suíte antes de mudar comportamento.
  - **Aceite:** existe uma matriz de verificações com resultados, limitações e regressões
    reproduzíveis; defeitos bloqueadores viram tarefas P0. Se o navegador não estiver
    disponível, marcar os casos como não verificados e não apresentá-los como aprovados.

- [ ] **VD-00.1 · P0 — Nomear os controles essenciais das investigações.** B12 confirmou
  sliders sem nome acessível no limite de Cálculo I, no limite do processo RC e no
  widget de vetores. Associar os rótulos a seus controles e revisar os demais
  sliders desses componentes. Conferir que a árvore de acessibilidade distingue
  c₁ de c₂ e anuncia nome, valor e unidade quando aplicável. Percorrer a atividade
  com teclado e leitor de tela. Esta correção bloqueadora integra a VD-07.
  [Reprodução](UX_DIDATICA_BASELINE.md#achados-reproduzíveis)

- [ ] **VD-00.2 · P2 — Exibir zero sem sinal negativo em autoinformação.** B07 mostrou
  `-0,000 bits` a 100% em navegador. Normalizar a exibição de zero, preservando o
  arredondamento dos valores não nulos e o domínio da curva. Integra a VD-08.
  [Reprodução](UX_DIDATICA_BASELINE.md#achados-reproduzíveis)

- [ ] **VD-00.3 · P1 — Aplicar a folha de estilos quando a fonte remota falhar.**
  Em B09, a configuração de produção sem otimização de fontes deixou a folha
  principal em modo de impressão após uma falha de DNS. Garantir a aplicação dos
  estilos e da paleta de Mandarim em tela, usando a fonte de fallback quando
  necessário.
  [Reprodução](UX_DIDATICA_BASELINE.md#achados-reproduzíveis)

- [ ] **VD-00.4 · P2 — Ajustar os cartões de Cálculo aplicado a 320 px.** O
  teste de largura abaixo de B04 confirmou corte da margem direita dos cartões
  do exercício e das ideias mobilizadas. Preservar a leitura e a operação do
  formulário nesse tamanho. Integra a VD-07.
  [Reprodução](UX_DIDATICA_BASELINE.md#achados-reproduzíveis)

- [x] **VD-01 · P0/P1 — Revisar precisão conceitual e qualidade das questões.** Concluído em 2026-12-26. [Aceite em navegador e capturas](UX_DIDATICA_BASELINE.md#aceite-da-vd-01-em-2026-12-26).
  - **Justificativa:** uma explicação incorreta compromete a confiança; padrões previsíveis
    nas alternativas enfraquecem a verificação.
  - **Implementação:** corrigir "Onde o carro acelera?" para uma pergunta coerente com o
    sinal da velocidade (ou, se o objetivo for aceleração, mostrar e avaliar a derivada da
    velocidade). Revisar Cálculo, Experimentos e os textos introdutórios de Línguas:
    evitar generalizar caracteres chineses como desenhos; conferir fórmulas, unidades,
    domínios, rótulos, hipóteses e alternativas. Variar posições corretas no Cálculo sem
    trocar IDs de lição ou invalidar progresso.
  - **Aceite:** cada caso corrigido tem exemplo ou teste quando aplicável; as perguntas
    correspondem ao que o widget de fato representa; nenhuma alternativa correta se torna
    ambígua. Identificar, sem presumir erro, atividades livres cujo objetivo seja observar.

### Etapa 1 — Jornada essencial

- [ ] **VD-03 · P1 — Atualizar navegação e hierarquia da home.** Em andamento: implementado; aceite visual/interativo pendente.
  - **Justificativa:** "Formas" e "Palavras" não correspondem ao catálogo atual; sete
    cartões indisponíveis competem com conteúdos utilizáveis e termos de implementação
    distraem o aluno.
  - **Implementação:** navegação com Experimentos, Cálculo, Línguas e Outros Cursos
    (ordem atualizada pela HOME-04);
    acesso direto a seções da home e hubs, destaque de seção atual e retorno contextual.
    Compactar módulos de ML indisponíveis sem esconder o disponível nem prometer rotas
    futuras. Corrigir as contagens de leitura para refletirem um metadado leve verificável
    por teste; manter a coleção lazy. Separar importação JSON e documentação de autoria da
    entrada principal para aprender; usar rótulos de ação em vez de vocabulário interno.
    Respeitar a ordem editorial vigente do plano HOME e preservar o microexperimento aprovado.
  - **Aceite:** cada seção é alcançável pelo menu em desktop/mobile e por teclado;
    links diretos e retorno funcionam; não há botões mortos; catálogos declaram com
    honestidade o que está disponível, em construção ou concluído.

- [ ] **VD-04 · P1 — Progresso local e retomada contextual.** Implementado; usuário confirmou a validação das últimas mudanças em 2026-12-21. Matriz formal e suíte DOM ainda sem resultados completos registrados. (Depende de VD-03.)
  - **Justificativa:** reduzir esforço para reencontrar uma atividade; o número total da
    home hoje não contempla Experimentos e combina tipos de conclusão distintos.
  - **Implementação:** registrar uma referência leve à última atividade (seção, ID e
    posição estável, quando aplicável) e oferecer "Continuar aprendendo" quando existir.
    Em Cálculo/ML, retomar a lição/exercício/etapa sem assumir que visitar é concluir.
    Experimentos mantém opção de primeira lição pendente e progresso compartilhado
    entre trilhas, com estado de revisão após terminar. Preservar filtros do mandarim ao
    voltar (inclusive pelo histórico); permitir guardar os quatro apoios como preferências
    reversíveis e marcar leitura como lida por ação explícita, sem inferir compreensão.
    Apresentar progresso por seção/tipo em vez de somar leituras, etapas e quizzes como
    evidência de domínio. Manter os stores especializados e oferecer um resumo leve à home.
  - **Aceite:** recarregar e retornar retomam a última posição válida; URLs antigas,
    progresso salvo, trilhas sobrepostas e módulos importados continuam funcionando;
    armazenamento indisponível, dados corrompidos e IDs removidos têm fallback honesto;
    nunca contar a mesma lição experimental duas vezes; nenhum conteúdo pesado entra
    no bundle inicial apenas para calcular um resumo.

### Etapa 2 — Qualidade da aprendizagem

- [ ] **VD-02 · P1 — Aperfeiçoar feedback e vocabulário das lições.** Em andamento: implementado; aceite visual/interativo pendente.
  - **Justificativa:** "Ainda não, tente novamente" não orienta a correção do modelo mental;
    nomes de componentes não são conceitos que o aluno precisa memorizar.
  - **Implementação:** usar títulos legíveis em português em widgets de Cálculo e manter
    notação consistente; separar informações técnicas de autoria/avaliação onde houver.
    Propor explicações de erros ligadas a distratores plausíveis e pistas graduais;
    preservar feedback correto com raciocínio. Começar por Cálculo e um módulo de
    Experimentos; se o contrato precisar de feedback por opção, usar extensão opcional
    validada com fallback v1 e documentá-la antes de escalar.
  - **Aceite:** ao errar, o aluno recebe uma pista específica e pode tentar novamente
    sem punição; ao acertar, vê por quê. O quiz v1 original continua importável e
    os leitores de tela recebem a mudança de estado.

- [ ] **VD-05 · P1 — Piloto: prever → experimentar → comparar → explicar.**
  - **Justificativa:** formular previsão antes de observar torna explícita a hipótese
    e permite confrontar a intuição com o resultado, reduzindo a exploração mecânica.
  - **Implementação:** usar uma lição de frequência/período em *A matemática dos ciclos*.
    Antes de alterar frequência de 1 Hz a 2 Hz, apresentar uma previsão opcional;
    permitir exploração livre, comparar a previsão com a mudança de período e revelar
    a relação T = 1/f depois. Não bloquear leitura nem penalizar previsões incorretas.
    Avaliar se o formato cabe no contrato v1 como campo opcional, sem antecipar uma
    reescrita global; manter a fórmula e o quiz existentes para módulos sem previsão.
  - **Aceite:** com f = 1 Hz, T = 1 s; com f = 2 Hz, T = 0,5 s. A comparação usa
    o estado observado, permite refazer e não muda o critério de conclusão de lições
    v1. Aprovar a experiência em navegador e teclado/toque antes de adotar o padrão em
    outras lições; registrar a decisão editorial em `lab/MODULE_SPEC.md` e `lab/PROMPT.md`.

- [ ] **VD-06 · P1 — Revisar verificações de aprendizagem e transferência.**
  - **Justificativa:** acertar a alternativa ou mover um slider para uma faixa não prova
    entendimento; exigir movimento cosmético também não.
  - **Implementação:** distinguir observação livre, tarefa guiada e checagem de conceito.
    Conferir critérios de Cálculo (inclusive valores iniciais) e de Experimentos;
    somente exigir manipulação quando a tarefa realmente depender dela. Propor uma
    pergunta de transferência curta no piloto (frequência distinta da investigada),
    revisão de alternativas e, quando necessário, pergunta de resposta numérica
    ou explicação opcional. No Cálculo em processo, preservar a navegação livre e
    distinguir marcar etapa de verificar entendimento. No ML, manter a validação por
    passo e o pipeline de auditoria.
  - **Aceite:** uma atividade marcada como concluída satisfaz o critério declaradamente
    escolhido; uma visita não é uma aprovação. Aluno pode explorar novamente e acessar
    lições independentes; alternar etapas não perde indevidamente progresso. Documentar
    exemplos e testes de checagens novas, sem transformar todos os modos em provas.

### Etapa 3 — Acessibilidade e legibilidade

- [ ] **VD-07 · P2 (bloqueios P0) — Interações acessíveis e ergonomia mobile.**
  - **Justificativa:** o projeto depende fortemente de visualizações; controles pequenos,
    gráficos sem equivalentes textuais e estados pouco anunciados podem impedir o uso.
  - **Implementação:** aumentar áreas de toque dos indicadores; dar nome e estado
    acessíveis a links, filtros, progresso, widgets e respostas; tornar glosas acessíveis
    por teclado/leitor de tela, sem anunciar redundantemente todo o texto. Verificar
    foco após navegação, ordem de tabulação, contraste nos dois temas, zoom e movimento
    reduzido; oferecer valores, tendências e explicações textuais para gráficos
    relevantes. Testar recolhimento da lista de lições de Cálculo em celulares sem
    esconder progresso ou posição.
  - **Aceite:** fluxos primários funcionam com teclado, toque e leitor de tela; foco
    visível, estados distinguíveis sem depender de cor, sem corte/overflow que oculte
    controles. A animação da home conserva os recursos de acessibilidade atuais.
    Verificar em 320/390 px, tablet e desktop e registrar casos reais.

- [ ] **VD-08 · P2 — Padronizar representação matemática, unidades e textos.**
  - **Justificativa:** a notação exige continuidade visual; fórmulas longas em texto
    simples podem ser difíceis de ler e não comunicam a mesma estrutura que KaTeX.
  - **Implementação:** avaliar renderização matemática compartilhada no lab, reutilizando
    o componente existente quando viável, de modo incremental. Diferenciar formatos
    legados de LaTeX explicitamente; nunca interpretar arbitrariamente strings v1 como
    LaTeX ou HTML. Verificar eixos, unidades, separadores decimais, nomes de parâmetros,
    legendas e escala em visualizações. Preservar textos, símbolos e segurança da
    importação.
  - **Aceite:** fórmulas v1 ainda legíveis, notação nova validada, apresentação sem
    corte no mobile e sem HTML arbitrário; nenhuma mudança de significado matemático.

### Etapa 4 — Descoberta de conteúdo e conexões

- [ ] **VD-09 · P2 — Metadados editoriais úteis ao aluno.**
  - **Justificativa:** com catálogo crescente, tema sozinho não ajuda a escolher uma
    atividade adequada ao conhecimento e ao tempo disponível.
  - **Implementação:** acrescentar duração aproximada, dificuldade descritiva e
    conhecimentos recomendados, quando úteis, ao módulo/trilha (trilhas podem conter
    dificuldades mistas). Reutilizar metadados de Cálculo e Línguas; usar dados leves
    na home, sem copiar JSON de lições. Explicitar estimativas editoriais e evitar
    mais chips que o necessário.
  - **Aceite:** metadados verificáveis; recomendações não são bloqueios; módulos
    importados sem esses campos funcionam; filtros respeitam sobreposição de trilhas.

- [ ] **VD-10 · P2 — Links contextuais entre investigações.** (Depende de VD-09.)
  - **Justificativa:** aproveitar a natureza interdisciplinar sem exigir que todo
    estudante percorra uma sequência única.
  - **Implementação:** usar IDs estáveis e um catálogo leve de conexões editoriais
    com breve motivo da relação. Começar pelas lições de entropia da natureza da
    informação, arquitetura da linguagem e compressão de imagens da realidade em bits,
    distinguindo medidas, fontes de dados e modelos. Depois conectar funções/ciclos
    a Cálculo, e textos de mandarim a experimentos pertinentes. A seção "Próxima
    conexão" pode apontar para outras atividades, sem substituir a próxima lição.
  - **Aceite:** cada link resolve para uma atividade disponível; links representam
    relações substantivas e não equivalências indevidas. Não duplicar conteúdo,
    IDs nem progresso. Tratar destino indisponível/removido. Não construir mapa
    interativo antes de validar a utilidade dos links simples.

### Etapa 5 — Línguas

- [ ] **VD-11 · P2 — Compreensão e prática de leitura.**
  - **Justificativa:** selecionar apoios e consultar glossário ajuda a decodificar,
    mas não comprova compreensão textual.
  - **Implementação:** pilotar perguntas opcionais de compreensão baseadas em um
    texto HSK 1 e outro de nível mais alto; oferecer feedback contextual e não
    exigir quiz para ler. Preservar os quatro controles, preferências e tema.
    Usar o pipeline de conteúdo original e testes de segmentação/glosas.
  - **Aceite:** perguntas respondíveis pelo texto, independentes da tradução quando
    for o objetivo, e revisadas quanto a vocabulário/nível; leitura continua livre.

- [ ] **VD-12 · P3 — Áudio e revisão de vocabulário em incrementos.**
  - **Justificativa:** relacionar som a escrita e permitir prática recorrente em
    vez de apenas consultar termos. É expansão, não correção do leitor atual.
  - **Implementação:** primeiro pilotar áudio de uma leitura com pronúncia conferida,
    controle de reprodução e carregamento sob demanda; decidir fonte de áudio,
    licença e qualidade antes de gerar todas as leituras. Depois salvar palavras
    por ID (respeitando homógrafos), permitir consultar/remover e oferecer revisão
    opcional simples; revisão espaçada apenas se o fluxo básico se mostrar útil.
  - **Aceite:** áudio alinhado, sem autoplay, com fallback se indisponível; nenhum
    custo de carregamento desnecessário no catálogo. Lista local sem duplicatas ou
    confusão entre sentidos; aluno controla revisão e pode apagar dados.

### Etapa 6 — ML: finalizar um percurso

- [ ] **VD-13 · P3 — Entregar uma sequência curta, coerente e auditada.**
  - **Justificativa:** o catálogo anuncia um currículo amplo, porém apenas uma lição
    está jogável. Completar uma sequência é mais útil do que iniciar os quatro cursos.
  - **Implementação:** aproveitar contratos e widgets existentes em Fundamentos
    (vetores → produto escalar/projeções como próximo incremento recomendado),
    validar conteúdo antes de avançar. Escolher um objetivo final do percurso curto
    compatível com os manifests e pré-requisitos; completar suas lições e incluir
    aplicação quando fundamentada. Não contornar as três camadas de proveniência,
    validação numérica e auditoria; não declarar o curso inteiro concluído.
  - **Aceite:** todas as lições do recorte definido são jogáveis, auditadas e têm
    uma aplicação/objetivo coerente; gate de manifests e fixtures válidos; catálogo
    informa o escopo real. Atualizar `manifests/README.md` e `lessons/README.md`.

## 5. Fora do ciclo imediato

- Login, sincronização entre dispositivos, dashboard complexo, pontuação, ranking,
  medalhas e streaks: só reconsiderar com necessidade demonstrada.
- Mapa visual completo da rede de conhecimento: avaliar depois dos links contextuais.
- Unificação dos motores de Cálculo, ML, Experimentos e Línguas: não é objetivo deste plano.
- Expansão indiscriminada dos quatro cursos de ML ou da quantidade de experimentos.
- Controles múltiplos, câmera e simuladores mais complexos: avaliar caso a caso, conforme
  o contrato do lab e uma pergunta investigativa que justifique a complexidade.

## 6. Verificação e critérios de conclusão por entrega

Rodar os comandos aplicáveis a partir da raiz do monorepo (dois níveis acima); ver
[README principal](../README.md#comandos). Não escrever "concluído" apenas porque houve build.

| Tipo de alteração | Verificação mínima |
| --- | --- |
| Conteúdo e fórmulas | Revisão conceitual; exemplos numéricos quando couber; coerência entre texto, visual e quiz |
| Experimentos | `lab-content.spec.ts`, specs de matemática/validador/store/rotas; importação real de um JSON v1 legado quando relevante |
| Línguas | Specs de conteúdo, expressões, leitor, tema e rotas; verificar leitura, filtros e glosas |
| Cálculo e progresso | Specs de engine, widgets e progresso; exercícios representativos; retorno/reload |
| ML | `npm run validate:manifests`; regenerar fixtures de bindings/exemplos se necessário; specs e auditoria das lições |
| Código e UI | `npm run test:headless` e `npx ng build ml-platform --configuration production`; conferir budgets; testes reais de teclado, toque, layout e navegação conforme escopo |

A matriz manual da etapa VD-00 deve ser usada antes/depois de mudanças. Incluir cenários
de primeira visita, atividade iniciada/concluída, retomada, erro/feedback, recarga,
link direto, armazenamento indisponível, retorno filtrado, tema claro/escuro onde existe
e tamanho de tela reduzido. Alterações de progresso precisam de fixtures legadas.
Não confundir teste de contrato com verificação científica, nem build com aprovação
visual. Se algum gate não puder ser executado, registrar o motivo e a pendência.

**Piloto de usabilidade recomendado:** pedir a uma pequena amostra voluntária de alunos
que encontre uma atividade, realize a investigação, diga com suas palavras o que observou
e retome a lição depois de sair. Registrar apenas dificuldades e observações necessárias,
sem exigir cadastro nem coletar dados pessoais. Comparar o fluxo anterior com o novo
quando viável; resultados são exploratórios, não evidência de eficácia pedagógica geral.

## 7. Controle de execução

Ao iniciar um item, marcar o estado como **em andamento**. Ao entregar, marcar a caixa
somente após os critérios aplicáveis; registrar data, commit (se houver), testes e casos
não verificados. Se o piloto ou a hipótese falharem, manter a tarefa aberta e explicar o
ajuste. Atualizar os documentos locais apenas quando o comportamento/contrato realmente mudar.

| Data | Marco | Evidência / decisão |
| --- | --- | --- |
| 2026-12-19 | Plano registrado | Diagnóstico estático e build de desenvolvimento; nenhuma mudança de funcionalidade nesta entrega. |
| 2026-12-20 | VD-00/VD-01 iniciados; correções implementadas | [Linha de base e revisão](UX_DIDATICA_BASELINE.md): 82 → 89 specs puros aprovados, gate de manifests com 0 erros e build final de produção offline aprovado (329,16 kB iniciais, três avisos preexistentes). Após reconexão, build normal bloqueado por DNS das fontes e execução do Karma por restrição de portas; ver matriz. Corrigidos também o gabarito e o campo numérico do capacitor. Nenhum ID, chave de progresso ou contrato de importação alterado. Sem commit nesta entrega. |
| 2026-12-20 | VD-03 implementado | Por solicitação do usuário, avançamos apesar do aceite visual pendente da etapa 0. Menu, âncoras, retorno, destaque, oferta de ML, contagem leve e importação/autoria reorganizados; [documentação local](../src/app/studies/README.md) e [matriz](UX_DIDATICA_BASELINE.md#entrega-vd-03--navegação-e-hierarquia). 93 specs puros aprovados, gate sem erros e build offline aprovado (339,17 kB iniciais); Karma compilou e não iniciou por EPERM. Sem commit na entrega original; registro posterior em `292382a`. |
| 2026-12-21 | VD-04 implementado; etapa anterior confirmada no histórico | Commit anterior `292382a` (VD0–VD3), árvore limpa no início. [Contrato](../src/app/progress/README.md) e [matriz de verificação](UX_DIDATICA_BASELINE.md#entrega-vd-04--continuidade-local). 101 specs puros e smoke dos serviços aprovados; manifests sem erros; build normal aprovado (369,97 kB iniciais, mesmos três avisos de Cálculo). Karma compilou e iniciou servidor, mas Chrome bloqueado por socket. VD-04 ainda sem commit. |
| 2026-12-21 | VD-02 implementado em Cálculo e no piloto A matemática dos ciclos | Usuário validou as últimas mudanças e autorizou avançar. Sete questões teóricas, oito títulos de visualização, dicas dos exercícios aplicados e seis quizzes do piloto; extensão opcional v1 documentada. 105 specs puros, smoke de importação/persistência e gate de manifests aprovados; build otimizado offline 360,22 kB iniciais. Karma compilou mas porta 9876 bloqueada. [Matriz VD-02](UX_DIDATICA_BASELINE.md#entrega-vd-02--feedback-e-vocabulário). VD-04 e VD-02 permanecem sem novo commit. |
| 2026-12-25 | Roadmap de SEO validado | Prioridade temporária para SEO-01–04 após o aceite da VD-02 e o commit pendente. Integração com VD-07/09/10 registrada no [plano de SEO](SEO_ROADMAP.md). Nenhuma mudança de implementação nesta entrega. |
| 2026-12-26 | VD-00 concluído | [B01–B12 executados](UX_DIDATICA_BASELINE.md#execução-da-vd-00-em-2026-12-26) no Chrome 159 em desktop e celular emulado; 27 capturas, 303 specs Karma aprovados, 1 ignorado e 0 falhas. Build otimizado com fallback de fontes. Quatro achados com reprodução, incluindo o bloqueio P0 de nomes acessíveis. |
| 2026-12-26 | VD-01 concluído | [Aceite dirigido](UX_DIDATICA_BASELINE.md#aceite-da-vd-01-em-2026-12-26) em Cálculo, Experimentos e Línguas. Conferidas as sete questões e corrigido o corte de alternativas em telas estreitas. Curvas de posição e velocidade identificadas por traço e unidade. Progresso e gabaritos mantiveram seus IDs. |
| 2026-12-27 | SEO-02 implementada conforme autorização | Metadados públicos derivados de catálogos, sem alterar conteúdo, fluxo didático, IDs ou progresso; os resumos leves podem ser reaproveitados pela VD-09. Revisão dos seis arquivos pendentes da SEO-01 e gate de 73 HTMLs aprovados. Aceites de navegação e publicação pendentes, sem commit nesta sessão. Ver [roadmap SEO](SEO_ROADMAP.md). |
| 2026-12-27 | SEO-02 revisada e SEO-03 implementada | Navegação verificada no Chrome. Sitemap, robots.txt, página 404 e acesso direto aos experimentos importados verificados em preview HTTP local. Aceite após publicação pendente. Ver [roadmap SEO](SEO_ROADMAP.md). |

**Próximos passos de aceite:** corrigir o bloqueio VD-00.1 e verificar a VD-02 em navegador
pelos fluxos B25–B30, incluindo a checagem com leitor de tela. A matriz histórica registra
quais casos ainda precisam de verificação. Após aceite do feedback e consolidação das
alterações pendentes, seguir com a SEO-04 conforme o [plano validado de SEO](SEO_ROADMAP.md).
Retomar a próxima implementação didática pela VD-05 (prever → experimentar → comparar
→ explicar), sem antecipar VD-06 ou a expansão para os demais módulos.
