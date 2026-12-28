# VisuaLab — plano de evolução de SEO

**Origem:** análise técnica e editorial de 2026-12-25.  
**Estado:** plano validado pelo usuário em 2026-12-25. SEO-01–03 implementadas e
verificadas localmente. Publicação e aceite em produção pendentes.

**Objetivo:** facilitar a descoberta orgânica dos conteúdos educacionais do VisuaLab, preservando a experiência interativa, a autonomia e a privacidade do aluno.

Este documento complementa o [roadmap de UX e didática](UX_DIDATICA_ROADMAP.md).
Atualizar o estado, as evidências e as limitações por entrega, bem como os READMEs e
contratos locais afetados quando houver mudança de comportamento.

## 1. Diagnóstico e linha de base

A análise de 2026-12-25 examinou código-fonte, catálogos, rotas, arquivos públicos,
configuração de build Angular e publicação na Vercel. O domínio publicado não pôde
ser acessado no ambiente de análise. Os achados descrevem o projeto local, não
uma auditoria em produção: indexação, tráfego, posições em buscas e Core Web
Vitals efetivos ainda não foram medidos.

| Achado | Evidência | Impacto |
| --- | --- | --- |
| SPA renderizada no cliente | `src/index.html` tem somente `<app-root>` no corpo; build sem pré-renderização em `../../angular.json` | Conteúdo e links dependem de JavaScript para descoberta. |
| Canonical fixa na home | `src/index.html`: `https://www.visualab.dev/` | Páginas distintas recebem inicialmente uma indicação canônica inadequada. |
| Metadados em grande parte genéricos | `src/index.html`, `app.routes.ts`; o leitor de mandarim já atualiza o título | Títulos, descrições e compartilhamentos nem sempre representam cada atividade. |
| Aliases de cursos e parâmetros de filtro de trilhas | `app.routes.ts`, `lab/lab-hub.component.html` | Risco de duplicação; escolher URL representativa sem perder links antigos. |
| Sitemap e robots.txt ausentes | `public/` | Falta inventário explícito de URLs públicas para descoberta. A ausência de robots.txt não impede, por si só, o rastreamento. |
| Rewrite geral e fallback para a home | `../../vercel.json`, `app.routes.ts` | URLs inexistentes podem responder como páginas válidas (soft 404). |
| Conteúdo original, URLs legíveis e links internos | Catálogos e templates do projeto | Base favorável à descoberta e navegação contextual. |
| Lazy loading, WebP e orçamentos de bundle | Rotas, `public/img/mandarin`, `../../angular.json` | Boa base técnica; desempenho real em produção permanece não verificado. |

### Inventário de URLs candidatas

| Conteúdo público | Quantidade em 2026-12-25 |
| --- | ---: |
| Home e hubs de Experimentos e Línguas | 3 |
| Módulos de cursos disponíveis (Cálculo e ML) | 4 |
| Lições de Experimentos empacotadas (7 módulos) | 40 |
| Textos de mandarim HSK 1–5 | 22 |
| **Total** | **69** |

O total é uma referência do catálogo, não uma contagem de páginas indexadas.
Gerar a lista definitiva dos catálogos vigentes. Avaliar a reutilização do índice
leve `src/app/progress/learning-index.json`. Excluir aliases `/curso/...`,
parâmetros de filtro/retomada, fragmentos, conteúdos indisponíveis e módulos
importados localmente. As lições internas de Cálculo ainda compartilham as rotas
dos módulos; URLs individuais são uma possibilidade futura, não requisito imediato.

## 2. Princípios

- **Descoberta sem sacrificar a didática.** Preservar "Primeiro você vê. Depois você nomeia.",
  os fluxos existentes e o conteúdo real. Não antecipar respostas apenas para indexá-las.
- **SSG incremental.** Pré-renderizar no build; Angular ativa as interações no navegador.
  Tratar APIs exclusivas do navegador (Canvas, animações, observadores, `window`,
  `document`, `localStorage` e preferências de tema). Evitar servidor permanente sem
  necessidade demonstrada.
- **Privacidade e compatibilidade.** Progresso, preferências, retomada e experimentos
  importados continuam locais. Não expô-los no HTML público, sitemap ou telemetria.
  Preservar IDs, chaves locais, contratos JSON v1, lazy loading e links existentes.
- **Fonte única de verdade.** Derivar URLs públicas, metadados e sitemap dos catálogos,
  sem duplicar manualmente listas de lições. Reutilizar os metadados de VD-09 quando pertinente.
