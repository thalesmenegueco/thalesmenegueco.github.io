# VisuaLab — Laboratório de tons do mandarim

**28/12/2026 · Plano validado pelo usuário · TON-01 e TON-02 aprovadas; TON-03 aceita como protótipo (3 de 6) · TON-04 em desenvolvimento (beta), revisão adiada**

O conceito de gravar, visualizar e comparar a voz no navegador foi aprovado.
A sequência recuperada da conversa de 26/12 e o roadmap detalhado foram
validados pelo usuário. A prioridade
relativa aos planos de [UX e didática](UX_DIDATICA_ROADMAP.md) e
[SEO](SEO_ROADMAP.md) permanece em aberto.

## Experiência de aprendizagem

**Pergunta central — consigo ouvir e reproduzir o movimento da voz quando
uma sílaba se junta à seguinte?** Ao final de uma rodada, o aluno deve conseguir
identificar um movimento, testar uma mudança e ouvir o efeito na própria fala.

| Modalidade | Ação do aluno | Retorno |
| --- | --- | --- |
| Explorar | Sustentar uma vogal, subir ou descer a voz e prever o desenho | Curva e descrição do movimento observado, sem resposta certa |
| Perceber | Ouvir sem ver pinyin ou curva, escolher entre dois movimentos e conferir | Revelar sílaba, sentido, contorno e possibilidade de repetir o contraste |
| Pronunciar | Ouvir, gravar, comparar, escolher um ajuste e tentar de novo | Reprodução alternada e curvas da referência e da tentativa, com trechos incertos indicados |

Uma rodada de **中国 · Zhōngguó · China** começa com a palavra inteira.
O aluno escolhe em qual sílaba ouve uma subida. Depois de responder, vê
**Zhōng | guó**, ouve novamente e tenta manter a primeira sílaba estável
antes de subir na segunda. Pode alternar entre duas tentativas e voltar à
palavra completa. O exercício seguinte usa outra palavra com o mesmo padrão
para verificar se reconhece o movimento fora do exemplo inicial.

Oferecer prática livre e uma sequência sugerida, sem bloqueios por nota.
Na escuta, registrar acerto apenas na primeira escolha da rodada e separar
repetições. Na produção, o aluno decide se quer repetir. Uma curva semelhante
não comprova que consoantes, vogais ou a palavra estejam corretas.

## Integração com o projeto

- Manter o laboratório em `src/app/languages/tones/`, com entrada no
  [hub de Línguas](../src/app/languages/README.md) e carregamento sob demanda.
  Propor `/linguas/mandarim/tons` antes de `/linguas/mandarim/:textId` em
  `app.routes.ts` e `app.config.server.ts`. Reservar o identificador `tons`.
  Verificar metadados, canonical, índice de aprendizagem, sitemap e acesso direto
  antes de publicar. Pré-renderizar a explicação e os controles iniciais.
- Consultar `mandarin-words.ts` pela chave editorial, inclusive para homógrafos.
  Preservar grafias, glosas e preferências do leitor. Manter exercícios e
  análises fora de `mandarin-progress.ts`. Praticar nunca marca uma história
  como lida. Manter filtros ao voltar ao hub.
- O piloto **AUDIO** das histórias segue independente. A versão 2 de
  `VisuaLab_plano_piloto_audio_historias.md` registra validação técnica inicial,
  com conciliação, escuta e uso público pendentes. Compartilhar controles de
  reprodução quando compatíveis. Um trecho só entra no laboratório após revisão
  específica da fala, contexto, recorte e permissão. TON-01 e TON-02 podem
  avançar sem os arquivos do piloto.

## Contrato editorial e técnico

Cada exercício tem ID estável, versão, modalidade, objetivo, chave lexical
quando aplicável, texto, glosa e lista ordenada de sílabas. Cada sílaba guarda
pinyin, tom lexical, realização esperada no contexto e, se conhecida, janela
de tempo na gravação de referência. Marcar o neutro explicitamente. Não
deduzir sílabas pela contagem de caracteres nem sobrescrever o pinyin do leitor.

Cada referência inclui arquivo, origem, autorização de uso, variante de fala,
revisor, estado da revisão e versão da análise. Bloquear publicação de itens
pendentes, intervalos sobrepostos ou fora do áudio, chaves inválidas e IDs
duplicados. Distinguir desenho didático idealizado de curva medida na gravação.

**Fluxo de sinal.** Capturar amostras mono, estimar frequência fundamental
(F0) por janelas com tempo e confiança, descartar quadros sem voz confiável
e converter os valores positivos em semitons relativos a uma base vocal.
Usar uma base por locutor, obtida com uma sequência curta de calibração
comum. Preservar a altura relativa entre sílabas. Evitar centralizar cada
sílaba isolada, pois isso apagaria diferenças entre tons altos e baixos.
Sem calibração, limitar a comparação à direção do movimento. Manter lacunas
visíveis e evitar suavização que invente subidas ou descidas.

