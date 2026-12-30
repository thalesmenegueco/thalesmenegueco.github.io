# Home e navegação do VisuaLab

## Evolução da página inicial (HOME-01, 2026-12-29)

A apresentação mantém “Primeiro você vê. Depois você nomeia.” e descreve
matemática, ciência e línguas por meio de experiências interativas em duas frases.
A discussão sobre a teoria da informação como fio condutor permanece na
documentação editorial e será reservada a uma futura página Sobre. A mudança
não altera a animação, a ordem do catálogo, os links ou a retomada de atividades.
Ver [plano HOME](../../../docs/HOME_ROADMAP.md).

### HOME-02 — Maneiras de aprender (2026-12-29)

As três maneiras de aprender passam a ser links diretos em uma região de
navegação identificada como “Maneiras de aprender”. A escolha é livre, não uma
sequência de etapas:

| Atalho | Destino existente |
| --- | --- |
| Explore | `/experimentos` — catálogo de experimentos |
| Estude | `/calculo/teoria` — lições guiadas de Cálculo I |
| Pratique | `/calculo/aplicada` — exercícios aplicados de Cálculo |

Os textos descrevem o destino real, inclusive ao trocar a referência à leitura
em Pratique por exercícios de Cálculo. O cartão inteiro é um link `RouterLink`
com ícone existente, seta decorativa, foco visível e área de toque. Os três
cartões ficam lado a lado em telas largas e empilhados até 720 px. Não
há mudanças em rotas, progresso, hierarquia do catálogo ou microexperimento.

### HOME-03 — Cartões compactos de Experimentos (2026-12-29)

As quatro trilhas ficam numa grade própria de duas colunas (2 × 2), com
uma coluna até 720 px. Cada cartão reúne ícone de 48 px, título e quantidade
de módulos no cabeçalho, preserva a descrição, mostra os três primeiros
conceitos de `LabTrack.concepts` (ou menos, se houver menos) e mantém um
link “Explorar trilha” com nome acessível específico. O catálogo filtrado
mostra a lista completa de conceitos, sem duplicar os metadados. O link
“Ver todos os experimentos” continua abaixo da grade. Validação visual aprovada
pelo usuário em 2026-12-29.

### HOME-04 — Hierarquia da home e menu (2026-12-29)

Experimentos abre o catálogo, seguido por Cálculo, Línguas e Outros Cursos.
A ordem do HTML e de `SITE_NAVIGATION` coincide (inclusive na leitura por
teclado e no menu de duas colunas no celular). Os separadores são aplicados
somente às seções que têm outra seção anterior. Experimentos e Línguas continuam
abrindo seus hubs diretamente pelo menu; Cálculo continua acessível pelo
link `/#calculo`, pelos atalhos Estude e Pratique e pelo retorno contextual
dos três módulos. Não houve mudança nas URLs, no progresso ou no microexperimento.

### HOME-05 — Ordem sugerida de Cálculo (2026-12-29)

O catálogo de Cálculo passa a seguir Cálculo I (conceitos) → Cálculo em processo
(problema guiado completo) → Matemática aplicada ao Cálculo (prática independente).
A ordem é definida em `study-catalog.ts`, portanto também vale para leitura e
foco por teclado e para cartões empilhados. O selo da teoria mostra “Comece aqui”
somente quando o módulo não tem posição nem lições concluídas registradas.
A sugestão não cria pré-requisitos entre módulos. Os três CTAs, as rotas
canônicas e aliases, os IDs, o progresso e as chamadas Continuar/Revisar
permanecem independentes.

### HOME-06 — Perguntas investigativas nas trilhas (2026-12-29)