- **URLs representativas.** Usar o host canônico `https://www.visualab.dev`; confirmar
  redirecionamentos reais após publicação. Distinguir conteúdo único de aliases e
  estados de interface. Não usar robots.txt como substituto da canonicalização.
- **Conteúdo útil.** Priorizar investigações e buscas específicas. Não exigir blog convencional,
  páginas duplicadas, palavras-chave artificiais ou mudanças de identidade visual para SEO.
- **Evidência.** Distinguir build/testes locais de inspeções em produção e sinais do Search
  Console. Não prometer indexação, prazos ou posicionamentos.

## 3. Prioridades e dependências

| ID | Tarefa | Prioridade | Depende de |
| --- | --- | --- | --- |
| SEO-01 | Pré-renderização das páginas e correção canônica | Crítica | Implementação antecipada a pedido do usuário em 2026-12-26 |
| SEO-02 | Metadados individuais e Open Graph | Alta | SEO-01; implementação autorizada em 2026-12-27 |
| SEO-03 | Sitemap, robots.txt e tratamento de URLs inválidas | Alta | SEO-01, SEO-02 |
| SEO-04 | Google Search Console e acompanhamento da indexação | Alta | Publicação de SEO-01–03 |
| SEO-05 | Dados estruturados e hierarquia de conteúdo | Média | SEO-01–03; VD-09 quando pertinente |
| SEO-06 | Core Web Vitals e desempenho | Média | SEO-01; medir antes/depois quando possível |
| SEO-07 | Links contextuais e páginas de entrada temáticas | Média | SEO-01–03, VD-09/VD-10 |
| SEO-08 | Estratégia editorial e acompanhamento de buscas | Contínua | SEO-04; evoluir com evidências |

A verificação de propriedade no Search Console pode ser antecipada, sem dar a
SEO-04 como concluída. Problemas bloqueadores de qualquer etapa (inclusive
acessibilidade e desempenho) devem ser tratados imediatamente.

## 4. Backlog e critérios de aceite

### SEO-01 — Pré-renderização das páginas e correção canônica

- [ ] **Implementada em 2026-12-26.** Aceite em produção pendente.
- **Justificativa:** o HTML inicial anterior à entrega chegava vazio de conteúdo educacional e declarava a home como canonical global.
- **Implementação:** adotar SSG compatível com a versão Angular, enumerando as rotas públicas
  válidas, inclusive parametrizadas. Entregar conteúdo educacional inicial no HTML e ativar
  os widgets no navegador. Proteger APIs de navegador e armazenamentos pessoais; excluir
  importados locais da pré-renderização. Gerar uma única canonical correta por página, com
  aliases apontando para o destino equivalente ou redirecionando sem quebrar links.
  Ajustar build e deploy na raiz do monorepo quando necessário, preservando o app portfolio.
- **Aceite:** build de produção aprovado; inventário de páginas geradas equivalente ao catálogo
  público vigente. HTML inicial com conteúdo, headings, links relevantes e URL canônica
  correta, sem depender de JS; canonical consistente após navegação. Verificar acesso direto,
  ativação de widgets, tema, progresso, retomada, importação v1, aliases e lazy loading.
  Testar em navegador e, após deploy, conferir respostas reais. Registrar eventuais
  limitações de ambiente ou hidratação/ativação.
- **Funcionamento:** o Angular gera os HTMLs com `outputMode: static`, a partir das rotas de
  cursos e dos catálogos de Experimentos e mandarim. Os aliases servem o mesmo conteúdo com
  canonical da rota representativa. Desde SEO-03, a Vercel usa `index.csr.html` como fallback
  para URLs que podem apontar a experimentos importados. No navegador, o Angular inicializa a página
  e lê as preferências e o progresso locais. A hidratação do DOM estático está desativada para
  permitir que esse estado pessoal escolha a vista inicial.

### SEO-02 — Metadados individuais e Open Graph

- [ ] **Implementada em 2026-12-27.** HTML estático e navegação verificados localmente.
  Aceite em produção pendente.
- **Implementação:** gerar títulos, metadescrições, metadados Open Graph (incluindo URL e imagem
  apropriada) por página pública, derivados de sua fonte de conteúdo; fallback de marca.
  Manter pt-BR como idioma geral, identificar trechos em chinês quando pertinente e atualizar
  metadados corretamente ao navegar sem recarregar.
- **Exemplos:** "VisuaLab — Matemática e aprendizagem interativa" (home);
  "Frequência e período: experimento interativo | VisuaLab" (lição);
  "Meu domingo — Texto em chinês HSK 1 com pinyin | VisuaLab" (leitura).