**Privacidade.** Solicitar microfone somente ao tocar em Gravar, em contexto
seguro. Mostrar indicador e botão de parada. Limitar a duração por exercício,
encerrar trilhas de mídia e liberar recursos ao parar, sair ou ocorrer erro.
Manter apenas as duas últimas tentativas na memória da atividade, com descarte
manual e ao sair. Nenhum envio, telemetria de voz ou persistência de gravações
e curvas. Sem microfone, manter leitura, referência e percepção disponíveis.

## Sequência de entregas

### TON-01 — Explorar a própria voz

**Objetivo.** Distinguir voz estável, ascendente e descendente.

Criar protótipo interno com instrução curta, gravação, reprodução e descarte.
Separar captura da interface Angular. Mostrar apenas estado e duração até
TON-02. Pedir ao aluno que preveja o movimento e confira pela escuta.

**Aceite.** Gravar, ouvir, repetir e apagar em computador e celular.
Simular recusa, dispositivo ausente, interrupção e saída durante a captura.
Confirmar microfone liberado e ausência de dados enviados. Build de
pré-renderização sem acesso a APIs de áudio no servidor.

### TON-02 — Ver o movimento da voz · depende de TON-01

**Objetivo.** Relacionar o que se ouve ao que aparece no gráfico.

Comparar estimadores de F0 com sinais conhecidos e amostras de fala revisadas.
Exibir inicialmente após a captura. Habilitar visualização ao vivo apenas se
o teste em celular preservar a resposta dos controles e a qualidade da captura.

**Aceite.** Testes reproduzíveis com frequência constante, rampas ascendentes
e descendentes, silêncio, pausas e ruído. Em sinais limpos de 120, 220 e
330 Hz, erro mediano proposto de até 0,5 semitom nos quadros centrais.
Silêncio sem curva. Em sinal inconclusivo, orientar nova tentativa sem atribuir
erro ao aluno. Registrar desempenho e limitações com fala real separadamente.

### TON-03 — Ouvir contrastes · pode avançar em paralelo a TON-01 e TON-02

**Objetivo.** Reconhecer os quatro tons em sílabas isoladas e palavras reais.

Começar com mā, má, mǎ, mà. Variar a sílaba em seguida. Introduzir o neutro
em contexto, por exemplo 妈妈 (māma). Preparar referências revisadas, legendas
e alternativas de escuta. Oferecer contraste dirigido e revisão livre.

**Aceite.** Cada tom pleno aparece em pelo menos duas bases silábicas.
Verificar que a resposta não aparece antes da escolha, inclusive nos rótulos
acessíveis. Repetir áudio sem avançar. Funcionar sem permissão de microfone.
Disponibilizar exploração visual equivalente fora do teste auditivo.

### TON-04 — Comparar uma sílaba · depende de TON-02 e TON-03

**Objetivo.** Escolher um ajuste específico para a tentativa seguinte.

Sobrepor curvas com traços e rótulos distintos, tempo relativo e opção de
ouvir cada áudio na duração original. Mostrar uma observação por vez, como
“a subida começou mais tarde”. Omitir a dica se houver poucos dados.
Este é o primeiro piloto completo das três modalidades.

**Aceite.** Comparar duas vozes de alturas diferentes, velocidades distintas
e gravações incompletas. Validar dicas contra escuta humana. Testar com
iniciantes se conseguem indicar o que mudar e repetir sem ajuda. Registrar
casos de orientação enganosa e retirar dicas inconsistentes antes de ampliar.

### TON-05 — Combinar sílabas · depende de TON-04

**Objetivo.** Perceber como o primeiro movimento prepara o segundo.

Organizar uma matriz 4 × 4 de tons lexicais com pelo menos uma palavra
revisada por célula. Incluir 中国 (1+2), 明天 (2+1) e 水果 (3+3).
Tratar finais neutros em grupo próprio. Contrastar a forma lexical shuǐguǒ
com a realização esperada shuíguǒ em fala encadeada. Introduzir o terceiro
tom baixo sem exigir sempre uma subida final.

Usar gravações integrais. Marcar fronteiras da referência manualmente.
Na tentativa, permitir ajustar a divisão sugerida e ouvir cada trecho.
Se a divisão for incerta, mostrar a palavra inteira sem diagnóstico por
sílaba. A lista de sílabas deve aceitar três ou mais elementos desde o início.

**Aceite.** Testar as 16 células, neutro, mudança de terceiro tom e pelo
menos uma palavra trissilábica. Verificar fala contínua sem pausa entre
sílabas. Conferir que a interface distingue tom de dicionário e pronúncia
contextual e que o aluno consegue repetir a palavra inteira após o recorte.

### TON-06 — Transferir para frases · depende de TON-05

**Objetivo.** Reconhecer e reproduzir uma palavra dentro de um enunciado.

Comparar palavra isolada, trecho e frase. Incluir exemplos revisados de
一 e 不 em contexto, ritmo e pausas. Começar com frases curtas, destacar
um alvo por vez e oferecer retorno ao leitor quando houver história associada.
Priorizar escuta e imitação quando a entonação admitir várias interpretações.

**Aceite.** Validar três frases com alvos distintos, uma delas inédita na
rodada. Aceitar pausas e durações diferentes sem penalização automática.
Testar ida e volta ao leitor, mantendo os apoios e o progresso de leitura.

## Validação e acompanhamento

