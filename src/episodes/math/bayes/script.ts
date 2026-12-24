import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Before: what you knew. Then: how often the clue is there.
function bayes(before, clueIfSpam, clueIfGood) {
  const spam = before * clueIfSpam
  const good = (1 - before) * clueIfGood
  return spam / (spam + good)
}

// 10% is spam. "Free" is in 60% of spam and in 5% of good messages.
const afterFree = bayes(0.1, 0.6, 0.05) // about 0.57

// "Click here" is in 50% of spam and in 2% of good messages.
bayes(afterFree, 0.5, 0.02)             // about 0.97`

export const script = buildScript([
  chapter('Free pizza oven!', 'Bedava pizza fırını!', [
    cue('open', 6,
      'A message comes in: “A free oven for you!” Is that real, or spam?',
      'Bir mesaj geliyor: “Size bedava fırın!” Gerçek mi, spam mı?'),
    cue('sure', 6,
      'Spam loves the word “free”. So the owner wants to throw it away.',
      'Spam “bedava” kelimesine bayılır. Dükkân sahibi mesajı hemen atmak istiyor.'),
    cue('but', 5,
      'But good guests write “free” too: is the lemonade free?',
      'Ama iyi müşteriler de “bedava” yazıyor: Limonata bedava mı?'),
  ]),
  chapter('Count the old messages', 'Eski mesajları say', [
    cue('all', 6,
      'Let us look at 1,000 old messages. 100 were spam, 900 were good.',
      '1.000 eski mesaja bakalım. 100 tanesi spam, 900 tanesi iyi.'),
    cue('free', 6,
      '“Free” is in 60 of the spam messages, and in 45 of the good ones.',
      '“Bedava”, spam mesajların 60’ında, iyilerin 45’inde geçiyor.'),
    cue('ratio', 8,
      'So 105 messages say “free”, and 60 of them are spam. That is 57%, far from certain.',
      'Yani 105 mesajda “bedava” var ve 60’ı spam. Bu %57 eder, hiç de kesin değil.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is Bayes’ theorem. Start with what you knew, then let each clue change it.',
      'Bunun adı Bayes’ theorem. Bildiğinle başla, sonra her ipucu bunu değiştirsin.'),
    cue('write', 7,
      'It is written with P, for probability. The line in it means: if we already know this.',
      'P ile yazılır, P olasılık demektir. Ortadaki çizgi “bunu zaten biliyorsak” anlamına gelir.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7,
      'A simple spam filter does this word by word. Each word moves the number up or down.',
      'Basit bir spam filtresi bunu kelime kelime yapar. Her kelime sayıyı yukarı ya da aşağı iter.'),
    cue('use2', 7,
      'A bank weighs clues too: a new country, at night, a high price. Is it still you?',
      'Banka da ipuçlarını tartar: yeni bir ülke, gece yarısı, yüksek bir fiyat. Bu hâlâ sen misin?'),
    cue('use3', 7.5,
      'If a watch looks for a rare illness, most alarms are false. Almost everyone is healthy.',
      'Bir saat nadir bir hastalığı ararsa alarmların çoğu boşunadır. Çünkü neredeyse herkes sağlıklı.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('start', 7,
      'A wrong start number gives a wrong answer. And spammers learn: now they write “fr33”.',
      'Yanlış başlangıç sayısı yanlış cevap verir. Üstelik spam yazanlar öğrenir: Artık “b3dava” yazarlar.'),
    cue('recap', 6.5,
      'Bayes’ theorem in one line: start with what you knew, then weigh each clue.',
      'Tek cümleyle Bayes’ theorem: bildiğinle başla, sonra her ipucunu tart.'),
  ]),
])
