import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function fewestCoins(amount, coins) {
  const best = [0] // best[a] = fewest coins for amount a

  for (let a = 1; a <= amount; a++) {
    const tries = coins
      .filter((coin) => coin <= a)
      .map((coin) => best[a - coin] + 1)
    best[a] = Math.min(...tries)
  }
  return best[amount]
}

fewestCoins(6, [1, 3, 4]) // 2`

export const script = buildScript([
  chapter('The same question again', 'Yine aynı soru', [
    cue('open', 7.5,
      'At the fair, there are only coins of 1, 3 and 4. We owe a guest 6. How few coins will do?',
      'Panayırda yalnızca 1, 3 ve 4’lük para var. Müşteriye 6 vereceğiz. En az kaç para yeter?'),
    cue('ask', 7,
      'If a 1 comes last, what is best for 5? If it is a 3, for 3? If it is a 4, for 2?',
      'Son para 1’se geriye 5 kalır: onun en iyisi kaç? 3’se 3 için, 4’se 2 için kaç?'),
    cue('tree', 7,
      'Every question asks new ones. That makes 24 questions, and we ask about 2 four times!',
      'Her soru yeni sorular doğuruyor. Toplam 24 soru. 2’yi tam dört kez soruyoruz!'),
  ]),
  chapter('A line in the notebook', 'Deftere bir satır', [
    cue('small', 7,
      'So we take a notebook and start small. 1 needs one coin, 2 needs two, 3 needs one.',
      'O zaman bir defter alıp küçükten başlıyoruz. 1 için bir para, 2 için iki, 3 için bir.'),
    cue('next', 7,
      'For 4 and 5 we try each coin and look up the rest. The best answer gets written down.',
      '4 ve 5 için her parayı deneyip kalanına defterden bakıyoruz. En iyi cevabı yazıyoruz.'),
    cue('six', 7,
      'For 6, a coin of 3 is best: one more than the answer for 3. That makes two coins.',
      '6 için en iyisi 3’lük para: 3’ün cevabından bir fazla. Yani iki para.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called dynamic programming: solve every small part once and keep the answer.',
      'Bunun adı dynamic programming: her küçük parçayı bir kez çöz ve cevabını sakla.'),
    cue('memo', 7.5,
      'You can also start at 6 and note each answer the first time. That is called memoization.',
      '6’dan başlayıp her cevabı ilk bulduğunda da yazabilirsin. Buna memoization denir.'),
    cue('grow', 9,
      'For 30, asking again and again makes 2,550,408 questions. The notebook needs 30 lines.',
      '30 için tekrar tekrar sorarsak 2.550.408 soru eder. Deftere ise 30 satır yeter.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('limits', 7.5,
      'A notebook takes up memory. And it only helps when the same small questions come back.',
      'Defter bellekte yer kaplar. Üstelik ancak aynı küçük sorular geri geliyorsa işe yarar.'),
    cue('recap', 7,
      'Dynamic programming in one line: answer each small question once, then build on it.',
      'Tek cümleyle dynamic programming: her küçük soruyu bir kez cevapla, üstüne kur.'),
  ]),
])
