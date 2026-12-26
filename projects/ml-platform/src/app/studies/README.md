# Home e navegação do VisuaLab

## Jornada essencial (VD-03, 2026-12-20)

A home preserva a ordem Cálculo → Experimentos → Línguas → Outros Cursos e o
microexperimento de onda/tangente, sem alterar seu componente. As três maneiras de
aprender (explorar, estudar e praticar) orientam a entrada, sem indicar uma
sequência obrigatória nem criar mais seções no catálogo.

### Destinos e retorno

`site-navigation.ts` é a referência leve do menu, da ordem e da identificação das áreas.
As quatro seções da home têm âncoras estáveis e foco programático (`tabindex="-1"`).

| Área | Link persistente | Retorno contextual |
| --- | --- | --- |
| Cálculo | `/#calculo` | Os três módulos retornam para `/#calculo`, via shell |
| Experimentos | `/experimentos` (todos) | Hub → `/#experimentos`; lição → hub, preservando `trilha` |
| Línguas | `/linguas` | Hub → `/#linguas`; leitor → lista de textos |
| Outros Cursos | `/#outros-cursos` | Módulo ML → `/#outros-cursos` |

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

- Cálculo mantém três cartões disponíveis com chamadas orientadas à ação.
- Os cartões de Experimentos continuam derivados de `lab-tracks.ts` e abrem
  trilhas filtradas. A ação geral é “Ver todos os experimentos”; a importação
  não faz parte da chamada de aprendizagem na home.
- O card de mandarim usa `LanguageTrack.readingCount` (22 nesta data), em
  `language-catalog.ts`. O gate `mandarin-content.spec.ts` compara esse número
  com a coleção real. Atualizar os metadados ao acrescentar textos; não importar
  a coleção ou o dicionário na home.
- Outros Cursos exibe primeiro módulos disponíveis com rota. A lição auditada
  de Fundamentos (vetores) é o único cartão disponível atualmente, com “1 de 7
  lições disponíveis”. Os sete módulos de ML planejados ficam numa lista nativa
  recolhível, sem CTAs inativos ou datas de entrega prometidas. Cursos que
  tenham tanto módulos disponíveis quanto planejados aparecem nos dois grupos,
  com as respectivas atividades. O agrupamento é derivado de `STUDY_SUBJECTS`.
- VD-04 mantém as chaves locais legadas, mas substitui o agregado por medidas
  específicas: lições de Cálculo/ML, exercícios, etapas de processo, lições de
  Experimentos únicas e textos marcados como lidos. Não há medida de domínio geral.
- A última atividade válida aparece após o microexperimento, antes das formas de
  aprendizagem, com “Retomar atividade” ou “Revisar atividade” conforme o estado.
  O catálogo mantém seus links e rotas. A retomada de curso é por módulo; o link para
  Experimentos leva à lição e ao contexto de trilha se válido; o de Línguas leva ao texto.
  IDs removidos não produzem links mortos. Ver [contrato](../progress/README.md).

Testes: `site-navigation.spec.ts`, `app.spec.ts`, `app.routes.spec.ts`,
`studies.component.spec.ts`, gates e testes de rotas dos hubs. Resultados e
casos ainda não verificados: [linha de base de UX/didática](../../../docs/UX_DIDATICA_BASELINE.md#entrega-vd-03--navegação-e-hierarquia).
