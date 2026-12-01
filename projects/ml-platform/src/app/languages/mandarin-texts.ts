/**
 * The Mandarin reading collection — **original texts**, authored for VisuaLab.
 *
 * Nothing here is copied from another reading site. The editorial model was
 * inspired by Mandarin Bean (short, levelled readings with toggleable pinyin),
 * and the readings below were written for this project so they can be
 * corrected, extended and translated to pt-BR without asking anyone.
 *
 * Authoring format: `paragraphs` holds one string per paragraph, with
 * dictionary keys and punctuation separated by spaces — a word is written as
 * its key, `。` as its own token. The reader does not interpret the string —
 * `tokenizeMandarinText()` in `./mandarin-content.ts` resolves every key
 * against `./mandarin-words.ts` at module load, and
 * `./mandarin-content.spec.ts` fails the build on an unknown key.
 *
 * Keep readings short: `mandarin-content.spec.ts` rejects a paragraph over
 * `MAX_WORDS_PER_PARAGRAPH` words, so a text cannot silently grow into a wall
 * of text. The focus labels are the user-facing ones from `../language-catalog`.
 *
 * `id` is also the file name of the reading's two cover images
 * (`public/img/mandarin/<id>.webp` and `<id>-card.webp`) — renaming a text means
 * renaming its images. Nothing here points at them: see `mandarinCover()` in
 * `./mandarin-content.ts` and the cover section of `./README.md`.
 */
import type { MandarinTextSource } from './mandarin.types';

