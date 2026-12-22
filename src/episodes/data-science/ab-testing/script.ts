import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// The same guest always gets the same menu
const menus = new Map()
function menuFor(guest) {
  if (!menus.has(guest)) menus.set(guest, Math.random() < 0.5 ? 'A' : 'B')
  return menus.get(guest)
}

// How often would luck alone make a gap at least this big?
// normalCdf comes from a statistics library
function pValue(a, b) {
  const both = (a.bought + b.bought) / (a.guests + b.guests)
  const error = Math.sqrt(both * (1 - both) * (1 / a.guests + 1 / b.guests))
  const z = (b.bought / b.guests - a.bought / a.guests) / error
  return 2 * (1 - normalCdf(Math.abs(z)))
}

pValue({ guests: 100, bought: 40 }, { guests: 100, bought: 52 }) // 0.09`

export const script = buildScript([
  chapter('Old menu, new menu', 'Eski menü, yeni menü', [
    cue('open', 6.5,
      'We have a new menu. Will more guests buy dessert than with the old one?',
      'Yeni bir menümüz var. Eskisinden daha çok tatlı sattırır mı?'),
    cue('weeks', 8,
      'Last week the old menu, this week the new one. Sales go up! But this week was also a holiday.',
      'Geçen hafta eski menü, bu hafta yenisi. Satışlar arttı! Ama bu hafta aynı zamanda bayramdı.'),
  ]),
  chapter('Flip a coin', 'Yazı tura atalım', [
    cue('coin', 7,
      'So we use both menus at the same time. For each guest, a coin decides: A or B.',
      'O zaman iki menüyü aynı anda kullanalım. Her müşteri için yazı tura atıyoruz: A mı, B mi?'),
    cue('result', 8.5,
      'After 200 guests we count. Menu A: 40 of 100 buy dessert. Menu B: 52 of 100.',
      '200 müşteriden sonra sayıyoruz. A menüsü: 100 kişiden 40’ı tatlı aldı. B menüsü: 52’si.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.2,
      'This is called A/B testing: two versions, at the same time, and chance picks the groups.',
      'Bunun adı A/B testing: aynı anda iki sürüm var, grupları şans belirler.'),
    cue('computer', 7.5,
      'Apps do it too. Half of the people see one button, half see another. Then we count taps.',
      'Uygulamalar da bunu yapar. Yarısı bir düğmeyi, yarısı ötekini görür. Sonra dokunuşlar sayılır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('small', 7,
      'Small groups fool you. With only 5 guests in each group, luck decides who wins.',
      'Küçük gruplar yanıltır. Her grupta yalnızca 5 kişi varsa kazananı şans belirler.'),
    cue('sure', 9.5,
      'Even 40 and 52 are not sure yet. If both menus were equal, luck alone would make such a gap about 9 times in 100.',
      '40 ve 52 bile henüz kesin değil. Menüler aynı olsaydı bile, şans 100 denemenin 9 kadarında böyle bir fark çıkarırdı.'),
    cue('more', 8,
      'So ask more guests. 400 and 520 out of 1,000 each? Luck alone almost never does that.',
      'O zaman daha çok kişiye soralım. 1.000’er kişide 400 ve 520 mi? Şans bunu neredeyse hiç yapamaz.'),
    cue('plan', 8,
      'Decide first what you count and how many guests you need. Do not stop early because it looks good.',
      'Neyi sayacağına ve kaç kişi gerektiğine baştan karar ver. Güzel görünüyor diye erken bitirme.'),
    cue('fair', 6.3,
      'And be fair to everyone. Never test something that could harm a guest.',
      'Herkese adil davran. Bir müşteriye zarar verebilecek bir şeyi asla deneme.'),
    cue('recap', 7,
      'A/B testing in one line: two versions, the same time, a coin, and enough people.',
      'Tek cümleyle A/B testing: iki sürüm, aynı zaman, yazı tura ve yeterince insan.'),
  ]),
])
