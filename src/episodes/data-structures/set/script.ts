import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const needed = new Set()

needed.add('cheese')
needed.add('basil')
needed.add('cheese') // already there, nothing changes

needed.size          // 2
needed.has('olives') // false

// Take out doubles
const visits = ['Ada', 'Leo', 'Ada', 'Mia', 'Leo']
const people = [...new Set(visits)] // ['Ada', 'Leo', 'Mia']`

export const script = buildScript([
  chapter('One list, many hands', 'Tek liste, çok kişi', [
    cue('open', 6.5,
      'Something is missing in the kitchen? Everyone writes it on the shopping list.',
      'Mutfakta bir şey mi bitti? Herkes alışveriş listesine yazıyor.'),
    cue('twice', 6,
      'The cook writes cheese. An hour later, the waiter writes cheese too.',
      'Aşçı peynir yazıyor. Bir saat sonra garson da peynir yazıyor.'),
    cue('waste', 5.5,
      'So the owner buys it twice. And the second cheese goes bad.',
      'Dükkân sahibi de iki tane alıyor. İkinci peynir bozuluyor.'),
  ]),
  chapter('A place for each', 'Her şeye bir yer', [
    cue('tray', 7,
      'Let us make a better list: a board where every topping has one place of its own.',
      'Daha iyi bir liste yapalım: her malzemenin kendine ait tek bir yeri olan bir tahta.'),
    cue('again', 6,
      'Cheese is already in. If someone brings it again, nothing changes.',
      'Peynir zaten içinde. Biri onu yeniden getirirse hiçbir şey değişmez.'),
    cue('ask', 6,
      'Are olives in there? We look at one place, not at the whole list. No.',
      'Zeytin var mı? Bütün listeye değil, tek bir yere bakıyoruz. Yok.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 5.5,
      'This is called a set. Each thing is in it once, or not at all.',
      'Bunun adı set. Her şey içinde ya bir kez vardır ya da hiç yoktur.'),
    cue('how', 8,
      'It is usually built like a hash map: the name tells the place. There is just no value with it.',
      'Çoğu zaman hash map gibi kurulur: yeri isim söyler. Yalnızca yanında bir value yoktur.'),
    cue('use', 7.5,
      'Programs use it to take out doubles. Five visits to a page, but only three different people.',
      'Programlar tekrarları onunla ayıklar. Sayfaya beş ziyaret var ama yalnızca üç farklı kişi.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('order', 8,
      'On paper you can write “three cheeses”, in order. A set does not count, and many keep no order.',
      'Kâğıttaki liste sıralıdır, “üç peynir” de diyebilir. Set saymaz, çoğu sıra da tutmaz.'),
    cue('recap', 6.5,
      'Set in one line: everything once, and a fast answer to “is it in there?”',
      'Tek cümleyle set: her şey bir kez ve “içinde var mı?” sorusuna hızlı cevap.'),
  ]),
])
