import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function change(amount, coins) {
  const given = []
  for (const coin of coins) { // from large to small
    while (amount >= coin) {
      given.push(coin)
      amount -= coin
    }
  }
  return given
}

change(18, [10, 5, 2, 1]) // [10, 5, 2, 1]
change(6, [4, 3, 1])      // [4, 1, 1], but 3 + 3 is better`

export const script = buildScript([
  chapter('18 in coins', '18 bozuk para', [
    cue('open', 6.5,
      'A guest gets 18 back. The waiter wants to give as few coins as possible.',
      'Müşteri 18 para üstü alacak. Garson olabildiğince az sayıda para vermek istiyor.'),
    cue('drawer', 7,
      'The drawer has coins of 10, 5, 2 and 1. There are 31 ways to make 18 with them.',
      'Çekmecede 10, 5, 2 ve 1’lik paralar var. Bunlarla 18 yapmanın 31 yolu var.'),
    cue('line', 5.5,
      'But the guests are waiting. Nobody has time to try all of that.',
      'Ama müşteriler bekliyor. Hepsini denemeye kimsenin vakti yok.'),
  ]),
  chapter('The largest coin first', 'Önce en büyük para', [
    cue('rule', 6.5,
      'So the waiter has a simple rule: always take the largest coin that still fits.',
      'Garsonun basit bir kuralı var: hep sığan en büyük parayı al.'),
    cue('go', 6.5,
      '10, then 5, then 2, then 1. Four coins, done! And here no way needs fewer.',
      '10, sonra 5, sonra 2, sonra 1. Dört para, bitti! Burada daha azıyla da olmaz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is a greedy algorithm. It takes what looks best right now and never takes it back.',
      'Bu bir greedy algorithm, yani açgözlü. O an en iyi görüneni alır ve bir daha geri vermez.'),
    cue('fair', 7.5,
      'At the fair, the coins are 1, 3 and 4. For 6, greedy takes a 4. Then a 1, and another 1.',
      'Panayırda paralar 1, 3 ve 4’lük. 6 için greedy önce 4 alır. Sonra 1, bir tane daha 1.'),
    cue('better', 7.5,
      'That is three coins. But 3 and 3 are only two! The best first step was not the largest.',
      'Üç para etti. Oysa 3 ile 3 yalnızca iki para! En iyi ilk adım en büyüğü değilmiş.'),
    cue('table', 7,
      'For some jobs it is always right. To fit most bookings, take the one that ends first.',
      'Bazı işlerde hep doğrudur. En çok rezervasyon için hep en erken biteni al.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('proof', 7.5,
      'Most real coins are made so that greedy works. For other jobs, someone must prove it first.',
      'Gerçek paraların çoğunda greedy doğru çalışır. Başka işlerde önce kanıtlamak gerekir.'),
    cue('recap', 6,
      'Greedy in one line: take the best piece now, and never look back.',
      'Tek cümleyle greedy: şimdi en iyisini al ve geriye bakma.'),
  ]),
])