- **Aceite:** títulos e descrições específicos, coerentes com o conteúdo, sem duplicação
  acidental nem resíduos de navegação anterior. HTML e DOM concordam sobre a URL e
  metadados; imagens de compartilhamento existentes, com URLs absolutas. O Google pode
  gerar seus próprios snippets e títulos; as propostas não garantem aparência na busca.
- **Funcionamento:** `page-metadata.ts` resolve dados públicos; `PageTitleStrategy` é a
  autoridade única para o `<title>`, description, canonical e Open Graph, tanto no SSG
  quanto na navegação. Cursos derivam título/descrição de `STUDY_SUBJECTS`; experimentos
  usam título e pergunta de abertura, sem antecipar respostas; o mandarim usa título, HSK,
  teaser e capa original. O índice leve gerado inclui somente esses campos adicionais,
  sem importar widgets, narrativas completas ou dicionário no bundle inicial. Hubs e home
  têm metadados próprios; páginas sem capa usam `img/seo/visualab.jpg` (marca, 640×640).
  Aliases e filtros mantêm os dados da URL canônica. Leituras inválidas e experimentos
  não públicos não recebem canonical/og:url e recebem `noindex` após navegação; nenhum
  conteúdo importado é usado para gerar metadados. O tratamento HTTP de 404 está na SEO-03.
- **Gate:** após build, executar `node scripts/verify-seo-build.cjs` nesta pasta
  (ou fornecer o diretório `browser` como argumento). Verifica inventário, unicidade de
  títulos/descrições, tags, coerência canônica, locale e existência das imagens.

### SEO-03 — Sitemap, robots.txt e tratamento de URLs inválidas

- [ ] **Implementada e verificada localmente em 2026-12-27.** Aceite em produção pendente.
- **Implementação:** gerar `sitemap.xml` automaticamente a partir das URLs públicas canônicas;
  criar `robots.txt` com referência ao sitemap e permitir rastreamento dos recursos necessários.
  Excluir aliases, filtros, fragmentos, importados locais, erros e conteúdo indisponível.
  Não inventar datas de atualização. Corrigir fallback de URLs inválidas para 404 HTTP real
  quando possível, com recuperação útil para o aluno. Distinguir páginas inexistentes de
  módulos personalizados válidos apenas no navegador, sem expor esses módulos.
- **Aceite:** XML válido, URLs absolutas e únicas, correspondentes a conteúdo canônico válido
  que retorna 200. Arquivos acessíveis em produção; testes de paridade do inventário e de
  respostas HTTP (páginas válidas, aliases e inválidas). Registrar impedimentos de hospedagem
  ou compatibilidade com módulos locais, sem declarar aceite completo se persistirem.
- **Funcionamento:** o build da Vercel e o CI executam o gate com `--write-discovery`.
  Após conferir os HTMLs, o script gera `sitemap.xml` a partir dos catálogos e
  `robots.txt` libera o rastreamento e informa a URL do sitemap. Os aliases de cursos
  continuam servindo o HTML com canonical da rota representativa. A Vercel usa
  `404.html` para os demais endereços inválidos, incluindo leituras inexistentes e
  lições ausentes de módulos empacotados. Na navegação interna, o Angular oferece
  links de recuperação em vez de redirecionar a home.
- **Limite do fallback:** URLs de lição com IDs v1 e módulo fora do catálogo empacotado
  recebem HTTP 200 com `index.csr.html` e `noindex` no HTML inicial. O navegador verifica
  se o módulo foi importado e, se necessário, mostra a mensagem de módulo ou lição
  ausente. Esses URLs ficam fora do sitemap. O rewrite preserva os links de módulos
  locais e a lista de IDs reservados em `vercel.json` deve acompanhar o catálogo empacotado.
- **Gate HTTP:** com um build local do mesmo código, executar
  `node scripts/verify-seo-build.cjs --origin https://www.visualab.dev` nesta pasta
  após o deploy. A verificação também aceita um preview da Vercel.

### SEO-04 — Google Search Console e acompanhamento da indexação

- [ ] **Pendente.** Nenhuma configuração do Search Console para o domínio do VisuaLab foi
  confirmada na análise; a configuração do Sinalize é independente.
- **Implementação:** verificar propriedade de `visualab.dev` (preferencialmente DNS TXT);
  enviar sitemap; inspecionar URLs da home, hubs, lições e leituras representativas.
  Conferir rastreamento, HTML renderizado, canonical declarada/escolhida e erros.
  Solicitar indexação de páginas prioritárias quando pertinente; acompanhar relatórios de
  páginas, cliques, impressões e consultas.