Para cada entrega, registrar aqui data, estado, evidências, limitações e
decisão de avanço. Executar testes de unidade do domínio, componentes e
rotas afetadas, build com pré-renderização e verificação manual em desktop
e celular. Cobrir teclado, foco, leitor de tela, contraste, redução de
movimento e instruções que independam de cor. Conferir que a rota do leitor
continua abrindo histórias válidas e tratando IDs desconhecidos.

No piloto TON-04, observar se o aluno reconhece um contraste novo e explica
o ajuste que tentou. Em TON-05, repetir com palavras inéditas. Registrar
resultados agregados da sessão de teste, sem guardar voz. Distinguir falhas
de captura, interpretação do gráfico e dificuldade de percepção. Se a dica
conflitar com a escuta do revisor, suspender a dica e manter a comparação
livre até corrigir o caso.

## Registro de execução

### 28/12/2026 — TON-01

- Rota de protótipo `/linguas/mandarim/tons`, pré-renderizada, com `noindex`,
  sem canonical, card no hub, sitemap ou índice de aprendizagem. Reservado o
  ID `tons` no catálogo de leituras. Sem vínculo com progresso de leitura.
- Interface com escolha de movimento estável, ascendente ou descendente,
  instrução, gravação de até 10 segundos, reprodução nativa e descarte.
- Serviço de captura isolado em `languages/tones/voice-recorder.ts`, usando
  MediaRecorder e o contêiner de áudio selecionado pelo navegador. Nenhum
  acesso ao microfone antes de ação explícita. Cancela pedidos pendentes,
  interrompe captura ao ocultar a página, libera trilhas ao parar e descarta
  URLs locais ao apagar ou sair. Mantém até duas tentativas na memória.
- TON-02 ainda deve implementar leitura das amostras e estimação de F0.
  Nenhuma análise ou nota de pronúncia nesta etapa.

**Evidências de validação.** 33 specs de serviço, catálogo, rotas estáticas e
metadados passaram em Jasmine no Node (9 específicos de captura com APIs
simuladas). Build de produção em cópia temporária, com inlining de fontes
externas desativado devido à restrição de rede: 74 rotas pré-renderizadas.
Verificação SEO passou com 69 URLs canônicas, 4 aliases e a rota de
protótipo separada, sem indexação. A suíte Karma compilou, mas o ambiente
impede abrir a porta 9876. Permanecem pendentes a navegação dinâmica em
navegador e o teste manual de microfone/reprodução em desktop e celular.
Para validar localmente, abrir `http://localhost:4200/linguas/mandarim/tons`
com o servidor de desenvolvimento ativo; em celular usar HTTPS.

**Aceite do usuário (28/12/2026).** Testou o protótipo e confirmou que
funcionou. Autorizou a implementação de TON-02; dispositivo/navegador não
especificados.

### 28/12/2026 — TON-02

- A curva aparece após gravar, junto ao reprodutor da tentativa. O aluno pode
  observar os movimentos, ouvir novamente e apagar a tentativa. Nenhuma nota
  de pronúncia, classificação dos quatro tons ou comparação entre locutores.
- O áudio já gravado é decodificado localmente com OfflineAudioContext em
  12 kHz e convertido em mono. O estimador YIN (diferença normalizada pela
  média cumulativa) usa janelas de 50 ms, passos de 20 ms, busca de 60–600 Hz,
  limiar inicial de 0,15 e corte de energia AC. O indicador de periodicidade
  não representa probabilidade calibrada. A comparação com autocorrelação
  normalizada está no domínio/testes; YIN foi escolhido para o primeiro piloto.
- A análise cede o controle ao navegador a cada 12 quadros. O componente de
  cada tentativa cancela o trabalho ao ser destruído. A captura, o Blob, as
  curvas e o áudio decodificado não são enviados nem persistidos. O Blob e
  a curva ficam vinculados às duas tentativas da página; os dados PCM são
  temporários durante a análise.
- O gráfico usa tempo real do áudio decodificado e eixo logarítmico de F0
  em Hz, com escala ajustada a cada tentativa e amplitude mínima de uma
  oitava. Essa escala preserva relações dentro de cada gravação e permite
  observar direção; não equivale à calibração vocal prevista para TON-04.
  A primeira versão descartava sequências com menos de quatro quadros e
  mantinha todas as lacunas vazias. A revisão abaixo substitui essa regra.
  Uma gravação sem estimativa confiável recebe orientação de nova tentativa.
  Falhas de decodificação preservam o reprodutor.

**Evidências de validação.** 44 specs passaram em Jasmine no Node, incluindo
11 de análise/curva e os 9 de captura. TypeScript dos specs passou. Build de
produção em cópia temporária (sem inlining de fontes externas) com 74 rotas
pré-renderizadas e verificação SEO aprovada, com protótipo fora do sitemap.
Testes sintéticos de frequência constante,
rampas, harmônicos, ruído, pausas, silêncio, sinais DC e segmentos curtos.
Em senóides e sinais ricos em harmônicos de 120, 220 e 330 Hz, os erros
medianos observados ficaram abaixo de 0,006 semitom para YIN e 0,002 para
autocorrelação; ambos atendem a tolerância proposta de 0,5 semitom nesses
sinais. A comparação sintética não demonstra superioridade em fala real.
YIN permite rejeitar mínimos pouco profundos por um limiar explícito de
periodicidade. Em benchmark Node, dez segundos de sinal produziram 498
quadros em cerca de 176 ms de CPU, sem decodificação e sem intervalos de
cedência; isso não mede latência em celular.