O texto descritivo de cada cartão dá lugar a uma pergunta breve e específica,
definida em `LabTrack.question` e sustentada pelos experimentos existentes.
O hub filtrado reapresenta a mesma pergunta acima de todos os conceitos.
Assim, a promessa de investigação é a mesma antes e depois do clique.
Os ícones, a contagem de módulos, a grade, as prévias de conceitos, os links
e a navegação independente permanecem iguais. Ver a correspondência entre
perguntas e lições no [roadmap](../../../docs/HOME_ROADMAP.md#home-06--2026-12-29).

### HOME-07 — Matemática para Machine Learning (2026-12-30)

Outros Cursos passa a se chamar “Matemática para Machine Learning” na home, no
menu e no retorno da página de Fundamentos. O fragmento/ID interno
`outros-cursos` permanece estável para não quebrar links. A seção identifica a
área como em desenvolvimento e mostra somente módulos disponíveis. O cartão
de vetores reúne ícone de 48 px, nome do curso, título, descrição, disponibilidade
e progresso no mesmo bloco; o CTA fica ao lado em telas largas e abaixo até
720 px. A lista recolhível dos sete módulos planejados foi transferida para
`/fundamentos/teoria`, após o player, derivada do mesmo catálogo e separada da
nota sobre as seis lições restantes. Não foram criadas rotas ou chaves de progresso.

### HOME-08 — Continuidade da aprendizagem (2026-12-30)

A retomada existente de VD-04 permanece entre o microexperimento e os atalhos
Explore, Estude e Pratique. `resolveResumeActivity` usa os índices leves e os
serviços já existentes para exibir **uma** última atividade válida: título,
área/curso e posição recuperável (etapa ou exercício de Cálculo, passo de ML,
lição de Experimentos ou texto de mandarim, com nível HSK). “Retomar revisão”
e “Revisar atividade” indicam que o item está concluído/marcado como lido;
a visita por si só não conta como conclusão. O link nativo tem foco e descrição
associada ao título/contexto. Em telas estreitas, o CTA pode ficar abaixo do
conteúdo, sem corte de títulos.

Os cursos mantêm suas URLs canônicas; ao abrir o módulo, o host restaura o item
corrente e o passo validado da sessão local. Experimentos e mandarim abrem a URL
exata da lição/texto, com `trilha` somente quando aplicável. A home não importa
o conteúdo das lições. Um histórico apenas de conclusões legadas, sem referência
global válida, não produz uma atividade inventada. Registros ausentes, inválidos,
inconsistentes ou itens removidos ocultam o bloco sem deixar um espaço vazio.
Uma visita válida mantida em memória funciona mesmo quando a gravação falha,
com o aviso existente de armazenamento. Nenhuma chave nova, inferência de
progresso, sincronização ou restauração de rolagem/widgets foi adicionada.

### HOME-09 — Demonstração interativa de mandarim (2026-12-30)

O cartão de Mandarim contém `MandarinPreviewComponent`, uma amostra editorial
autônoma com a frase 我喜欢学习中文。 (“Eu gosto de aprender chinês.”),
quatro palavras, pinyin e uma glosa por vez. O painel começa em 我 (eu) e
atualiza ao passar o mouse, focar com Tab ou ativar o botão (toque, clique,
Enter/Espaço). A seleção é indicada visualmente e por `aria-pressed`, o painel
anuncia a glosa e permanece visível até outra consulta. Os botões têm foco
visível e área mínima de 44 px; a frase quebra entre palavras e a glosa aparece
abaixo em telas de até 820 px.

A amostra não importa o dicionário nem a coleção, não grava preferências e
não é uma atividade retomável ou concluída. A contagem, o progresso e o CTA
“Ler textos” continuam no cartão e abrem o hub `/linguas`. O Laboratório de Tons
fica fora da home enquanto aguarda o piloto/publicação de TON-04.

### HOME-10 — Desafio opcional na curva (2026-12-30)

O `HeroMotionComponent` mantém a curva original e propõe descobrir quando a
reta tangente fica horizontal. A inclinação relativa é calculada pela mesma
fase do desenho (`curve-challenge.ts`, `cos(3πu)`, com `u` em 0–1). O limiar
absoluto de 0,12 vale para qualquer largura e altura e permite alcançar os três
extremos, inclusive com as setas (passos de 2% da curva).

Ao mover o ponto, o feedback textual informa se a reta sobe, desce ou está
com inclinação próxima de zero. O status é anunciado e o slider descreve sua
direção quando pausado. Focar ou pausar sem mover não dispara a descoberta;
retomar limpa o feedback. A animação conserva seus períodos, a pausa fora da
tela e a preferência por movimento reduzido. Não há pontuação, conclusão ou
gravação de progresso. Os controles se reorganizam até 540 px.

O link “Descobrir o que é uma derivada” existe antes de qualquer interação e
leva para `/calculo/teoria?licao=secant-to-tangent`, que abre a lição existente
“Da secante à tangente” no passo recuperável. Ver [Cálculo](../calculus/README.md).

### HOME-11 — Revisão integrada (2026-12-30)

O primeiro Tab do shell oferece “Ir para o conteúdo”, que leva o foco ao
`main` sem alterar a rota. O salto aparece somente quando focado; o rodapé,
a marca, o link geral do lab e os CTAs usam alvos com altura mínima de 44 px.
Os CTAs de Cálculo e ML incluem o título do módulo no nome acessível, mesmo
quando várias ações têm o rótulo visível “Continuar” ou “Revisar”. A ordem de
leitura/foco mantém os mesmos destinos e não depende de reordenação via CSS.

A revisão reforça a borda dos botões de consulta e a legibilidade da reta
tangente. Os cartões podem encolher e quebrar texto longo em telas estreitas;
somente dispositivos com hover e ponteiro fino mostram a elevação dos cartões.
Em movimento reduzido, todos os cartões e atalhos ficam sem transição/deslocamento.
A animação pausa seu agendamento quando está fora da tela ou a aba fica oculta,
e retorna da posição anterior se ainda estiver em reprodução. A escolha manual
de pausa continua soberana. Nenhuma dessas interações altera o progresso.

Verificações técnicas aprovadas e critérios de aceite em navegador estão
registrados na [HOME-11](../../../docs/HOME_ROADMAP.md#home-11--2026-12-30).
O usuário aprovou HOME-11 em 2026-12-30, encerrando o roadmap de implementação.
As verificações técnicas em dispositivo real e a comparação da altura da página
permanecem sem evidência registrada neste ambiente.

## Jornada essencial (VD-03, 2026-12-20)

A home respeita a ordem editorial vigente (Experimentos → Cálculo → Línguas →
Matemática para Machine Learning desde HOME-07) e preserva o microexperimento de onda/tangente,
com desafio opcional desde HOME-10. As três maneiras de
aprender (explorar, estudar e praticar) orientam a entrada, sem indicar uma
sequência obrigatória nem criar mais seções no catálogo.

### Destinos e retorno

`site-navigation.ts` é a referência leve do menu, da ordem e da identificação das áreas.
As quatro seções da home têm âncoras estáveis e foco programático (`tabindex="-1"`).

| Área | Link persistente | Retorno contextual |
| --- | --- | --- |
| Experimentos | `/experimentos` (todos) | Hub → `/#experimentos`; lição → hub, preservando `trilha` |
| Cálculo | `/#calculo` | Os três módulos retornam para `/#calculo`, via shell |
| Línguas | `/linguas` | Hub → `/#linguas`; leitor → lista de textos |
| Matemática para Machine Learning | `/#outros-cursos` | Módulo ML → `/#outros-cursos` |

Os destinos do menu são os mesmos em qualquer página. Na home, as quatro âncoras
são endereçáveis; os cartões de trilha e mandarim também levam aos respectivos
hubs. Metadados `data.section` em `app.routes.ts` identificam a área das rotas
canônicas e dos aliases. O shell usa essa informação ou o fragmento da home
para destacar um único link com `aria-current="location"`. Na home sem fragmento,
nenhuma área é marcada: não há scroll spy. O roteador usa scroll por âncora e
restauração da posição ao navegar no histórico (sem inventar estado de leitura).
No celular, os quatro links se distribuem em uma grade de duas colunas; não há
menu oculto, e todos têm foco visível e área de toque mínima de 44 px.

### Catálogo e disponibilidade

- Cálculo mantém três cartões disponíveis com chamadas orientadas à ação,
  na ordem teoria → processo → aplicação sugerida pela HOME-05.
- Os cartões de Experimentos continuam derivados de `lab-tracks.ts` e abrem
  trilhas filtradas. A pergunta investigativa é compartilhada; na home exibem
  até três conceitos; na trilha, todos.
  A ação geral é “Ver todos os experimentos”; a importação
  não faz parte da chamada de aprendizagem na home.
- O card de mandarim usa `LanguageTrack.readingCount` (22 nesta data), em
  `language-catalog.ts`. O gate `mandarin-content.spec.ts` compara esse número
  com a coleção real. Atualizar os metadados ao acrescentar textos; não importar
  a coleção ou o dicionário na home. Desde HOME-09, uma frase editorial isolada
  exemplifica a leitura guiada sem carregar os textos.
- Matemática para Machine Learning exibe somente módulos disponíveis com rota.
  A lição auditada de Fundamentos (vetores) é o único cartão de ML atualmente,
  com “1 de 7 lições disponíveis” e os estados de progresso e retomada preservados.
  Os sete módulos de ML planejados foram transferidos para o painel recolhível
  na página da lição, sem CTAs inativos ou datas prometidas. Tanto a prévia
  quanto o planejamento são derivados de `STUDY_SUBJECTS`.
- VD-04 mantém as chaves locais legadas, mas substitui o agregado por medidas
  específicas: lições de Cálculo/ML, exercícios, etapas de processo, lições de
  Experimentos únicas e textos marcados como lidos. Não há medida de domínio geral.
- A última atividade válida aparece após o microexperimento, antes das formas de
  aprendizagem, com “Retomar atividade” ou “Revisar atividade” conforme o estado.
  O catálogo mantém seus links e rotas. A retomada de curso é por módulo; o link para
  Experimentos leva à lição e ao contexto de trilha se válido; o de Línguas leva ao texto.
  HOME-08 explicita o ponto de retorno e valida a consistência entre a última
  atividade e o item corrente; IDs removidos não produzem links mortos.
  Ver [contrato](../progress/README.md).

Testes: `site-navigation.spec.ts`, `app.spec.ts`, `app.routes.spec.ts`,
`studies.component.spec.ts`, `resume-activity.spec.ts`, `resume.routing.spec.ts`,
gates e testes de rotas dos hubs. Resultados e
casos ainda não verificados: [linha de base de UX/didática](../../../docs/UX_DIDATICA_BASELINE.md#entrega-vd-03--navegação-e-hierarquia).
