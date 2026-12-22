import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const sameName = { napoli: 'Napoli', Napolli: 'Napoli' }
const seen = new Set()
const cleaned = [] // new slips, the originals stay as they are

for (const slip of slips) {
  if (seen.has(slip.id)) continue // a copy
  seen.add(slip.id)
  const pizza = sameName[slip.pizza] ?? slip.pizza
  cleaned.push({ ...slip, pizza })
}

// Do not correct strange numbers by yourself. Make a list and ask.
const askSomebody = cleaned.filter((slip) => slip.count > 50)
// null means "we do not know". It does not mean 0.
const unknown = cleaned.filter((slip) => slip.count === null)`

export const script = buildScript([
  chapter('A pile of slips', 'Bir yığın fiş', [
    cue('open', 7,
      'How many pizzas did we sell last month? The answer is in these order slips.',
      'Geçen ay kaç pizza sattık? Cevap bu sipariş fişlerinde.'),
    cue('count', 8,
      'We add them all up: 309 pizzas, from only eight slips? That cannot be right.',
      'Hepsini topluyoruz: 309 pizza. Hem de yalnızca sekiz fişle! Bu doğru olamaz.'),
  ]),
  chapter('One by one', 'Tek tek bakalım', [
    cue('twice', 7.5,
      'So we check them one by one. Slip number 2 is here twice. We take out the copy.',
      'Fişlere tek tek bakıyoruz. 2 numaralı fiş iki kez var. Kopyayı ayırıyoruz.'),
    cue('spelling', 7.5,
      'These three are the same pizza, but the name is written in three ways. We make it one.',
      'Bu üçü aynı pizza ama adı üç farklı yazılmış. Hepsini aynı şekilde yazıyoruz.'),
    cue('strange', 8,
      '300 pizzas on one slip? We do not guess. We ask the waiter, and it was only 3.',
      'Tek fişte 300 pizza mı? Tahmin etmiyoruz, garsona soruyoruz. Meğer 3 taneymiş.'),
    cue('missing', 8.5,
      'One number is unreadable, and one date is missing. We mark them as unknown. We never invent them.',
      'Bir sayı okunmuyor, bir tarih de eksik. “Bilinmiyor” diye işaretliyoruz. Asla uydurmuyoruz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called data cleaning. Now we count 11 pizzas, plus one slip we cannot read.',
      'Bunun adı data cleaning. Şimdi 11 pizza sayıyoruz. Bir fiş de okunmuyor.'),
    cue('log', 7.5,
      'We write down every change and keep the old slips. So anyone can check our work.',
      'Her değişikliği not ediyor, eski fişleri de saklıyoruz. İsteyen kontrol edebilir.'),
    cue('computer', 8,
      'A computer finds copies and gaps in millions of rows. But people decide what is a mistake.',
      'Bilgisayar milyonlarca satırda kopyaları ve boşlukları bulur. Neyin hata olduğuna insan karar verir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('party', 7,
      'A strange number is not always a mistake. Maybe there really was a huge party!',
      'Tuhaf bir sayı her zaman hata değildir. Belki gerçekten kocaman bir parti vardı!'),
    cue('work', 7.5,
      'And real data is far messier than eight slips. Cleaning it is often a big part of the job.',
      'Gerçek veriler sekiz fişten çok daha karışıktır. İşin büyük kısmı çoğu zaman temizliktir.'),
    cue('recap', 6.5,
      'Data cleaning in one line: look closely at your data before you trust it.',
      'Tek cümleyle data cleaning: veriye güvenmeden önce ona iyice bak.'),
  ]),
])