- **Aceite:** propriedade, envio do sitemap e inspeções confirmados pelo responsável e registrados
  com data. Documentar problemas e próximos passos; quando ainda não houver dados, registrar
  a limitação e como acompanhar. Solicitar rastreamento não garante indexação.

### SEO-05 — Dados estruturados e hierarquia de conteúdo

- [ ] **Pendente.**
- **Implementação:** melhorar headings semânticos, breadcrumbs e hierarquia de páginas;
  avaliar JSON-LD adequado ao conteúdo real (por exemplo, WebSite, Organization,
  BreadcrumbList e LearningResource, quando justificáveis). Aproveitar VD-09 e VD-07.
  Não inventar avaliações, credenciais, autoria ou duração.
- **Aceite:** dados estruturados válidos, compatíveis com a informação visível, e hierarquia
  compreensível. Diferenciar validade Schema.org de elegibilidade a resultados enriquecidos.

### SEO-06 — Core Web Vitals e desempenho

- [ ] **Pendente.**
- **Implementação:** medir páginas representativas em dispositivos móveis e desktop
  (Lighthouse/PageSpeed Insights); acompanhar dados reais de campo no Search Console
  quando disponíveis. Investigar carregamento, animações, gráficos, fontes, imagens
  e estabilidade visual; preservar lazy loading, orçamentos de bundle e acessibilidade (VD-07).
- **Aceite:** comparação antes/depois com método, data, URLs e limitações registrados.
  Referências de boa experiência no 75º percentil dos dados de campo, quando disponíveis:
  LCP ≤ 2,5 s; INP ≤ 200 ms; CLS ≤ 0,1. Dados de laboratório são complementares, não
  equivalentes. Corrigir regressões e registrar gargalos remanescentes; não confundir
  metas com medições.

### SEO-07 — Links contextuais e páginas de entrada temáticas

- [ ] **Pendente.**
- **Implementação:** aproveitar VD-09/VD-10 para conectar investigações por conceitos com
  links HTML rastreáveis, IDs estáveis, texto descritivo e destinos públicos canônicos.
  Avaliar páginas de entrada temáticas e endereços individuais de lições de Cálculo
  quando houver valor educacional. Não duplicar módulos por trilha nem mudar critérios
  de conclusão.
- **Aceite:** páginas públicas alcançáveis por links relevantes e sitemap, sem links
  quebrados, duplicações ou páginas temáticas sem conteúdo próprio. Conexões justificadas
  didaticamente; preservar a navegação livre.

### SEO-08 — Estratégia editorial e acompanhamento de buscas

- [ ] **Pendente (atividade contínua).**
- **Implementação:** monitorar consultas e páginas no Search Console, refinando metadados,
  organização e conteúdo a partir de necessidades reais. Hipóteses iniciais: limites e
  derivadas visuais, frequência/período, autômatos celulares, entropia, teoria da informação,
  textos HSK com pinyin e tradução. São intenções compatíveis com o catálogo, não volumes
  de busca verificados. Não criar blog convencional como obrigação de SEO.
- **Aceite:** estabelecer procedimento recorrente de revisão, registrar hipóteses, resultados
  (impressões, cliques, consultas e indexação) e decisões editoriais justificadas. Não há
  conclusão definitiva da atividade.

## 5. Integração com UX e didática

| Tarefa VD | Sinergia com SEO |
| --- | --- |
| VD-07 — Acessibilidade e ergonomia mobile | Experiência de página, semântica e SEO-05/06 |
| VD-09 — Metadados editoriais | Fonte única dos metadados de conteúdo (SEO-02/05) |
| VD-10 — Conexões entre investigações | Links internos e descoberta temática (SEO-07) |

**Ordem de execução validada em 2026-12-25:**

1. Validar a VD-02 e commitar as alterações pendentes de VD-04/VD-02,
   registrando eventuais pendências formais.
2. Priorizar temporariamente SEO-01 para estabelecer infraestrutura de pré-renderização
   e corrigir a canonicalização.
3. Implementar SEO-02, SEO-03 e SEO-04, incluindo validação da publicação.
4. Retomar o plano didático pela VD-05, antes de VD-06.
5. Integrar SEO-05–08 às entregas correspondentes de UX e à evolução editorial,
   sem duplicar implementações.