export const MANDARIN_TEXT_SOURCES: readonly MandarinTextSource[] = [
  {
    id: 'hsk1-meu-domingo',
    level: 1,
    focus: 'historias',
    title: 'Meu domingo',
    titleZh: '我的星期天',
    teaser: 'Frutas compradas, um livro lido, e a família em casa.',
    paragraphs: [
      '今天 是 星期天 。 我 很 高兴 。',
      '早上 七 点 ， 我 起床 了 。 我 的 爸爸 和 妈妈 也 起床 了 。',
      '我们 去 商店 买 水果 。 妈妈 买 了 三 个 苹果 。 我 买 了 两 个 。',
      '下午 ， 我 在 家 看 书 。 书 很 有意思 。',
      '晚上 九 点 ， 我 睡觉 。 我 爱 我 的 家 。',
    ],
    translation: [
      'Hoje é domingo. Estou muito contente.',
      'Às sete da manhã, eu me levantei. Meu pai e minha mãe também se levantaram.',
      'Fomos à loja comprar frutas. A mamãe comprou três maçãs. Eu comprei duas.',
      'À tarde, li um livro em casa. O livro é bem interessante.',
      'Às nove da noite eu durmo. Amo minha família.',
    ],
  },
  {
    id: 'hsk1-quem-e-wang-ming',
    level: 1,
    focus: 'humor',
    title: 'Quem é Wang Ming?',
    titleZh: '谁是王明？',
    teaser: 'Um nome, uma pergunta e uma resposta inesperada.',
    paragraphs: [
      '上课 了 。 老师 问 ： “ 谁 是 王明 ？ ”',
      '一 个 学生 站 起来 ， 说 ： “ 我 是 王明 。 ”',
      '老师 说 ： “ 好 ， 那 请 回答 这个 问题 ： 你 的 名字 是 什么 意思 ？ ”',
      '学生 想 了 想 ， 说 ： “ 我 不 知道 …… 可是 我 是 王明 。 ”',
      '大家 都 笑 了 。 老师 也 笑 了 ， 说 ： “ 好 ， 你 可以 坐下 了 。 ”',
    ],
    translation: [
      'A aula começou. A professora perguntou: “Quem é Wang Ming?”',
      'Um aluno se levantou e disse: “Sou eu, Wang Ming.”',
      'A professora disse: “Ótimo, então responda esta pergunta: o que significa o seu nome?”',
      'O aluno pensou um pouco e disse: “Eu não sei… mas eu sou o Wang Ming.”',
      'Todo mundo riu. A professora também riu e disse: “Está bem, pode se sentar.”',
    ],
  },
  {
    id: 'hsk2-mudanca',
    level: 2,
    focus: 'historias',
    title: 'Mudança',
    titleZh: '搬家',
    teaser: 'Uma cidade nova, nenhum amigo — e depois.',
    paragraphs: [
      '去年 ， 我 家 搬 到 了 一 个 新 城市 。',
      '新 家 不 大 ， 但是 很 干净 。',
      '刚 来 的 时候 ， 我 没有 朋友 。',
      '现在 ， 我 认识 了 很多 新 朋友 ， 他们 对 人 都 很 好 。',
      '我们 常常 一起 去 公园 ， 也 一起 吃饭 。',
    ],
    translation: [
      'No ano passado, minha família se mudou para uma cidade nova.',
      'A casa nova não é grande, mas é bem limpa.',
      'Quando cheguei, eu não tinha amigos.',
      'Agora conheci muitos amigos novos, e todos eles tratam as pessoas muito bem.',
      'Frequentemente vamos juntos ao parque e também comemos juntos.',
    ],
  },
  {
    id: 'hsk2-cha',
    level: 2,
    focus: 'cultura',
    title: 'O chá',
    titleZh: '茶',
    teaser: 'Uma bebida, um costume e um gesto de recepção.',
    paragraphs: [
      '中国 有 很多 茶 。 中国人 常常 喝 茶 。',
      '早上 ， 有的 人 喝 一 杯 茶 。 下午 ， 有的 人 和 朋友 一起 喝茶 。',
      '家 里 来 了 客人 ， 主人 会 给 客人 倒 一 杯 茶 。',
      '这 是 中国 的 习惯 。 茶 不 只是 饮料 ， 也 是 一 种 礼貌 和 热情 。',
    ],
    translation: [
      'A China tem muitos tipos de chá. Os chineses tomam chá com frequência.',
      'De manhã, algumas pessoas tomam uma xícara de chá. À tarde, algumas pessoas tomam chá com os amigos.',
      'Quando chega visita em casa, o anfitrião serve uma xícara de chá para o convidado.',
      'Este é um costume chinês. O chá não é só uma bebida: também é uma forma de cortesia e acolhimento.',
    ],
    note: 'Servir chá a quem chega é o gesto básico de recepção na China — não precisa de ocasião especial. É por isso que uma casa sempre tem chá, mesmo que ninguém beba todos os dias.',
  },
  {
    id: 'hsk3-chaves',
    level: 3,
    focus: 'humor',
    title: 'As chaves',
    titleZh: '钥匙',
    teaser: 'A pressa de sair de casa e um bolso que ninguém olhou.',
    paragraphs: [
      '早上 ， 小明 出门 的 时候 很 着急 ， 门 关上 了 ， 可是 钥匙 还 在 家 里 。',
      '他 没有 钥匙 ， 进 不 了 家 ， 只能 在 门口 等 妈妈 。',
      '他 给 妈妈 打电话 ： “ 妈妈 ， 我 进 不 了 家 ， 快 回来 ！ ”',
      '妈妈 回来 的 时候 ， 小明 把 手 伸进 口袋 ， 钥匙 就 在 口袋 里 ！',
      '妈妈 笑 了 ： “ 钥匙 一直 就 在 你 的 口袋 里 啊 ！ ” 小明 的 脸 红 了 。',
    ],
    translation: [
      'De manhã, quando o Xiaoming saiu de casa com pressa, a porta se fechou — mas a chave ficou dentro de casa.',
      'Ele não tinha a chave, não conseguia entrar em casa e só podia esperar a mãe na porta.',
      'Ele ligou para a mãe: “Mãe, não consigo entrar em casa, volta rápido!”',
      'Quando a mãe voltou, o Xiaoming pôs a mão no bolso — e a chave estava no bolso!',
      'A mãe riu: “A chave esteve no seu bolso o tempo todo!” O rosto do Xiaoming ficou vermelho.',
    ],
  },
  {
    id: 'hsk3-primeiro-jiaozi',
    level: 3,
    focus: 'historias',
    title: 'Primeira vez fazendo jiaozi',
    titleZh: '第一次包饺子',
    teaser: 'Pastéis tortos, uma lição de humildade e um cheiro bom.',
    paragraphs: [
      '第一次 去 中国 朋友 家 ， 她 教 我 做 饺子 。',
      '开始 的 时候 ， 我 包 的 饺子 又 大 又 丑 ， 大家 都 笑 了 。',
      '朋友 说 ： “ 没关系 ， 好吃 就 行 。 ”',
      '饺子 煮 好 了 ， 我们 一边 吃 一边 聊天 。',
      '那 天 的 饺子 不 好看 ， 但是 特别 香 。 我 也 学会 了 包 饺子 。',
    ],
    translation: [
      'Na primeira vez que fui à casa de uma amiga chinesa, ela me ensinou a fazer jiaozi.',
      'No começo, os jiaozi que eu moldava eram grandes e feios, e todos riram.',
      'A amiga disse: “Não tem problema; se estiver gostoso, está ótimo.”',
      'Quando os jiaozi ficaram prontos, comemos enquanto conversávamos.',
      'Os jiaozi daquele dia não eram bonitos, mas eram muito perfumados. E eu também aprendi a fazer jiaozi.',
    ],
  },
  {
    id: 'hsk4-trem-perdido',
    level: 4,
    focus: 'historias',
    title: 'O trem que perdi',
    titleZh: '错过的那班车',
    teaser: 'Meia hora de atraso e um reencontro de dez anos.',
    paragraphs: [
      '那 天 下班 以后 ， 我 着急 地 赶 去 火车站 。',
      '路上 堵车 ， 我 到 车站 的 时候 ， 火车 已经 开走 了 。',
      '我 很 难过 ， 只好 买 下一班 车 的 票 。',
      '在 等 车 的 时候 ， 我 遇见 了 一位 老 同学 。 我们 十年 没 见 了 。',
      '我们 聊 了 很久 ， 后来 成 了 很 好 的 朋友 。',
      '有时候 ， 错过 一班 车 ， 也 可能 是 遇见 一 个 人 的 开始 。',
    ],
    translation: [
      'Naquele dia, depois do trabalho, corri com pressa até a estação de trem.',
      'Houve engarrafamento na rua; quando cheguei à estação, o trem já tinha partido.',
      'Fiquei triste e não tive escolha a não ser comprar a passagem do próximo trem.',
      'Enquanto esperava, encontrei um velho colega de classe. Fazia dez anos que não nos víamos.',
      'Conversamos muito tempo e depois nos tornamos grandes amigos.',
      'Às vezes, perder um trem também pode ser o começo de um encontro.',
    ],
  },
  {
    id: 'hsk4-agua-quente',
    level: 4,
    focus: 'cultura',
    title: 'Por que água quente?',
    titleZh: '为什么喝热水',
    teaser: 'O copo de água quente no restaurante tem uma história.',
    paragraphs: [
      '到 了 中国 ， 很多 外国人 会 发现 ： 餐厅 里 常常 有 热水 ， 但是 没有 冰水 。',
      '这 是 为什么 呢 ？ 原来 ， 中国人 觉得 喝 热水 对 身体 好 ， 尤其 是 冬天 。',
      '这个 习惯 和 中医 有关 ， 也 和 从前 的 生活 条件 有关 。',
      '从前 ， 水 不 太 干净 ， 烧开 以后 再 喝 比较 安全 。',
      '慢慢 地 ， 喝 热水 就 成 了 很多 人 的 生活 习惯 。',
      '现在 ， 很多 年轻人 也 爱 喝 热水 ， 尤其 是 生病 或者 累 的 时候 。',
    ],
    translation: [
      'Ao chegar à China, muitos estrangeiros percebem: nos restaurantes costuma haver água quente, mas não água com gelo.',
      'Por que será? Acontece que os chineses acham que beber água quente faz bem à saúde, especialmente no inverno.',
      'Esse costume tem a ver com a medicina tradicional chinesa e também com as condições de vida de antigamente.',
      'Antigamente a água não era muito limpa; fervê-la antes de beber era mais seguro.',
      'Aos poucos, beber água quente virou hábito de muita gente.',
      'Hoje, muitos jovens também gostam de água quente, especialmente quando estão doentes ou cansados.',
    ],
    note: 'A água quente na mesa não é exotismo: é história de saúde pública (ferver era o jeito de tornar a água segura), de medicina tradicional (o corpo “frio” pede bebida quente) e de hábito doméstico ao mesmo tempo.',
  },
  {
    id: 'hsk5-duas-noticias',
    level: 5,
    focus: 'humor',
    title: 'Uma boa e uma má notícia',
    titleZh: '好消息和坏消息',
    teaser: 'Sexta-feira, fim de expediente, e um plano que ainda não começou.',
    paragraphs: [
      '星期五 下午 ， 办公室 里 的 人 都 在 等 下班 。',
      '老板 突然 说 ： “ 大家 辛苦 一下 ， 这个 方案 下个 星期一 要 交 。 ”',
      '没 人 说话 。 只有 小李 站 起来 说 ： “ 老板 ， 我 有 一 个 好消息 和 一 个 坏消息 。 ”',
      '老板 问 ： “ 先 说 好消息 。 ”',
      '小李 说 ： “ 我们 下个 星期一 一定 能 交 。 ” 大家 都 放心 了 。',
      '老板 又 问 ： “ 那 坏消息 呢 ？ ” 小李 说 ： “ 这个 方案 ， 我们 还 没 开始 做 。 ”',
      '老板 愣 了 一下 ， 也 笑 了 ： “ 那 我 说 一 个 好消息 ： 你们 今天 就 开始 吧 。 ”',
    ],
    translation: [
      'Na tarde de sexta-feira, todo mundo no escritório esperava o fim do expediente.',
      'De repente o chefe disse: “Pessoal, um esforço: este plano tem de ser entregue na próxima segunda-feira.”',
      'Ninguém falou nada. Só o Xiao Li se levantou e disse: “Chefe, tenho uma boa e uma má notícia.”',
      'O chefe perguntou: “Fale primeiro a boa notícia.”',
      'O Xiao Li disse: “Na próxima segunda-feira com certeza conseguimos entregar.” Todos ficaram tranquilos.',
      'O chefe perguntou de novo: “E a má notícia?” O Xiao Li disse: “Este plano, nós ainda não começamos a fazer.”',
      'O chefe ficou parado por um instante e também riu: “Então eu digo uma boa notícia: vocês começam hoje mesmo.”',
    ],
  },
  {
    id: 'hsk5-vermelho-do-ano-novo',
    level: 5,
    focus: 'cultura',
    title: 'O vermelho do Ano Novo',
    titleZh: '春节的红色',
    teaser: 'Por que tudo fica vermelho quando o ano vira.',
    paragraphs: [
      '春节 是 中国 最 重要 的 节日 ， 也 是 最 热闹 的 节日 。',
      '节前 ， 人们 会 把 家 打扫 干净 ， 还 会 买 很多 红色 的 小 东西 ： 红色 的 对联 、 红色 的 灯笼 、 红色 的 衣服 。',
      '在 春节 ， 红色 不 只是 好看 。 中国人 认为 红色 代表 好运 和 高兴 。',
      '除夕 晚上 ， 一家人 一起 吃 年夜饭 。 很多 人 不管 离家 多远 ， 都 会 回家 。',
      '第二天 ， 孩子 们 会 给 长辈 拜年 ， 长辈 会 给 孩子 红包 。',
      '春节 的 红色 ， 其实 是 一句 简单 的 祝福 ： 希望 新 的 一年 ， 大家 平安 、 顺利 。',
    ],
    translation: [
      'A Festa da Primavera é o festival mais importante da China e também o mais animado.',
      'Antes do festival, as pessoas limpam a casa e compram muitas coisinhas vermelhas: dísticos vermelhos, lanternas vermelhas e roupas vermelhas.',
      'No Ano Novo, o vermelho não é só bonito. Os chineses consideram que o vermelho representa boa sorte e alegria.',
      'Na véspera, a família janta junta a ceia de Ano Novo. Muitas pessoas, não importa o quão longe estejam de casa, voltam para casa.',
      'No dia seguinte, as crianças visitam os mais velhos para os cumprimentos de Ano Novo, e os mais velhos dão envelopes vermelhos às crianças.',
      'O vermelho do Ano Novo é, na verdade, um voto simples: que no novo ano todos estejam em segurança e que tudo corra bem.',
    ],
    note: 'Na tradição chinesa o vermelho não é cor de alerta nem de paixão: é cor de proteção e de vida nova. Por isso aparece nos dísticos, nas lanternas e nos envelopes com dinheiro que as crianças recebem.',
  },
  {
    id: 'hsk1-gato-no-computador',
    level: 1,
    focus: 'humor',
    title: 'O gato no computador',
    titleZh: '电脑上的猫',
    teaser: 'Muito trabalho para fazer e um amigo que quer atenção.',
    paragraphs: [
      '今天 下午 ， 我 在 家 工作 。 电脑 在 桌子 上 。',
      '我 的 猫 来 了 。 它 看 了 看 我 ， 又 看 了 看 电脑 。',
      '它 坐 在 电脑 上 ， 不 想 走 。',
      '我 说 ： “ 小 猫 ， 我 要 工作 ， 请 坐 在 下面 。 ”',
      '猫 叫 了 一 声 ， 闭上 眼睛 睡觉 了 。 我 只能 喝 茶 。',
    ],
    translation: [
      'Hoje à tarde, estou trabalhando em casa. O computador está na mesa.',
      'O meu gato chegou. Ele olhou para mim e depois olhou para o computador.',
      'Ele se sentou em cima do computador e não quis sair.',
      'Eu disse: “Gatinho, preciso trabalhar; por favor, sente-se embaixo.”',
      'O gato miou uma vez, fechou os olhos e dormiu. Só me restou tomar um chá.',
    ],
  },
  {
    id: 'hsk1-xicara-de-cafe',
    level: 1,
    focus: 'historias',
    title: 'Uma xícara de café',
    titleZh: '一杯咖啡',
    teaser: 'Uma cafeteria nova perto da escola e uma palavra aprendida.',
    paragraphs: [
      '学校 后面 有 一 个 小 咖啡馆 。',
      '我 走 进去 ， 看见 一 个 中国 朋友 。',
      '我 问 她 ： “ 咖啡 好喝 吗 ？ ” 她 说 ： “ 很 好喝 ， 不 贵 。 ”',
      '我 对 服务员 说 ： “ 你好 ， 我 要 一 杯 热 咖啡 ， 谢谢 。 ”',
      '这 是 我 第一次 用 汉语 买 东西 。 我 很 开心 。',
    ],
    translation: [
      'Atrás da escola há uma pequena cafeteria.',
      'Eu entrei e vi uma amiga chinesa.',
      'Perguntei a ela: “O café é bom?” Ela respondeu: “Muito bom, e não é caro.”',
      'Eu disse ao atendente: “Olá, quero uma xícara de café quente, obrigado.”',
      'Foi a primeira vez que usei chinês para comprar algo. Fiquei muito feliz.',
    ],
  },
  {
    id: 'hsk2-numeros-e-sorte',
    level: 2,
    focus: 'cultura',
    title: 'Números e sorte',
    titleZh: '数字与运气',
    teaser: 'Por que o oito é tão desejado e o quatro é evitado.',
    paragraphs: [
      '在 中国 ， 很多 人 选 手机 号码 或者 车牌号 的 时候 ， 喜欢 挑 带 八 的 号码 。',
      '因为 “ 八 ” 的 发音 听起来 很 像 “ 发财 ” 的 “ 发 ” 。',
      '大家 觉得 八 能 带来 好运 和 成功 。',
      '相反 ， 很多 人 不 喜欢 数字 四 ， 因为 四 的 读音 和 “ 死 ” 很 像 。',
      '在 一些 医院 和 宾馆 里 ， 你 甚至 找 不 到 四 楼 。',
    ],
    translation: [
      'Na China, muita gente, na hora de escolher número de celular ou placa de carro, prefere os que têm o oito.',
      'Porque a pronúncia de “oito” (bā) soa muito parecida com o “fā” de “fācái” (enriquecer).',
      'Todos acham que o oito pode trazer boa sorte e sucesso.',
      'Ao contrário, muita gente não gosta do número quatro, porque “quatro” (sì) soa parecido com “morrer” (sǐ).',
      'Em alguns hospitais e hotéis, você nem consegue encontrar o quarto andar.',
    ],
    note: 'O jogo de homofonia (palavras com sons quase idênticos) é um pilar da cultura chinesa. Da mesma forma que o peixe (yú) no Ano Novo simboliza sobra e fartura (yú), números com sons auspiciosos são disputados — e chegam a valer pequenas fortunas.',
  },
  {
    id: 'hsk2-guarda-chuva',
    level: 2,
    focus: 'historias',
    title: 'O guarda-chuva',
    titleZh: '雨伞',
    teaser: 'Chuva lá fora, nenhum guarda-chuva e um colega que aparece.',
    paragraphs: [
      '下午 开始 下 雨 了 ， 天气 很 冷 。',
      '我 在 图书馆 看 书 ， 准备 回家 的 时候 ， 发现 自己 没有 带 伞 。',
      '我 站 在 门口 等 雨 停 ， 可是 雨 越 下 越 大 。',
      '这个 时候 ， 同学 王明 走 了 过来 ， 把 一把 伞 递 给 我 。',
      '他 说 ： “ 我 还 有 一把 伞 ， 你 拿 去 用 吧 。 ” 走 在 雨 里 ， 我 觉得 很 温暖 。',
    ],
    translation: [
      'À tarde começou a chover e o tempo ficou bem frio.',
      'Eu estava lendo na biblioteca; quando me preparei para voltar para casa, percebi que não tinha trazido guarda-chuva.',
      'Fiquei na porta esperando a chuva parar, mas ela só aumentava.',
      'Nesse momento, meu colega Wang Ming se aproximou e me entregou um guarda-chuva.',
      'Ele disse: “Eu ainda tenho outro guarda-chuva, pegue este para usar.” Caminhando na chuva, senti um calor no coração.',
    ],
  },
  {
    id: 'hsk3-cardapio-dificil',
    level: 3,
    focus: 'humor',
    title: 'O prato recomendado',
    titleZh: '招牌菜',
    teaser: 'Um menu longo demais e a confiança cega no garçom.',
    paragraphs: [
      '昨天 晚上 ， 我 和 朋友 去 了 一家 新 开 的 饭馆 。',
      '菜单 很 厚 ， 上面 有 几百 道 菜 ， 我们 看 了 半天 也 不 知道 吃 什么 。',
      '服务员 走 过来 ， 热情 地 问 ： “ 两位 想 吃 什么 ？ 要不要 尝尝 我们 的 招牌 菜 ？ ”',
      '朋友 马上 问 ： “ 你们 的 招牌 菜 有 什么 特色 ？ ”',
      '服务员 认真 地 说 ： “ 特色 就 是 做 得 最 快 ， 师傅 马上 就 能 下班 。 ”',
      '我们 愣 了 一秒 ， 最后 要 了 两 碗 面条 。',
    ],
    translation: [
      'Ontem à noite, fui com um amigo a um restaurante recém-inaugurado.',
      'O cardápio era grosso, com centenas de pratos; olhamos por um bom tempo sem saber o que comer.',
      'O garçom se aproximou e perguntou com entusiasmo: “O que vocês querem comer? Gostariam de provar o nosso prato da casa?”',
      'Meu amigo perguntou logo: “Qual é o diferencial do prato da casa de vocês?”',
      'O garçom respondeu com toda a seriedade: “O diferencial é ser o que fica pronto mais rápido; aí o cozinheiro já pode ir embora.”',
      'Ficamos sem reação por um segundo e, no fim, pedimos duas tigelas de macarrão.',
    ],
  },
  {
    id: 'hsk3-danca-da-praca',
    level: 3,
    focus: 'cultura',
    title: 'A dança da praça',
    titleZh: '广场舞',
    teaser: 'Música alta ao cair da tarde e senhoras cheias de energia.',
    paragraphs: [
      '傍晚 七 点 左右 ， 中国 许多 城市 的 公园 和 广场 都 会 响起 欢快 的 音乐 。',
      '很多 退休 的 阿姨 和 叔叔 聚 在 一起 ， 排成 整齐 的 队伍 跳舞 。',
      '这 种 活动 叫作 “ 广场舞 ” 。 它 不仅 能 锻炼 身体 ， 还 能 和 邻居 聊天 交流 。',
      '年轻人 下班 路过 ， 常常 会 停下来 看 一会儿 ， 感受 那 种 热闹 的 气氛 。',
      '生活 不管 多 忙 ， 广场 上 的 人们 总 能 找到 属于 自己 的 快乐 。',
    ],
    translation: [
      'Por volta das sete da noite, parques e praças de muitas cidades chinesas começam a tocar música animada.',
      'Muitas senhoras e senhores aposentados se reúnem, formam filas organizadas e dançam.',
      'Essa atividade é chamada de “guangchangwu” (dança da praça). Ela não serve só para exercitar o corpo, mas também para conversar e conviver com os vizinhos.',
      'Os jovens que passam por ali voltando do trabalho costumam parar um instante para olhar e sentir esse clima animado.',
      'Por mais corrida que seja a rotina, as pessoas na praça sempre encontram a alegria que é só delas.',
    ],
    note: 'O Guangchangwu (广场舞) é um fenômeno social urbano na China contemporânea. Longe de ser apenas ginástica para a terceira idade, é a principal forma de combate ao isolamento após a aposentadoria e transforma qualquer espaço público aberto em uma sala de estar comunitária.',
  },
  {
    id: 'hsk4-livro-antigo',
    level: 4,
    focus: 'historias',
    title: 'O cartão-postal no livro usado',
    titleZh: '旧书里的明信片',
    teaser: 'Um sebo de esquina e uma mensagem esquecida há vinte anos.',
    paragraphs: [
      '周末 ， 我 喜欢 逛 街角 的 旧 书店 。 那里 的 书 虽然 旧 ， 却 有 一 种 特别 的 香气 。',
      '上周六 ， 我 买 了 一 本 二十 年 前 出版 的 小说 。',
      '回家 翻开 书页 ， 里面 竟然 夹 着 一 张 手写 的 明信片 ， 上面 写 着 ： “ 祝 你 考上 理想 的 大学 。 ”',
      '字迹 已经 有点 褪色 ， 但 那 份 鼓励 和 温暖 依然 清楚 地 留 在 纸 上 。',
      '我 不 知道 这 张 卡片 属于 谁 ， 但 读 到 那 句 话 的 时候 ， 我 很 感动 。',
      '我 仿佛 和 过去 的 某 个 人 产生 了 奇妙 的 联系 。',
    ],
    translation: [
      'Nos fins de semana, gosto de garimpar no sebo da esquina. Embora os livros sejam velhos, eles têm um aroma especial.',
      'No sábado passado, comprei um romance publicado há vinte anos.',
      'Em casa, ao folhear as páginas, descobri, para minha surpresa, um cartão-postal escrito à mão: “Que você entre na universidade dos seus sonhos.”',
      'A caligrafia já estava meio desbotada, mas o incentivo e o carinho continuavam nítidos no papel.',
      'Não sei a quem o cartão pertencia, mas, ao ler aquelas palavras, fiquei emocionado.',
      'Sinto como se tivesse criado uma ligação mágica com alguém do passado.',
    ],
  },
  // ---------- Expressões · HSK 3 · 成语 — 守株待兔 ----------
  // A leitura de expressão é um sanduíche: o primeiro movimento conta a fábula
  // com os caracteres do 成语 como palavras normais (农夫, 兔子, 树桩), e o
  // segundo encena a mesma situação hoje, onde a expressão aparece **inteira, em
  // bloco**, na boca de alguém. O leitor reconstrói a imagem antes de receber o
  // nome — o mesmo "explorar antes de nomear" das lições de exatas. A regra está
  // em "Expressões" no `./README.md`.
  {
    id: 'hsk3-toco-e-o-coelho',
    level: 3,
    focus: 'expressoes',
    title: 'O toco e o coelho',
    titleZh: '守株待兔',
    teaser: 'Um coelho bateu no toco por acaso — e o agricultor largou o trabalho.',
    paragraphs: [
      '从前 ， 有 一 个 农夫 。 他 每天 在 田 里 种地 。',
      '有一天 ， 一只 兔子 跑 过来 ， 撞 在 树桩 上 ， 死 了 。',
      '农夫 看见 了 ， 他 很 高兴 。 他 不 再 种地 了 。 他 每天 坐 在 树桩 旁边 等 。',
      '故事 很 老 。 但是 这样 的 人 今天 也 有 。',
      '小王 是 我 的 同事 。 上个月 他 做 了 一 个 广告 ， 公司 很 满意 。 网上 很多 人 看 这个 广告 。',
      '现在 他 每天 坐 在 电脑 前面 等 。 他 说 ： “ 我 要 再 做 一 个 一样 的 广告 。 ”',
      '我 说 ： “ 小王 ， 你 在 守株待兔 。 好 的 广告 不 会 自己 跑 过来 。 ” 他 笑 了 ， 关 上 电脑 ， 做 新 的 广告 去 了 。',
    ],
    translation: [
      'Antigamente havia um agricultor. Todos os dias ele trabalhava na lavoura.',
      'Um dia, um coelho veio correndo, bateu no toco de uma árvore e morreu.',
      'O agricultor viu e ficou muito contente. Não trabalhou mais na lavoura. Todos os dias ficava sentado ao lado do toco, esperando.',
      'A história é velha. Mas hoje também existem pessoas assim.',
      'O Xiao Wang é meu colega de trabalho. No mês passado ele fez um anúncio e a empresa ficou muito satisfeita. Muita gente viu esse anúncio na internet.',
      'Agora ele passa o dia sentado na frente do computador, esperando. Ele diz: “Vou fazer outro anúncio igual.”',
      'Eu digo: “Xiao Wang, você está esperando o coelho bater no toco. Um bom anúncio não vem correndo até você sozinho.” Ele riu, desligou o computador e foi fazer um anúncio novo.',
    ],
    literal:
      '守 = vigiar, guardar · 株 = toco de árvore · 待 = esperar · 兔 = coelho. Ao pé da letra: “ficar de vigia no toco, à espera do coelho”.',
    note: 'O 成语 vem de uma fábula do 韩非子 (século III a.C.): um lavrador do reino de 宋 viu um coelho morrer ao bater num toco, largou a lavoura para esperar que aquilo se repetisse, e virou motivo de riso. O ponto que a tradução “esperar sentado” perde é este: ele não foi preguiçoso — ele tratou uma sorte única como se fosse um método. Por isso 守株待兔 não elogia a paciência, critica quem trocou o trabalho pela esperança de repetir um acerto casual. Dito a um colega, é um puxão de orelha leve.',
  },
  // ---------- Expressões · HSK 3 · 成语 — 画蛇添足 ----------
  // A ponte do parágrafo 5 repete a do 守株待兔 de propósito: a mesma frase ("a
  // história é velha, mas hoje também existem pessoas assim") vira uma dobradiça
  // que o leitor reconhece de uma leitura para a outra, e o vocabulário volta.
  {
    id: 'hsk3-cobra-e-os-pes',
    level: 3,
    focus: 'expressoes',
    title: 'Os pés da cobra',
    titleZh: '画蛇添足',
    teaser: 'Uma jarra de vinho, um desenho de cobra e dois pés a mais.',
    paragraphs: [
      '从前 ， 有 几 个 人 一起 喝 酒 。 可是 只有 一 壶 酒 。',
      '他们 说 ： “ 我们 比赛 画 蛇 。 谁 先 画 好 ， 这 壶 酒 就 是 谁 的 。 ”',
      '有 一 个 人 很 快 。 他 画 完 了 蛇 。 他 想 再 加 脚 。',
      '别人 也 画 完 了 。 他 拿 走 了 酒 ， 说 ： “ 蛇 没有 脚 ， 你 画 的 不 是 蛇 ！ ”',
      '故事 很 老 。 但是 这样 的 人 今天 也 有 。',
      '小王 上个月 做 了 一 个 报告 。 报告 已经 很 好 了 ， 老板 也 满意 。',
      '但是 他 又 加 了 很多 图 。 老板 说 ： “ 你 在 画蛇添足 。 ”',
      '小王 想 了 想 。 简单 的 报告 更 好 。 他 关 上 电脑 ， 回家 了 。',
    ],
    translation: [
      'Antigamente, algumas pessoas bebiam juntas. Mas havia só uma jarra de vinho.',
      'Disseram: “Vamos fazer uma competição de desenhar cobra. Quem terminar primeiro fica com esta jarra de vinho.”',
      'Uma pessoa era muito rápida. Ela terminou de desenhar a cobra e quis acrescentar pés.',
      'Outra pessoa também terminou o desenho. Pegou a jarra e disse: “Cobra não tem pé — o que você desenhou não é uma cobra!”',
      'A história é velha. Mas hoje também existem pessoas assim.',
      'No mês passado, o Xiao Wang fez um relatório. O relatório já estava muito bom e o chefe ficou satisfeito.',
      'Mas ele acrescentou um monte de gráficos. O chefe disse: “Você está desenhando pés na cobra.”',
      'O Xiao Wang pensou um pouco. Um relatório simples era melhor. Desligou o computador e foi para casa.',
    ],
    literal:
      '画 = desenhar · 蛇 = serpente · 添 = acrescentar · 足 = pés (forma literária; no dia a dia diz-se 脚). Ao pé da letra: “desenhar uma serpente e acrescentar-lhe pés”.',
    note: 'O 成语 vem do 战国策 (século III a.C.): um homem de 楚 deu uma jarra de vinho aos criados; era pouco para todos, então combinaram que quem terminasse primeiro o desenho de uma cobra beberia. O primeiro terminou e, para se exibir, acrescentou pés ao desenho — e outro tomou a jarra, dizendo que cobra não tem pés. O detalhe que “estragar por exagerar” não pega é este: o problema não é fazer mais, é fazer algo que não pertence à categoria — uma cobra com pés não é uma cobra melhor, não é uma cobra. Diz-se de trabalho, design e texto que já estavam prontos.',
  },
  // ---------- Expressões · HSK 4 · 成语 — 井底之蛙 ----------
  // A ponte aqui varia ("esta história também é velha") para não virar fórmula —
  // três leituras com a mesma dobradiça ensinariam a dobradiça, não a expressão.
  {
    id: 'hsk4-sapo-no-poco',
    level: 4,
    focus: 'expressoes',
    title: 'O sapo do poço',
    titleZh: '井底之蛙',
    teaser: 'Um sapo feliz no fundo do poço descobre que existe mar.',
    paragraphs: [
      '从前 ， 有 一只 青蛙 住 在 井 里 。',
      '它 觉得 自己 的 家 最 好 。 天 很 大 ， 水 也 很 多 。 井 就 是 世界 。',
      '有一天 ， 一只 乌龟 来 了 。 青蛙 请 乌龟 看 它 的 家 。',
      '乌龟 太 大 了 ， 进 不 去 。 乌龟 说 ： “ 你 见 过 海 吗 ？ ”',
      '“ 海 很 大 ， 井 很 小 。 ” 青蛙 不 说话 了 。 它 第一次 知道 ： 世界 很 大 。',
      '这个 故事 也 很 老 。 今天 也 有 这样 的 人 。',
      '小李 用 一 个 软件 工作 。 他 说 ： “ 这个 软件 最 好 ， 别的 都 不行 。 ”',
      '我 说 ： “ 你 是 井底之蛙 。 你 试 别的 软件 吗 ？ ” 他 试 了 一 天 ， 不 说话 了 。',
    ],
    translation: [
      'Antigamente, um sapo morava num poço.',
      'Ele achava a casa dele a melhor. O céu era grande e a água era muita. O poço era o mundo.',
      'Um dia apareceu uma tartaruga. O sapo convidou a tartaruga a conhecer a casa dele.',
      'A tartaruga era grande demais e não conseguiu entrar. A tartaruga disse: “Você já viu o mar?”',
      '“O mar é muito grande; o poço é pequeno.” O sapo ficou sem palavras. Pela primeira vez ele entendeu: o mundo é grande.',
      'Essa história também é velha. Hoje também existem pessoas assim.',
      'O Xiao Li trabalha com um único programa. Ele diz: “Este programa é o melhor; os outros não prestam.”',
      'Eu disse: “Você é o sapo do fundo do poço. Você já experimentou outros programas?” Ele experimentou por um dia e ficou sem palavras.',
    ],
    literal:
      '井 = poço · 底 = fundo · 之 = partícula literária (= “de”) · 蛙 = sapo. Ao pé da letra: “o sapo do fundo do poço”.',
    note: 'O 成语 vem do 庄子 (século IV a.C.): um sapo que vive num poço conta a uma tartaruga do mar como o poço dele é maravilhoso; a tartaruga não cabe na entrada e, ao falar do oceano, faz o sapo descobrir que ele tomava o próprio mundo pelo mundo. É um julgamento sobre o horizonte de alguém, então pode soar duro: na fala costuma vir amaciado com 有点 (“有点井底之蛙” — “um pouco sapo de poço”). E o 软件 deste texto é 軟件 no continente e 軟體 em Taiwan: a conversão 简/繁 é feita palavra a palavra e não dá conta dessa variação — ela cabe na nota, não no botão.',
  },
  // ---------- Expressões · HSK 2 · 谚语 — 活到老学到老 ----------
  // O primeiro 谚语, e o formato é outro: um provérbio é conselho que se diz, não
  // imagem que se mostra, então não há fábula nem ponte. A ordem é a de quem
  // aconselha — alguém travado (1–4), o mais velho diz a frase uma vez (5), e o
  // que a pessoa faz depois (6). O narrador é o próprio aprendiz que lê.
  {
    id: 'hsk2-huo-dao-lao',
    level: 2,
    focus: 'expressoes',
    title: 'Mais uma vez',
    titleZh: '活到老学到老',
    teaser: 'Um aprendiz desanimado, uma senhora no parque e uma frase que ela diz uma vez só.',
    paragraphs: [
      '我 学 汉语 一 年 了 ， 可是 我 还 说 不 好 。 “ 四 ” 和 “ 死 ” ， 我 常常 说 错 。',
      '那 天 ， 我 很 难过 。 我 一 个 人 去 公园 。',
      '公园 里 有 一位 奶奶 。 她 在 学 英语 ， 对 手机 说 ： “ 三克油 ！ 三克油 ！ ”',
      '她 问 我 ： “ 你 为什么 不 高兴 ？ ” 我 说 ： “ 我 说 四 ， 别人 听 成 死 。 ” 奶奶 笑 了 。',
      '奶奶 说 ： “ 我 七十 岁 了 ， 每天 说 错 。 活到老学到老 。 ”',
      '我 说 ： “ 四 。 ” 奶奶 说 ： “ 再 说 一 次 。 ” 我 又 说 了 一 次 。',
    ],
    translation: [
      'Faz um ano que estudo chinês, mas ainda não falo bem. “Quatro” (sì) e “morrer” (sǐ): eu sempre erro.',
      'Naquele dia, eu estava triste. Fui sozinho ao parque.',
      'No parque havia uma senhora. Ela estava estudando inglês e dizia ao celular: “Sān kè yóu! Sān kè yóu!”',
      'Ela me perguntou: “Por que você está desanimado?” Eu disse: “Eu digo ‘quatro’ e os outros ouvem ‘morrer’.” A vovó riu.',
      'A vovó disse: “Tenho setenta anos e erro todos os dias. Nunca é tarde para aprender.”',
      'Eu disse: “Sì.” A vovó disse: “Mais uma vez.” Eu disse mais uma vez.',
    ],
    literal:
      '活 = viver · 到 = até · 老 = velho · 学 = aprender. Ao pé da letra: “viver até ficar velho, aprender até ficar velho” — são duas metades paralelas, e a segunda repete a primeira.',
    note: 'Um 谚语 é um provérbio, e quem o diz costuma ser alguém mais velho: aqui a frase vale porque vem de uma senhora de setenta anos que também erra, e não de um professor. Ela não manda o narrador estudar mais; só mostra que errar não tem idade, e por isso a cena termina no recomeço, sem o erro corrigido. Duas coisas que a tradução não mostra. Primeiro, 奶奶 é a avó paterna, mas na rua se diz a qualquer senhora de idade, como um “vovó” carinhoso. Segundo, 三克油 é como muita gente escreve “thank you” em caracteres, e quer dizer, ao pé da letra, “três gramas de óleo”: é um jeito brincalhão de imitar o som, não uma palavra do chinês.',
  },
  // ---------- Humor · HSK 2 ----------
  // Piada estrutural: três parágrafos quase idênticos, e o leitor percebe o padrão
  // antes da piada chegar. A deflação é do próprio narrador, não de um terceiro.
  {
    id: 'hsk2-ultimo-bolo',
    level: 2,
    focus: 'humor',
    title: 'O último pedaço de bolo',
    titleZh: '最后一块蛋糕',
    teaser: 'Amanhã eu começo a dieta. Sempre amanhã.',
    paragraphs: [
      '星期一 ， 我 吃 蛋糕 。 我 说 ： “ 明天 开始 减肥 。 这 是 最后 一 块 。 ”',
      '星期二 ， 我 喝 奶茶 。 我 说 ： “ 明天 开始 减肥 。 这 是 最后 一 杯 。 ”',
      '星期三 ， 我 吃 火锅 。 我 说 ： “ 明天 开始 减肥 。 这 是 最后 一 次 。 ”',
      '星期五 ， 小雨 看 着 我 。 她 问 ： “ 你 不 是 说 明天 开始 吗 ？ ”',
      '我 想 了 想 ， 说 ： “ 是 ， 明天 。 ” 她 笑 了 。 我 也 笑 了 ， 说 ： “ 星期一 开始 。 ”',
    ],
    translation: [
      'Na segunda-feira, comi bolo. Disse: “Amanhã começo a dieta. Este é o último pedaço.”',
      'Na terça-feira, tomei chá com leite. Disse: “Amanhã começo a dieta. Este é o último copo.”',
      'Na quarta-feira, comi hotpot. Disse: “Amanhã começo a dieta. Esta é a última vez.”',
      'Na sexta-feira, a Xiaoyu ficou me olhando. Perguntou: “Você não disse que ia começar amanhã?”',
      'Pensei um pouco e disse: “Disse, sim. Amanhã.” Ela riu. Eu também ri e disse: “Começo na segunda.”',
    ],
  },
];