**Pendências de aceite.** Testar a decodificação dos formatos efetivos de
MediaRecorder, renderização e usabilidade em navegador real. O ambiente de
execução bloqueou a abertura do Karma na etapa anterior e a inicialização do
Chrome headless nesta etapa.
Foram adicionados specs de decodificação de WAV, cancelamento e áudio inválido
para executar em navegador. Ainda não há amostras revisadas de fala real
para comparar estimadores nem medição de desempenho em celular. A detecção
de F0 falha em casos como ruído periódico, voz muito crepitante ou fora da
faixa analisada; o gráfico é uma estimativa, não uma avaliação de pronúncia.
Manter visualização após captura até medir desempenho em celular.

### Revisão de legibilidade da TON-02

Após relato de fragmentação, o gráfico conserva sequências de dois quadros
ou mais, com pelo menos quatro quadros válidos no total. Amplia o intervalo
entre as detecções externas com margem de até 150 ms em cada ponta e mantém
o tempo absoluto do áudio. A linha tracejada liga os extremos em escala
logarítmica apenas com até três quadros ausentes (passo de 20 ms), diferença
de até três semitons e periodicidade residual de pelo menos 0,65 em cada
quadro ausente. Energia insuficiente no centro bloqueia a ligação.
A interpolação é visual e não altera a F0 nem o resumo de altura inicial/final.

47 testes passaram no Node e o build pré-renderizado passou com a mesma
configuração offline. Em tom sintético de 200 Hz com ruído breve, o gráfico
ligou uma falha de três quadros e manteve a lacuna ao aumentar o ruído.
Os limites são experimentais e ainda precisam de avaliação com voz real.

### TON-02 — Continuidade quando a voz perde intensidade

O usuário percebeu melhora nos movimentos estável e ascendente, mas ainda
observou cortes na descida. Uma hipótese reproduzida com sinais sintéticos
é a perda de periodicidade detectável quando a voz enfraquece diante do ruído.

A análise mantém os resultados válidos de YIN. Se houver uma altura válida
no quadro anterior e periodicidade residual de pelo menos 0,30 no quadro
incerto, tenta autocorrelação normalizada após média móvel de 1 ms.
Aceita apenas picos de pelo menos 0,85 a até 2,5 semitons da última altura.
O silêncio interrompe o acompanhamento. A escolha do exercício não influencia
o cálculo. O tracejado continua reservado à interpolação visual.

Na descida sintética de 240 a 75 Hz em meio segundo, com harmônicos,
atenuação exponencial e ruído determinístico, a cobertura passou de 16/23
para 23/23 quadros, com erro inferior a um semitom em cada quadro.
Os 51 testes no Node passaram, incluindo os controles ascendente, estável,
silêncio e ruído. Ainda falta confirmar o efeito em fala real. A frequência
mínima permanece em 60 Hz e a fala irregular pode continuar com lacunas.

### TON-02 — Retomada após falhas e leitura de trechos separados

O usuário relatou que a descida continuava fragmentada após a segunda
análise. O detector agora preserva a última referência por até quatro
quadros incertos (80 ms) e a descarta ao detectar silêncio. A referência
serve apenas para validar a próxima medição, sem preencher a série de F0.

Além da interpolação breve anterior, a visualização permite guias tracejadas
com até 200 ms entre extremos, periodicidade residual mínima de 0,30 em
todos os quadros ausentes, variação limitada e inclinações locais compatíveis.
A caixa de seleção oculta todas as estimativas. Os valores de início e fim
usam as medianas de até três quadros de cada extremo. Os detalhes mostram
quantos quadros foram desenhados entre a primeira e a última detecção.

54 testes passaram no Node. Em uma descida sintética com ruído transitório
o detector voltou a acompanhar os 12 quadros seguintes à falha, mantendo
o quadro perdido sem valor. O build offline e a verificação SEO passaram.
Os limites são experimentais. Falta verificar a legibilidade na voz do usuário.

### TON-02 — Trajeto estimado entre trechos distantes

O usuário observou melhora, mas relatou que as lacunas maiores ainda
dificultavam a leitura. Esta revisão substitui as regras visuais anteriores.
A legenda distingue o tom detectado (linha contínua) do trajeto estimado
(tracejado). A opção de mostrar o trajeto começa ativa em cada tentativa.
A ligação é reta no eixo logarítmico e sugere apenas um caminho possível.
Não muda o áudio, a frequência detectada, a contagem nem o resumo.

O limite experimental entre extremos passou de 200 para 600 ms.
A ligação requer algum indício de periodicidade no intervalo e é omitida
após quatro quadros seguidos sem evidência (80 ms). O salto máximo é de
um semitom mais 60 semitons por segundo de intervalo, limitado a uma oitava.
Esses limites reduzem o risco de ligar pausas, mas não garantem continuidade
da fala. Sem estimativas nas extremidades da gravação.

