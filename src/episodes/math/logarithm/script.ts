import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// How many times can we halve?
function rounds(pizzas) {
  let count = 0
  while (pizzas > 1) {
    pizzas = Math.ceil(pizzas / 2)
    count++
  }
  return count
}
rounds(16) // 4, the same as Math.log2(16)
rounds(1000) // 10
rounds(1000000) // 20`

export const script = buildScript([
  chapter('The pizza contest', 'Pizza yarışması', [
    cue('open', 6.5,
      'A contest with 16 pizzas! Two meet each time, and only the better one stays.',
      '16 pizzalı bir yarışma! Her seferinde ikisi karşılaşıyor, yalnızca iyi olan kalıyor.'),
    cue('ask', 6,
      'How many rounds do we need for one winner? The hall must close at ten.',
      'Tek bir birinci için kaç tur gerekir? Salon saat onda kapanıyor.'),
  ]),
  chapter('Half go home', 'Yarısı eve gider', [
    cue('halve', 6.5,
      'After each round, half go home. 16, 8, 4, 2, and then the winner: four rounds.',
      'Her turdan sonra yarısı eve gidiyor. 16, 8, 4, 2 ve sonra birinci: dört tur.'),
    cue('plus', 7,
      'With 32 pizzas it is only one round more. Twice as many, and just one more step!',
      '32 pizzayla yalnızca bir tur daha gerekir. İki katı pizza, tek bir adım fazla!'),
    cue('million', 5.5,
      '1,000 pizzas need 10 rounds. And a million pizzas? Only 20.',
      '1.000 pizzaya 10 tur yeter. Peki bir milyon pizzaya? Yalnızca 20.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called a logarithm. It asks: how many times can I halve, until one is left?',
      'Buna logarithm denir. Şunu sorar: tek bir tane kalana kadar kaç kez yarıya bölebilirim?'),
    cue('write', 9,
      'It is doubling turned around. 2⁴ is 16, so log₂ 16 is 4. The small 2 stands for halving.',
      'İkiye katlamanın tersidir. 2⁴ 16 eder, demek ki log₂ 16, 4’tür. Küçük 2, yarıya bölmeyi anlatır.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'In a database index, each step keeps 1 part of 100. Three steps find one row in a million.',
      'Database index’inde her adım 100 parçadan 1’ini tutar. Üç adım, bir milyon satırdan birini bulur.'),
    cue('use2', 7.5,
      'On this chart each line is ten times the one below. So small and huge fit side by side.',
      'Bu grafikte her çizgi alttakinin on katıdır. Böylece küçük de dev de yan yana sığar.'),
    cue('use3', 7,
      'An earthquake app uses it too: one more on the scale means ten times larger shaking.',
      'Deprem uygulaması da kullanır: ölçekte 1 fazlası, on kat büyük sarsıntı demektir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('share', 8,
      'It only works if each step takes away the same share. One pizza each round? Then 16 need 15 rounds.',
      'Bu, her adım aynı oranı götürürse işler. Her turda tek pizza giderse 16 pizzaya 15 tur gerekir.'),
    cue('recap', 5,
      'Logarithm in one line: how many times can you halve it?',
      'Tek cümleyle logarithm: onu kaç kez yarıya bölebilirsin?'),
  ]),
])