A pedido do usuário, a implementação da SEO-01 foi antecipada em 2026-12-26 e a
SEO-02 em 2026-12-27, após revisão dos seis arquivos pendentes do monorepo. O aceite
visual/interativo da VD-02 continua pendente; a consolidação Git ainda depende de acesso
de escrita à raiz do repositório.

Não alterar escopo didático ou identidade visual apenas para SEO. Mudanças de
sequência devem ser justificadas e registradas nos dois roadmaps.

## 6. Controle de execução

Ao iniciar uma tarefa, marcar seu estado como em andamento. Para concluir, registrar
data, commit (se houver), testes executados, build, HTML/HTTP verificados, inspeções de
navegador e produção e limitações. Rodar os gates do monorepo conforme a mudança;
se algum não puder ser executado, registrar a pendência. Não confundir aprovação
de build com indexação. Separar as entregas de SEO das alterações didáticas ainda
pendentes de commit.

| Data | Marco | Evidência / decisão |
| --- | --- | --- |
| 2026-12-25 | Diagnóstico e roadmap SEO-01–08 aprovados | 69 URLs candidatas no catálogo observado. Identificadas renderização cliente, canonical global e ausência de sitemap/robots no projeto. Usuário validou o plano. Domínio publicado inacessível no ambiente da análise; nenhuma implementação nem commit de SEO nesta entrega. |
| 2026-12-26 | SEO-01 implementada e verificada localmente | Build padrão de produção gerou 69 URLs públicas e quatro aliases, com conteúdo, `h1`, links internos e canonicals conferidos nos 73 HTMLs. Preview HTTP local confirmou o fallback CSR. Chrome 159 confirmou navegação, alias, widgets, persistência do tema, do progresso e da retomada, importação v1 e acesso direto à lição importada sem canonical. Karma executou 304 specs com sucesso e ignorou um. Gate de manifestos sem erros e build do portfolio aprovado. O build do VisuaLab manteve três avisos de orçamento de CSS existentes. Aceite em produção após publicação. |
| 2026-12-27 | Revisão da SEO-01 e implementação da SEO-02 | Os seis arquivos pendentes na raiz (`angular.json`, `package.json`, `package-lock.json`, `vercel.json`, libs KaTeX e PlotCanvas) são complementos necessários da SEO-01. Dependências SSR, SSG e fallback, geração de fórmulas no servidor e proteção de Canvas/ResizeObserver. Sem alteração nesses arquivos ou commit: `.git` fora do escopo gravável. Recomendado commit separado. Build otimizado em cópia temporária com `optimization.fonts: false` (DNS de Google Fonts bloqueado no build padrão): 73 HTMLs, 369,46 kB iniciais, três avisos de CSS. Gate SEO aprovado: 69 títulos e descrições distintos, quatro aliases, 23 imagens existentes; dimensões das 22 capas verificadas (1280×720). CSR sem canonical/og:url. Specs da navegação e catálogo compilados, Karma não executou por EPERM na porta 9876. Manifestos: 12, 0 erros, 2 avisos, 1 nota. Build offline do portfolio aprovado; avisos de CSS e CommonJS. Não houve teste HTTP/navegador nem publicação nesta sessão. |
| 2026-12-27 | Revisão da SEO-02 e implementação da SEO-03 | SEO-02 aprovada em 73 HTMLs e no Chrome Headless (305 testes, 1 ignorado). Na SEO-03, o build gerou 73 páginas, com três avisos de CSS existentes. XML validado com 69 URLs canônicas únicas e paridade com os HTMLs. Preview HTTP local reproduziu as regras do `vercel.json` e confirmou 200 para 73 páginas e aliases, sitemap, robots e o fallback local, além de 11 respostas 404. O Chrome abriu a URL direta de um módulo v1 salvo localmente, com `noindex`. Karma executou 306 testes com sucesso e ignorou um. Os builds usaram `optimization.fonts: false` somente em cópias temporárias devido ao bloqueio de DNS do Google Fonts. Sem commit ou deploy. |

**Próximos passos:** consolidar as alterações, conferir a SEO-01–03 após publicação,
avançar para SEO-04 e confirmar o aceite da VD-02.

## 7. Referências técnicas da análise

- [Google Search Central — princípios básicos de SEO em JavaScript](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics?hl=pt-BR)
- [Google Search Central — especificação de URLs canônicas](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google Search Central — solicitar novo rastreamento](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl)
- [Google Search Central — erros de rastreamento](https://developers.google.com/search/docs/crawling-indexing/troubleshoot-crawling-errors/)
- [Vercel — páginas 404 personalizadas](https://vercel.com/docs/routing/custom-404-pages)
- [Google Search Central — Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