56 testes passaram no Node, incluindo descida fragmentada de 420 ms,
preservação dos extremos e perda de sinal.

**Aceite do usuário (28/12/2026).** O usuário aprovou a TON-02 após a
revisão do tracejado e da legenda. A visualização continua após a gravação.
A comparação com amostras revisadas de fala e a medição de desempenho
em celular seguem como verificações técnicas em aberto.

### 28/12/2026 — TON-03 · Ouvir contrastes (protótipo)

- A mesma rota oferece duas modalidades: **Explorar minha voz** (TON-01/02,
  sem alteração no estimador ou nas regras de interpolação) e **Ouvir
  contrastes**. Alternar preserva as duas tentativas de voz em memória, mas
  encerra captura/reprodução; sair descarta as gravações. A escuta não solicita
  microfone e reinicia sua sessão ao sair da modalidade.
- Escuta dirigida de dez exemplos, em três etapas: quatro tons plenos com
  **ma**, os mesmos quatro com **yi**, e a segunda sílaba de 妈妈 (māma) e
  中国 (zhōngguó), contrastando o neutro com a subida. A ordem embaralha dentro
  de cada etapa ao iniciar. Cada questão oferece duas alternativas e somente
  libera a escolha após o fim da primeira reprodução. Ouvir novamente não
  muda a rodada nem a pontuação. Revelar pinyin, hanzi, glosa, tom-alvo e
  contorno didático apenas depois da primeira escolha; a próxima rodada é
  uma ação explícita. Pontuação de sessão somente, sem persistência.
- A revisão livre é independente do teste auditivo: quatro curvas
  idealizadas, exemplos, notas sobre altura relativa/terceiro tom e neutro
  contextual sem curva fixa. A revisão visual continua acessível sem áudio
  e não conta como um teste de percepção. O desenho não é uma F0 medida.
- `tones/tone-listening.ts` define IDs, versões, bases, pinyin, tom lexical,
  realização esperada, alvo e metadados da referência. As palavras
  contextualizadas usam a chave do dicionário; os exemplos isolados são
  locais ao laboratório, sem alterar o léxico das leituras. Não há janelas
  silábicas medidas nesta etapa.
- Os controles de escuta usam um só elemento de áudio, sem carregamento
  antecipado, nomes opacos, rótulo genérico no teste e cancelamento ao sair,
  alternar modalidade ou ocultar a página. A resposta não fica em rótulos
  acessíveis antes da escolha; a revisão exibe os exemplos intencionalmente.

**Referências provisórias e decisão de escopo.** Não há no projeto um corpus
de sílabas isoladas com autorização e revisão linguística. Foram gerados dez
WAVs mono locais com eSpeak NG 1.51 (`cmn-latn-pinyin`, velocidade 110,
pinyin com números de tom), para validar o fluxo sem serviço externo.
`scripts/generate-tone-preview.py` permite reproduzi-los. O primeiro teste
com a voz configurada para caracteres chineses não apresentou contrastes
de F0 suficientes e foi descartado. Os arquivos distribuídos no protótipo
são explicitamente sintéticos, pendentes de revisão e não constituem uma
referência de fala natural. A síntese e suas medidas não substituem escuta
e revisão por um falante competente de mandarim.

A reprodução pendente é habilitada apenas em modo de desenvolvimento
(`isDevMode()`); a UI do build de produção permite a revisão visual e
mantém a escuta indisponível até haver referências aprovadas, com revisor
identificado. Os WAVs de teste sob `public/audio/tones/preview/` são
copiados pelo build de assets, portanto não são conteúdo privado; remover
ou substituir esse corpus antes da publicação pedagógica. O protótipo
continua fora do hub, sitemap e índice de aprendizagem, com `noindex`.
Nenhuma alteração no piloto AUDIO das histórias.

**Evidências técnicas.** 63 specs de domínio, catálogo, rotas estáticas,
metadados e captura/análise passaram em Jasmine no Node (7 novos de
TON-03). TypeScript dos specs e compilação Angular de templates passaram.
Os dez WAVs decodificaram em FFmpeg, somam cerca de 244 KB de conteúdo.
A análise YIN encontrou a subida de ma2 e yi2, a altura relativamente
estável de ma1 e yi1, regiões mais baixas de ma3 e yi3 e quedas de ma4 e
yi4; isto é um controle de plausibilidade acústica, não revisão auditiva
linguística. Build de produção em cópia temporária, sem inlining de
fontes externas, com 74 rotas pré-renderizadas e verificação SEO aprovada
(69 canônicas e 4 aliases). Avisos de orçamento CSS preexistentes em três
componentes de cálculo.

**Pendências de aceite.** Verificar reprodução, teclado/foco, leitura de
tela, responsividade e troca de modalidades em navegador real; testar com
áudios naturais revisados, autorização de uso, identificação do revisor
e versão da análise. Os specs de componente e navegação foram
adicionados e compilados pelo Karma, mas não executados: a porta 9876
foi bloqueada pelo ambiente (EPERM). Não considerar o corpus
provisório aprovado nem iniciar a comparação vocal de TON-04 com ele
como referência definitiva.

