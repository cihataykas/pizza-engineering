import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const text = ['Put', 'the', 'pizza', 'in', 'the']

while (text.length < 50) {
  // A chance for every word it knows: oven 0.78, box 0.14, fridge 0.05 …
  const chances = model.predict(text)

  const next = pickOne(chances) // mostly a likely one
  if (next === END) break

  text.push(next) // now the sentence is longer, so look again
}`

export const script = buildScript([
  chapter('The robot cook', 'Robot aşçı', [
    cue('open', 6.5,
      'Our new robot cook finishes your sentences. Put the pizza in the… oven!',
      'Yeni robot aşçımız cümleni tamamlıyor. Pizzayı hemen… fırına!'),
    cue('how', 6.5,
      'Nobody gave it this answer. So how does it know the next word?',
      'Bu cevabı ona kimse söylemedi. Peki sıradaki kelimeyi nereden biliyor?'),
  ]),
  chapter('What comes next?', 'Sırada ne var?', [
    cue('read', 7.5,
      'First it read millions of recipes. It learned which words often come next.',
      'Önce milyonlarca tarif okudu. Hangi kelimeden sonra ne gelir, öğrendi.'),
    cue('chance', 8,
      'Now it gives every word it knows a chance. Oven gets 78 percent, box only 14.',
      'Şimdi bildiği her kelimeye bir şans veriyor. Fırına yüzde 78, kutuya yalnızca 14.'),
    cue('pick', 7,
      'Then it picks one. Usually a likely word, but not every time.',
      'Sonra birini seçiyor. Çoğu zaman olası bir kelimeyi, ama her zaman değil.'),
    cue('again', 8,
      'Now the sentence is longer, so it does it all again. One word, then one more.',
      'Cümle artık daha uzun. Robot her şeyi baştan yapıyor. Bir kelime, sonra bir tane daha.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is an LLM, a large language model. Inside it are billions of numbers.',
      'Bunun adı LLM: large language model, yani büyük dil modeli. İçinde milyarlarca sayı var.'),
    cue('train', 8.5,
      'In training it guesses the next word again and again. Each mistake changes the numbers a little.',
      'Eğitimde durmadan sıradaki kelimeyi tahmin eder. Her hata, sayıları biraz değiştirir.'),
    cue('inside', 7.5,
      'So it does not look the answer up in a book. It works it out with those numbers.',
      'Yani cevabı bir kitapta aramaz. O sayılarla hesaplayarak bulur.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('likely', 8,
      'But likely is not the same as true. Most guests want a Margherita. Ada does not.',
      'Ama olası olan her zaman doğru değildir. Çoğu müşteri Margherita ister. Ada istemez.'),
    cue('taste', 7.5,
      'And a real cook has tasted a pizza. Our robot has only read about it.',
      'Gerçek aşçı pizzanın tadını bilir. Robotumuz ise pizzayı yalnızca okudu.'),
    cue('recap', 6.5,
      'LLM in one line: it guesses the next piece of text, again and again.',
      'Tek cümleyle LLM: metnin sıradaki parçasını tekrar tekrar tahmin eder.'),
  ]),
])
