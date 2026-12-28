# Continuidade local — VD-04 (2026-12-21)

O VisuaLab não tem login, sincronização, pontuação agregada nem inferência de
domínio. A visita, a posição de retomada e a conclusão são estados diferentes.

## Contrato de armazenamento

| Chave em localStorage | Conteúdo | Autoridade |
| --- | --- | --- |
| `calculus-completed-lessons` | IDs de lições concluídas | Cálculo I |
| `calculus-practice-completed` | IDs de exercícios resolvidos | Cálculo aplicado |
| `calculus-process-completed` | IDs de etapas marcadas como concluídas | Cálculo em processo |
| `ml-fundamentos-teoria-completed` | IDs de lições concluídas | host ML |
| `visualab-lab-v1` | JSON v1: módulos importados e mapa `módulo/lição: true` | LabStore |
| `visualab-learning-position-v1` (novo) | última atividade global discriminada por tipo, item e posição por curso, última lição visitada por módulo experimental | LearningSession |
| `visualab-mandarin-progress-v1` (novo) | filtros, apoios, IDs visitados e marcados como lidos | MandarinProgress |
| `visualab:languages-theme` | tema de Línguas, independente dos apoios | LanguageTheme |

Nenhuma das chaves legadas foi renomeada nem exige migração. Leitura de listas
legadas usa `ProgressStore`, restringindo IDs aos existentes e deduplicando;
gravação consensual de conclusão mantém o mesmo formato de array JSON.
Posições em cursos usam IDs de item e passo, nunca índices. Uma etapa teórica
só pode ser retomada após suas checagens anteriores; ML permite navegar por
pontos, mas precisa de todas as checagens verificadas para concluir. Os estados
de widget, respostas não enviadas, tooltip e rolagem não são gravados.
Sem estado válido, cursos abrem o primeiro item pendente ou o primeiro
para revisão. Revisitar não rebaixa nem infla conclusões preexistentes.
O reset de Cálculo limpa conclusão e posições somente daquele módulo.

Em Experimentos, a última lição válida da trilha pode ser retomada na home;
o hub mantém a primeira pendente e oferece retomada contextual quando distinta.
O catálogo de importados é revalidado no mesmo contrato JSON v1; removê-los
limpa também sua referência. Trilhas são filtros, não cópias de módulos.
No mandarim, filtros e apoios são escolhas globais da coleção local; o botão
Restaurar apoios reverte os quatro controles. Marcar/desmarcar leitura exige
ação do aluno e não equivale a acertar um quiz.

Valores malformados, tipos inesperados, IDs obsoletos e duplicatas são filtrados.
Uma referência global removida não gera CTA. A escrita é best-effort: stores
conservam estado em memória e avisam quando a persistência falha; recarregar
pode perdê-lo. Limpar dados do navegador remove o progresso. Não há coleta
remota, autenticação, sincronização entre abas/dispositivos, exportação ou
proteção criptográfica contra alterações manuais do localStorage.

## Índice leve: não importar conteúdo na home

`learning-index.json` contém IDs e títulos de itens, passos e módulos, gerados do
conteúdo real. Desde SEO-02, inclui também as perguntas iniciais dos experimentos e
o nível HSK/teaser das leituras públicas para os metadados sem carregar conteúdo completo.
Após adicionar, remover ou editar esses campos:

```sh
# a partir de projects/ml-platform, com dependências do monorepo instaladas
node scripts/generate-learning-index.cjs
```

O script usa esbuild (dependência do toolchain Angular) em Node exclusivamente;
o JSON gerado é versionado. `learning-state.spec.ts` exige correspondência exata
com os catálogos reais e verifica recuperação, contagens e armazenamento bloqueado.
Para leitura, atualizar também `LanguageTrack.readingCount` conforme o gate existente.
Para experimentos importados, apenas o conteúdo já localizado no navegador é
revalidado por `lab-storage.ts` e reduzido a metadados; `LabSummary` recebe
snapshot quando LabStore importa, conclui ou remove. Não inclui os módulos
JSON empacotados, motores, widgets, narrativas ou dicionário no bundle inicial.

A home conta cada item com sua própria unidade e mostra a última referência
apenas se for válida. Não faz uma soma entre exercícios, leituras e lições.

## Verificação

Specs de estado/índice, serviços e rotas, incluindo fixtures de legado, retorno,
IDs inválidos, leitura desmarcada, trilhas sobrepostas e storage indisponível.
O aceite visual e interativo está na [matriz](../../../docs/UX_DIDATICA_BASELINE.md).