**Como validar.** Em servidor de desenvolvimento, abrir
`http://localhost:4200/linguas/mandarim/tons` e selecionar
“Ouvir contrastes”. Testar a repetição, resposta, próxima rodada, revisão
visual e volta à exploração da voz (inclusive com permissão de microfone
recusada).

**Próxima etapa — validar TON-03.** Após revisão do fluxo, retomar TON-04
como protótipo interno; obter referências aprovadas antes de liberar a
comparação pedagógica em produção. Não publicar uma entrada no hub
enquanto o piloto integrado não passar pelo aceite de TON-04.

### TON-03 — Transição entre sílabas · retorno do usuário

O usuário gostou da modalidade Ouvir contrastes e confirmou o funcionamento,
especialmente dos oito exemplos monossilábicos. Relatou um clique audível
entre as sílabas nos dois exemplos de palavras. Mantivemos os oito WAVs
originais byte a byte (SHA-256 conferido).

O eSpeak NG interpretava o espaço entre os números de tom como uma
fronteira de palavra. Os dois exemplos foram sintetizados de novo com
pinyin contínuo (`ma1ma5`, `zhong1guo2`). Foram aplicadas rampas de 2 ms
nas bordas de silêncio digital de pelo menos 1 ms, sem recortar pausas,
juntar sílabas manualmente nem mudar o tom. A entrada após o silêncio
interno de 中国 variava abruptamente de 0 para 639 unidades PCM de 16 bits
no original; na revisão a entrada e saída ficam a no máximo uma unidade
na primeira amostra adjacente. A duração passou de 647 para 582 ms em
妈妈 e de 1217 para 1134 ms em 中国 devido à síntese de palavra contínua.
A análise de F0 mantém a segunda sílaba mais baixa em 妈妈 e ascendente
em 中国. Isso não comprova a ausência perceptual de cliques nem a
qualidade linguística das gravações.

Os dois arquivos agora usam sufixo `-v2` e as referências passaram à
versão 2, com IDs de exercício e respostas inalterados. Isso evita
reutilização do áudio antigo em cache. A opção
`python3 scripts/generate-tone-preview.py --context-only` regenera
somente os dois arquivos contextuais. A revisão continua pendente de
escuta pelo usuário e de referências naturais revisadas.

64 specs passaram em Jasmine no Node; compilação TypeScript dos specs,
decodificação FFmpeg dos dez WAVs e teste de rampa em sinal sintético
passaram.
O build de produção em cópia temporária (sem inlining de fontes externas)
pré-renderizou 74 rotas, incluiu os dois novos WAVs e passou na verificação
SEO; os avisos de CSS preexistentes permanecem.

**Retorno do usuário.** A melhora dos áudios contextuais foi considerada
suficiente para a primeira versão do protótipo; a revisão linguística
continua em aberto. Por solicitação do usuário, a pergunta de escuta
contextual agora sublinha “segunda” antes e depois da resposta, para
evidenciar a sílaba-alvo. As perguntas monossilábicas seguem inalteradas.


### 28/12/2026 — TON-04 · Comparar uma sílaba (protótipo)

**Decisão de avanço.** O retorno do usuário sobre TON-03 foi positivo e
considerou a revisão dos áudios contextuais suficiente para uma primeira
versão. A correção visual de “segunda” tem spec próprio. O fluxo técnico
permite avançar; o corpus sintético continua pendente de revisão humana.
A comparação usa esse corpus apenas em desenvolvimento, sem tratá-lo
como modelo definitivo. Nenhum WAV de TON-03 foi alterado nesta entrega.

- A terceira modalidade, **Comparar uma sílaba**, reutiliza os oito exemplos
  isolados de ma e yi. O aluno escolhe a sílaba, ouve a referência, grava,
  ouve as duas versões em seus tempos originais e compara a curva. Pode
  alternar entre as duas últimas tentativas da mesma sílaba, apagar uma
  delas e escolher um ajuste opcional para a próxima tentativa.
- O gravador associa a gravação ao contexto escolhido no momento da captura
  (exploração ou ID e versão do exemplo). Trocar sílaba/modalidade não
  reaproveita a gravação como se fosse de outro exercício. O limite de duas
  gravações é global no laboratório, não duas por sílaba; a mais antiga
  é descartada ao gravar a terceira. A saída continua liberando microfone
  e URLs locais. Os reprodutores não tocam simultaneamente.
- A referência é decodificada a partir do próprio arquivo e a tentativa,
  do Blob local. A análise reutiliza YIN e cancela os trabalhos de referência
  e tentativa quando a seleção muda ou quando o componente é destruído.
  Só a referência é buscada pelo navegador; nenhum dado de voz é enviado.
  Não há acesso ao microfone antes do comando explícito de gravação.
