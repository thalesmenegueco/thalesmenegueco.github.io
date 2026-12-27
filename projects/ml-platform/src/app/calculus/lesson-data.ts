import { Lesson } from './calculus.types';

/**
 * The lesson catalogue. Each lesson opens with a concrete scenario and keeps
 * its steps grounded in that scenario's variables until the final step, which
 * names the general formula. Content is in Portuguese, matching the rest of
 * the site.
 */
export const LESSONS: Lesson[] = [
  {
    id: 'what-is-a-limit',
    unit: 'Unidade 1 — Limites e continuidade',
    title: 'O que é um limite?',
    description:
      'Estime a posição de um carro quando falta a medição no instante de interesse.',
    estimatedTime: '8 min',
    scenario:
      'Você está analisando a posição de um carro ao longo de uma estrada. A medição de posição falhou exatamente em t = 2 segundos, mas há dados nos instantes próximos. O gráfico representa o modelo estimado a partir desses dados, com tempo em segundos e posição em metros, inclusive no instante sem medição. Para qual posição os valores parecem se aproximar?',
    objectives: [
      'Interpretar aproximação como um padrão de valores.',
      'Comparar aproximações pela esquerda e pela direita.',
      'Relacionar esse padrão à notação de limite.',
    ],
    steps: [
      {
        id: 'observe-approach',
        title: 'Observe a aproximação',
        instruction:
          'Observe os dois valores da posição do carro na tabela. O controle aproxima os instantes de t = 2 segundos. Nesta etapa, explore livremente: não é necessário preencher a tabela.',
        widget: 'limitExplorer',
        validation: { type: 'observation' },
        explanation:
          'O limite descreve o valor do qual uma função se aproxima quando a variável se aproxima de determinado ponto. O foco não é necessariamente o valor da função no ponto, mas o comportamento ao redor dele.',
      },
      {
        id: 'compare-sides',
        title: 'Compare os dois lados',
        instruction:
          'Reduza a diferença de tempo até 0,20 s ou menos. Quando usamos instantes menores e maiores que 2 s, os dois lados parecem se aproximar do mesmo número?',
        widget: 'limitExplorer',
        validation: {
          type: 'range',
          targetParam: 'distance',
          targetRange: [0.05, 0.2],
        },
        explanation:
          'Quando as aproximações pela esquerda e pela direita chegam ao mesmo valor, temos evidência de que o limite existe. Esse raciocínio será útil mesmo quando a função não estiver definida exatamente no ponto.',
      },
      {
        id: 'name-pattern',
        title: 'Dê nome ao padrão',
        instruction:
          'Agora conecte o que você observou ao símbolo matemático que representa a aproximação da posição do carro.',
        widget: 'formulaMatch',
        options: [
          {
            id: 'a',
            text: String.raw`$$\lim_{t \to 2} s(t) = 4$$`,
            feedback:
              'A posição s(t) se aproxima de 4 quando t se aproxima de 2.',
          },
          {
            id: 'b',
            text: String.raw`$$s(2) = \lim_{t \to 4} s(t)$$`,
            feedback:
              'Nesta expressão, o tempo tende a 4. Relembre qual era o instante sem medição.',
          },
        ],
        retryHint: 'Na tabela, t era a entrada: os instantes se aproximavam de 2 s. O valor de saída era a posição, que se aproximava de 4 m.',
        validation: { type: 'formulaMatch', correctAnswer: 'a' },
        explanation: String.raw`A notação geral é $$\lim_{x \to a} f(x) = L$$. Ela significa que f(x) se aproxima de L quando x se aproxima de a.`,
      },
    ],
    summary: {
      title: 'O que você aprendeu',
      content:
        'Um limite é uma forma de descrever o comportamento de uma função perto de um ponto. Ele transforma uma pergunta sobre aproximação em uma ideia matemática precisa.',
      keyTakeaway:
        'Antes de calcular um limite, pergunte: para qual valor a situação está caminhando?',
    },
  },

  {
    id: 'limits-do-not-exist',
    unit: 'Unidade 1 — Limites e continuidade',
    title: 'Quando os limites não existem',
    description:
      'Analise um sinal que apresenta uma falha, um salto ou um crescimento sem limite.',
    estimatedTime: '8 min',
    scenario:
      'Uma estação de monitoramento recebe um sinal cuja leitura apresenta uma falha perto de t = 2. Dependendo do tipo de falha, os valores podem chegar a números diferentes pelos dois lados, ou crescer indefinidamente. Como distinguir esses casos?',
    objectives: [
      'Identificar limites laterais diferentes.',
      'Reconhecer uma assíntota vertical.',
      'Entender por que alguns limites não existem.',
    ],
    steps: [
      {
        id: 'jump',
        title: 'Um salto no sinal',
        instruction:
          'Observe o modo de salto (selecionado inicialmente) quando t se aproxima de 2 pela esquerda e pela direita.',
        widget: 'discontinuityExplorer',
        validation: { type: 'modeSelection', target: 'jump' },
        explanation:
          'Se o valor aproximado pela esquerda é diferente do valor aproximado pela direita, o limite bilateral não existe.',
      },
      {
        id: 'divergence',
        title: 'Uma explosão de valores',
        instruction:
          'Mude para o modo de assíntota. Observe como a magnitude dos valores cresce sem se aproximar de um número finito: pela esquerda, tendem a menos infinito; pela direita, a mais infinito.',
        widget: 'discontinuityExplorer',
        validation: { type: 'modeSelection', target: 'asymptote' },
        explanation:
          'Em uma assíntota vertical, a função pode crescer indefinidamente quando x se aproxima de um determinado valor. Dizemos que o limite diverge ou que não existe como número finito.',
      },
      {
        id: 'classify',
        title: 'Classifique o comportamento',
        instruction:
          'Retome o caso do salto: os sinais se aproximavam de 2 pela esquerda e de 5 pela direita. Qual relação entre os limites laterais descreve esse caso?',
        widget: 'formulaMatch',
        options: [
          {
            id: 'a',
            text: String.raw`$$\lim_{x \to a^-} f(x) = \lim_{x \to a^+} f(x)$$`,
            feedback:
              'A igualdade descreve dois lados que chegam ao mesmo valor. Compare os valores do sinal em cada lado do salto.',
          },
          {
            id: 'b',
            text: String.raw`$$\lim_{x \to a^-} f(x) \ne \lim_{x \to a^+} f(x)$$`,
            feedback:
              'No salto, os dois lados se aproximam de valores diferentes.',
          },
        ],
        retryHint: 'Compare 2 e 5. Para representar um salto, use a relação que mostra que os valores laterais não coincidem.',
        validation: { type: 'formulaMatch', correctAnswer: 'b' },
        explanation:
          'Os limites laterais investigam o que ocorre de cada lado. Um limite bilateral finito existe quando ambos os limites laterais existem como números finitos e são iguais.',
      },
    ],
    summary: {
      title: 'O que você aprendeu',
      content:
        'Um limite pode falhar porque os lados não concordam ou porque os valores crescem sem se aproximar de um número finito.',
      keyTakeaway:
        'Sempre investigue separadamente o que acontece pela esquerda e pela direita.',
    },
  },

  {
    id: 'continuity',
    unit: 'Unidade 1 — Limites e continuidade',
    title: 'Continuidade',
    description:
      'Descubra quando uma função é contínua em um ponto e quando existe uma quebra.',
    estimatedTime: '7 min',
    scenario:
      'O sistema de controle de uma rampa ajusta sua altura continuamente. Se a posição calculada dá um salto repentino ou se há um buraco no caminho, o equipamento pode falhar. Como verificar matematicamente se a função representa uma transição contínua?',
    objectives: [
      'Conectar limite e valor da função.',
      'Diferenciar um buraco de uma quebra.',
      'Usar as três condições de continuidade.',
    ],
    steps: [
      {
        id: 'same-value',
        title: 'A função chega ao mesmo lugar?',
        instruction:
          'Observe o caso contínuo, selecionado inicialmente. Compare o limite e o valor da função em x = 2.',
        widget: 'continuityExplorer',
        validation: { type: 'continuityToggle', target: 'continuous' },
        explanation:
          'Uma função é contínua em x = a quando está definida em a, o limite existe e o limite é igual ao valor da função.',
      },
      {
        id: 'create-gap',
        title: 'Crie uma quebra',
        instruction:
          'Alterne para o modo com buraco. O gráfico se aproxima de um valor, mas a função não entrega esse valor no ponto.',
        widget: 'continuityExplorer',
        validation: { type: 'continuityToggle', target: 'hole' },
        explanation:
          'Um buraco ocorre quando o limite existe, mas a função não está definida no ponto ou possui outro valor nesse ponto.',
      },
      {
        id: 'conditions',
        title: 'Nomeie as condições',
        instruction:
          'Selecione a combinação que caracteriza continuidade em x = a.',
        widget: 'formulaMatch',
        options: [
          {
            id: 'b',
            text: String.raw`O limite $$\lim_{x \to a} f(x)$$ é sempre zero.`,
            feedback:
              'O zero não é uma altura especial para testar continuidade. Pense em como os valores próximos se relacionam com a altura no ponto.',
          },
          {
            id: 'a',
            text: String.raw`O limite $$\lim_{x \to a} f(x)$$ existe, $$f(a)$$ está definido e os dois valores coincidem.`,
            feedback:
              'O valor no ponto e o limite precisam existir e coincidir. Só uma dessas condições não basta.',
          },
        ],
        retryHint: 'Imagine um buraco: o limite pode existir, mesmo que f(a) não exista. Procure uma alternativa que também verifique o valor no ponto.',
        validation: { type: 'formulaMatch', correctAnswer: 'a' },
        explanation:
          'A continuidade exige que os valores próximos convirjam para o valor da função naquele ponto. Uma função contínua não precisa ter uma inclinação definida em todos os pontos.',
      },
    ],
    summary: {
      title: 'O que você aprendeu',
      content:
        'Continuidade significa que o valor da função, o limite e o ponto observado estão alinhados.',
      keyTakeaway:
        'Para testar a continuidade em a, verifique se f(a) está definido, se o limite existe e se os dois valores são iguais.',
    },
  },

  {
    id: 'slope-of-curve',
    unit: 'Unidade 2 — Derivadas',
    title: 'A inclinação de uma curva',
    description:
      'Compare a velocidade média de um carro com sua velocidade instantânea.',
    estimatedTime: '9 min',
    scenario:
      'Um carro percorre uma estrada. O computador informa a posição em diferentes instantes, mas você precisa saber a velocidade exatamente no instante t = 3 segundos. A velocidade média entre dois momentos é suficiente para responder?',
    objectives: [
      'Calcular uma taxa média de variação.',
      'Perceber por que um único intervalo é insuficiente.',
      'Motivar a ideia de taxa instantânea.',
    ],
    steps: [
      {
        id: 'average-velocity',
        title: 'Calcule a velocidade média',
        instruction:
          'Observe a velocidade média entre t = 3 s e t = 4 s. Você também pode ajustar o segundo instante entre 4 e 5 s.',
        widget: 'averageSlopeExplorer',
        validation: { type: 'range', targetParam: 'b', targetRange: [4, 5] },
        explanation: String.raw`A velocidade média é a variação da posição dividida pela variação do tempo: $$\frac{s(b)-s(a)}{b-a}$$.`,
      },
      {
        id: 'shorten-interval',
        title: 'Diminua o intervalo',
        instruction:
          'Aproxime o segundo instante de t = 3. O que acontece com a estimativa da velocidade?',
        widget: 'averageSlopeExplorer',
        validation: {
          type: 'range',
          targetParam: 'b',
          targetRange: [3.05, 3.3],
        },
        explanation:
          'Ao diminuir o intervalo, a taxa média passa a representar melhor o comportamento do carro perto do instante de interesse.',
      },
      {
        id: 'instantaneous',
        title: 'A pergunta instantânea',
        instruction:
          'Selecione a fórmula que transforma a velocidade média em uma velocidade no instante exato.',
        widget: 'formulaMatch',
        options: [
          {
            id: 'a',
            text: String.raw`$$v(3)=\lim_{b\to 3}\frac{s(b)-s(3)}{b-3}$$`,
            feedback:
              'A velocidade instantânea surge como um limite de velocidades médias.',
          },
          {
            id: 'b',
            text: String.raw`$$v(3)=s(3)\cdot 3$$`,
            feedback:
              'Isso não compara variação de posição com variação de tempo.',
          },
        ],
        retryHint: 'A unidade da velocidade é metros por segundo. Divida a variação da posição pela do tempo e faça o intervalo tender a zero.',
        validation: { type: 'formulaMatch', correctAnswer: 'a' },
        explanation:
          'A derivada nasce de uma pergunta prática: qual é a taxa de mudança agora, e não apenas ao longo de um intervalo?',
      },
    ],
    summary: {
      title: 'O que você aprendeu',
      content:
        'A velocidade instantânea pode ser construída observando velocidades médias em intervalos cada vez menores.',
      keyTakeaway:
        'A derivada mede uma taxa de mudança local: o que está acontecendo exatamente aqui?',
    },
  },

  {
    id: 'secant-to-tangent',
    unit: 'Unidade 2 — Derivadas',
    title: 'Da secante à tangente',
    description:
      'Veja a linha de velocidade média se transformar na velocidade instantânea.',
    estimatedTime: '10 min',
    scenario:
      'Você está investigando o movimento de um carro cuja posição segue uma curva. Uma linha entre dois pontos mostra a velocidade média. Para descobrir a velocidade exatamente no instante t = 2, você fará o segundo ponto se aproximar do primeiro.',
    objectives: [
      'Interpretar a reta secante.',
      'Observar a secante se aproximar da tangente.',
      'Conectar a visualização à definição da derivada.',
    ],
    steps: [
      {
        id: 'two-points',
        title: 'Dois pontos, uma média',
        instruction:
          'Observe a reta secante entre A e B com h = 1. Explore valores de h entre 0,60 e 1,40 para comparar as inclinações.',
        widget: 'tangentLineExplorer',
        validation: { type: 'range', targetParam: 'h', targetRange: [0.6, 1.4] },
        explanation:
          'A inclinação da secante representa a taxa média de mudança entre dois instantes.',
      },
      {
        id: 'decrease-h',
        title: 'Faça h diminuir',
        instruction:
          'Aproxime B de A até que h fique entre 0,03 e 0,25. Observe a inclinação da reta.',
        widget: 'tangentLineExplorer',
        validation: {
          type: 'range',
          targetParam: 'h',
          targetRange: [0.03, 0.25],
        },
        explanation:
          'Neste gráfico, quando h se aproxima de zero pela direita, a secante se aproxima da tangente. A inclinação da tangente é a derivada naquele ponto.',
      },
      {
        id: 'tangent-definition',
        title: 'Nomeie o que você viu',
        instruction:
          'Escolha a fórmula que descreve exatamente esse processo.',
        widget: 'formulaMatch',
        options: [
          {
            id: 'b',
            text: String.raw`$$f'(a)=f(a)\cdot h$$`,
            feedback:
              'O processo observado usa uma razão entre variações, não uma multiplicação.',
          },
          {
            id: 'a',
            text: String.raw`$$f'(a)=\lim_{h\to 0}\frac{f(a+h)-f(a)}{h}$$`,
            feedback:
              'A derivada é a inclinação limite das retas secantes.',
          },
        ],
        retryHint: 'A secante tem inclinação dada por uma diferença de alturas dividida pela distância horizontal h. O que deve acontecer com h para que ela se aproxime da tangente?',
        validation: { type: 'formulaMatch', correctAnswer: 'a' },
        explanation:
          'A fórmula da derivada não é uma regra arbitrária: ela registra simbolicamente a transformação visual da secante em tangente.',
      },
    ],
    summary: {
      title: 'O que você aprendeu',
      content:
        'A derivada, quando existe, é o limite da taxa média de mudança quando o intervalo entre os pontos tende a zero.',
      keyTakeaway:
        'As regras de derivação são atalhos para calcular esse mesmo processo em famílias inteiras de funções.',
    },
  },

  {
    id: 'derivative-as-function',
    unit: 'Unidade 2 — Derivadas',
    title: 'A derivada como função',
    description:
      'Mapeie a velocidade do carro em todos os pontos da viagem.',
    estimatedTime: '9 min',
    scenario:
      'Em vez de perguntar apenas a velocidade do carro em t = 2, você quer construir um painel que informe a velocidade instantânea ao longo da viagem. Para o modelo s(t) = t², com t em segundos e s(t) em metros, cada instante tem uma inclinação correspondente.',
    objectives: [
      'Distinguir função original e função derivada.',
      'Relacionar crescimento à derivada positiva.',
      'Visualizar duas funções simultaneamente e distinguir velocidade de aceleração.',
    ],
    steps: [
      {
        id: 'position-velocity',
        title: 'Observe posição e velocidade',
        instruction:
          'Compare os gráficos da posição s(t) e da velocidade v(t) no instante inicial t = 2 s. Explore instantes entre 1,5 e 2,5 s.',
        widget: 'derivativeFunctionExplorer',
        validation: { type: 'range', targetParam: 't', targetRange: [1.5, 2.5] },
        explanation:
          'A derivada associa a cada instante uma inclinação. Por isso ela própria forma uma nova função.',
      },
      {
        id: 'positive-motion',
        title: 'Quando o carro avança no sentido positivo?',
        instruction:
          'Compare t = 0 s (velocidade zero) com um instante positivo. Escolha um instante em que v(t) seja positiva e observe a inclinação da curva de posição.',
        widget: 'derivativeFunctionExplorer',
        validation: { type: 'positiveDerivative' },
        explanation:
          'Uma velocidade positiva indica movimento no sentido positivo do eixo de posição, não necessariamente aumento da velocidade. A aceleração é a derivada da velocidade. Neste modelo, v(t) = 2t e a(t) = 2 m/s².',
      },
      {
        id: 'generalize',
        title: 'Generalize',
        instruction:
          'Selecione a frase que melhor explica a derivada como função.',
        widget: 'formulaMatch',
        options: [
          {
            id: 'a',
            text: String.raw`Em cada ponto onde $$f$$ é derivável, $$f'(x)$$ dá a inclinação da tangente ao gráfico de $$f$$.`,
            feedback:
              'Quando a derivada existe em um ponto, seu valor é a taxa de mudança local da função.',
          },
          {
            id: 'b',
            text: String.raw`A derivada sempre tem o mesmo valor que a função original: $$f'(x) = f(x)$$.`,
            feedback:
              'A posição e sua taxa de variação medem coisas diferentes. Compare os valores nos dois gráficos em mais de um instante.',
          },
        ],
        retryHint: 'No exemplo, s(2) = 4 e v(2) = 4, mas s(1) = 1 e v(1) = 2. Compare os dois gráficos, não apenas um ponto.',
        validation: { type: 'formulaMatch', correctAnswer: 'a' },
        explanation:
          'A derivada é uma função que responde, ponto a ponto, como a função original está mudando.',
      },
    ],
    summary: {
      title: 'O que você aprendeu',
      content:
        'A derivada não é apenas um número. Ela é uma nova função que descreve a taxa de mudança da função original em cada ponto.',
      keyTakeaway:
        'Função original: posição. Derivada: velocidade. A mesma estrutura aparece em muitos contextos.',
    },
  },

  {
    id: 'derivative-rules',
    unit: 'Unidade 2 — Derivadas',
    title: 'Regras da potência, do produto e da cadeia',
    description:
      'Descubra por que diferentes situações de mudança exigem diferentes formas de acompanhar as variáveis.',
    estimatedTime: '12 min',
    scenario:
      'Uma empresa acompanha sua receita como preço vezes quantidade. Os dois valores mudam ao longo do tempo. Em outro problema, o volume de um balão depende do raio, e o raio depende do tempo. Como calcular a mudança final sem perder o caminho entre as variáveis?',
    objectives: [
      'Reconhecer quando uma função é uma potência simples.',
      'Entender duas quantidades variando em um produto.',
      'Acompanhar mudanças encadeadas.',
    ],
    steps: [
      {
        id: 'power',
        title: 'Uma variável elevada a uma potência',
        instruction:
          'Observe a estrutura de potência x³, selecionada inicialmente, e compare-a com a regra geral para x elevado a um expoente inteiro positivo.',
        widget: 'rulePlayground',
        validation: { type: 'ruleSelection', target: 'power' },
        explanation:
          'Na regra da potência, multiplicamos pelo expoente e reduzimos o expoente em uma unidade. Por exemplo, a derivada de x³ é 3x².',
      },
      {
        id: 'product',
        title: 'Receita: preço vezes quantidade',
        instruction:
          'Selecione produto. Observe que tanto o preço quanto a quantidade podem contribuir para a mudança total da receita.',
        widget: 'rulePlayground',
        validation: { type: 'ruleSelection', target: 'product' },
        explanation: String.raw`Se R(t) = p(t)q(t), a taxa de mudança da receita depende da mudança do preço e da mudança da quantidade: $$R'(t)=p'(t)q(t)+p(t)q'(t)$$.`,
      },
      {
        id: 'chain',
        title: 'Raio, volume e tempo',
        instruction:
          'Selecione cadeia. O raio muda com o tempo, e o volume muda com o raio. A taxa final precisa atravessar essas duas relações.',
        widget: 'rulePlayground',
        validation: { type: 'ruleSelection', target: 'chain' },
        explanation: String.raw`A regra da cadeia acompanha uma mudança que acontece através de outra variável: $$\frac{dV}{dt}=\frac{dV}{dr}\cdot\frac{dr}{dt}$$.`,
      },
      {
        id: 'rules-summary',
        title: 'As regras são atalhos',
        instruction: 'Escolha a ideia comum às três regras.',
        widget: 'formulaMatch',
        options: [
          {
            id: 'b',
            text: 'Em qualquer expressão, basta derivar cada parte separadamente e manter as operações originais.',
            feedback:
              'Na regra do produto, cada parcela mantém um fator sem derivar. Derivar os dois fatores e multiplicá-los dá outra expressão.',
          },
          {
            id: 'a',
            text: 'Cada regra calcula a taxa de mudança de acordo com a estrutura da expressão.',
            feedback:
              'As regras não substituem a ideia de derivada; elas tornam o cálculo mais eficiente.',
          },
        ],
        retryHint: 'Pense na receita: o preço e a quantidade podem variar. A regra do produto calcula a taxa total a partir dessas contribuições, sem abandonar a ideia de taxa de mudança.',
        validation: { type: 'formulaMatch', correctAnswer: 'a' },
        explanation:
          'A fórmula geral continua sendo a base. As regras da potência, do produto e da cadeia são atalhos derivados dessa mesma ideia.',
      },
    ],
    summary: {
      title: 'O que você aprendeu',
      content:
        'As regras de derivação refletem diferentes estruturas de problemas: uma potência, um produto de quantidades ou uma cadeia de dependências.',
      keyTakeaway:
        'Antes de escolher uma regra, identifique como as variáveis estão relacionadas no problema.',
    },
  },
];