- Sobreposição: eixo horizontal relativo à primeira e última detecção de
  cada gravação (início, meio e fim), eixo vertical em semitons relativos
  à mediana do trecho inicial de 10% de cada curva, com a mesma escala
  para as duas. Isto permite comparar direção e formato sem confundir
  locutores ou ritmos diferentes. **Não é calibração entre locutores**:
  não compara altura absoluta nem preserva diferenças entre sílabas. A
  calibração comum deve ser validada antes da comparação entre sílabas
  prevista para TON-05. A referência usa traço descontínuo e a tentativa,
  contínuo; ambas exibem somente medições. Lacunas ficam em branco nesta
  sobreposição, para não confundir o traçado da referência com estimativas.
  A opção de trajetos estimados da modalidade Explorar permanece intacta.
- O retorno automático é uma única observação de movimento, não uma nota,
  correção de pronúncia ou classificação da palavra. Exige ao menos oito
  quadros medidos, intervalo de 140 ms a 3 s, cobertura de 80% entre as
  detecções extremas, confiança de periodicidade de 0,8, três quadros em
  cada quartil extremo, lacunas entre medidas de até 80 ms e salto máximo
  de cinco semitons. Alta e queda exigem diferença de pelo menos dois
  semitons entre medianas dos quartis extremos; estabilidade requer
  amplitude de no máximo dois semitons. Omitir a observação se a direção
  da referência contrariar a pretendida ou se for terceiro tom (um vale
  não se reduz à diferença entre extremos). Não sugerir tempo de subida
  ou descida automaticamente antes de validar com escuta humana.
- A área de comparação em produção só aceita exemplos isolados com
  referência aprovada, revisor, origem, autorização, variante e versão
  positiva de análise. Sem eles, mostra o estado indisponível e orienta
  para a exploração e revisão visual. Mantidos rota direta, noindex,
  ausência do hub, sitemap e índice de aprendizagem.

**Verificação dos áudios provisórios.** Os oito WAVs isolados foram
decodificados em PCM mono a 12 kHz com FFmpeg, e todos renderizaram curvas
com o estimador. O movimento de mà apresentou uma queda final demasiado
pequena/fragmentada para ser descrita como claramente descendente pelo
critério experimental; a observação automática fica suprimida nesse
exemplo, assim como nos terceiros tons. Isso indica uma limitação da
referência sintetizada e/ou da medição, não erro do aluno. O corpus fica
inalterado até obter fala natural revisada.

**Evidências técnicas.** 74 specs de domínio, catálogo, rotas estáticas,
metadados, captura e análise passaram em Jasmine no Node (10 novos em
TON-04, incluindo escopo de gravação, alturas/velocidades distintas,
gravações curtas e fragmentadas, salto de oitava e referência inconsistente).
A compilação TypeScript dos specs passou. O build de produção em cópia
temporária (sem inlining de fontes externas) pré-renderizou 74 rotas e
a verificação SEO passou com 69 páginas canônicas e quatro aliases.
Permanecem três avisos preexistentes de orçamento CSS em cálculo.
Os specs de componente e navegação compilados pelo Karma não rodaram
porque o ambiente bloqueou a abertura da porta 9876 (EPERM).

**Pendências de aceite.** Validar em navegador real, inclusive no celular,
a decodificação do áudio efetivamente gravado, reprodução alternada,
teclado, foco, contraste e troca de sílaba/modo. A observação de movimento
e os limiares precisam de validação por escuta humana e iniciantes.
Uma tentativa parcialmente cortada pode conter um trecho periódico
que permita desenhar uma curva; o sistema não comprova a completude
da sílaba. Não considerar TON-04 aprovada para publicação nem iniciar
TON-05 antes desse aceite e do planejamento da calibração comum.


### TON-04 — Gravações de sílabas curtas · retorno do usuário

O usuário relatou precisar gravar aproximadamente 3–4 s, enquanto as
referências duram menos de um segundo. A análise não impunha essa duração:
em sinal sintético, já produzia curvas com 150–500 ms. A limitação exata
do navegador/microfone do usuário ainda não foi reproduzida; captura,
decodificação e baixa cobertura de F0 são causas diferentes.

- O gravador agora distingue permissão, preparação e gravação ativa.
  Só apresenta “Microfone ativo · pode falar” após o evento `start`
  de MediaRecorder. É possível cancelar a preparação; se o gravador
  não responder em 3 s, os recursos são liberados e a interface orienta
  nova tentativa. A duração total continua limitada a 10 s, contados
  desde a chamada de início do gravador; o microfone é liberado ao parar.
  O relógio passa a mostrar décimos de segundo. Não há duração mínima
  imposta à gravação. A sílaba deve ser pronunciada naturalmente.
- Em Comparar uma sílaba, tanto a referência como a tentativa são
  analisadas com janela de 40 ms e passo de 10 ms, mantendo o YIN,
  a faixa de 60–600 Hz, as regras de periodicidade e o limite temporal
  de rastreamento de 80 ms. Isso aumenta a resolução de movimentos
  breves. A modalidade Explorar mantém 50/20 ms e suas regras visuais.
  A observação automática continua exigindo sinal suficiente (140 ms
  entre detecções extremas, entre outros critérios); uma curva pode
  aparecer sem observação. Não preenchemos lacunas nem ampliamos o áudio.
- A interface distingue a falha de análise/decodificação da ausência de
  altura detectável. O aluno pode verificar o áudio e tentar novamente
  sem ter de prolongar a sílaba.

**Evidências.** Com sinal sintético ascendente de 100 ms, o perfil anterior
não desenhava curva e o novo produziu seis detecções e curva sem
observação automática. Com 200 ms, obteve 17 detecções e observação de
subida no cenário testado. Os oito WAVs provisórios geraram curvas com
o novo perfil; a queda de mà ficou mais bem representada. Esse controle
acústico não substitui a revisão linguística. Os 82 specs no Node passaram,
incluindo gravação simulada de 530 ms, cancelamento/timeout de preparação,
sílabas sintéticas de 100/250 ms, silêncio, ruído, diferentes alturas e
ausência de necessidade de padding. TypeScript dos specs passou. O build de produção em cópia temporária
(sem inlining externo) pré-renderizou 74 rotas; a verificação SEO
passou (69 canônicas, quatro aliases). Um
spec de decodificação de WAV de 250 ms foi acrescentado para o navegador.
Ainda é necessário validar captura e reprodução curta no dispositivo do
usuário, sobretudo quando houver diferença entre ouvir o áudio e ver
a curva.


### TON-04 — Foco no trecho principal da sílaba · capturas do usuário

As imagens das tentativas 13 e 17 revelaram um problema diferente de uma
duração mínima de captura. Na 13 (cerca de 2 s), a linha da tentativa
aparecia no início e no extremo final, com quase todo o interior vazio.
Na 17 (cerca de 5 s), uma detecção inicial muito baixa determinava a
referência vertical, o eixo chegava a +/−21 semitons e a curva do exemplo
perdia legibilidade. As imagens não permitem identificar com certeza
a origem das detecções (fala, ruído periódico ou erro de F0); não foi
fornecido o áudio bruto. A hipótese de alinhamento indevido foi reproduzida
em dados sintéticos.

- `syllable-focus.ts` seleciona o evento de voz mais bem sustentado
  **antes** de definir a escala de tempo e a altura inicial da curva.
  Agrupa detecções próximas (intervalo máximo experimental de 220 ms)
  com frequências compatíveis e separa saltos abruptos. Trechos com menos
  de duas medidas consecutivas não são usados; um candidato precisa de
  pelo menos quatro detecções de apoio. Não há interpolação nem correção
  automática de oitava, nem uso do tom esperado para escolher o trecho.
- Na análise curta de TON-04, cada quadro inclui a energia AC (RMS) do
  áudio local. O núcleo é selecionado com piso relativo de 15% do
  pico sustentado (mediana móvel de até cinco quadros); a pontuação
  combina energia mediana, periodicidade e raiz da contagem de quadros,
  limitada a 120 para não privilegiar ruído periódico prolongado.
  As bordas mais fracas do mesmo trecho contínuo podem ser mantidas em
  até 80 ms e as lacunas internas continuam explícitas. Se houver
  candidatos concorrentes cuja pontuação alcance 65% da principal,
  a interface sinaliza a ambiguidade e omite a observação automática.
  Também é omitida quando uma detecção interna é rejeitada.
- O gráfico mostra o intervalo selecionado em segundos do áudio original
  e sua posição numa barra temporal. O aluno pode perceber se o trecho
  escolhido corresponde à sílaba que ouviu. O áudio gravado não muda
  e continua disponível inteiro. Nenhum corte físico ou compressão de
  tempo, alteração de frequência ou nota de pronúncia.
- O eixo vertical continua adaptável ao movimento medido: uma mudança
  realmente grande não é truncada. A seleção não altera o perfil,
  limiares ou gráficos já validados na modalidade Explorar.

**Evidências.** 90 specs no Node passaram. Os oito testes novos cobrem
o padrão visual das tentativas de 2 e 5 s, ruído periódico distante,
onset com erro de registro, terceiro tom com lacuna interna, candidatos
ambíguos, movimento genuinamente amplo e PCM com uma sílaba de 250 ms
sobre ruído periódico. Os oito WAVs provisórios continuam gerando curvas. TypeScript dos specs
passou, bem como o build de produção em cópia temporária (sem inlining
externo), com 74 rotas pré-renderizadas e a verificação SEO (69 canônicas,
quatro aliases). Os novos casos de interface foram compilados; a validação
em navegador real permanece pendente.
No cenário de 2 s, o trecho comparado passa a ser 1,68–1,87 s; no cenário
de 5 s passa a 3,90–4,22 s e o eixo deixa de ser definido por frequências
iniciais afastadas. São reproduções sintéticas do problema visual, não
resultados das gravações reais. A heurística não reconhece a palavra nem
garante a seleção correta quando outro som forte concorre com a voz;
o aceite manual continua pendente.


### TON-04 — Estado beta · decisão do usuário

Após os testes manuais, o usuário considerou a comparação ainda
inadequada e optou por deixá-la disponível como funcionalidade em
desenvolvimento para aperfeiçoamento posterior. O botão da modalidade
exibe “Beta” e sua tela identifica a condição de desenvolvimento e as
possíveis imprecisões. TON-04 não está aprovada; preservar as melhorias
já realizadas e as pendências registradas. Nenhuma alteração na
exploração de voz, na escuta de contrastes ou nas regras de publicação.
