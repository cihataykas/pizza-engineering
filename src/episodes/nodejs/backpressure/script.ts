import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import { once } from 'node:events'

for await (const plate of waiter) {
  const roomLeft = sink.write(plate)

  // The buffer is full: wait until it is empty again
  if (!roomLeft) await once(sink, 'drain')
}
sink.end()`

export const script = buildScript([
  chapter('Too many plates', 'Çok fazla tabak', [
    cue('open', 7,
      'The waiter brings dirty plates, fast. The dishwasher washes them well, but slowly.',
      'Garson kirli tabakları hızla getiriyor. Bulaşıkçı iyi yıkıyor ama yavaş.'),
    cue('pile', 6.5,
      'The plates wait on a small table between them. It gets fuller and fuller.',
      'Tabaklar aradaki küçük masada bekliyor. Masa gittikçe doluyor.'),
    cue('fall', 5.5,
      'There is no room left. The next plates fall on the floor.',
      'Hiç yer kalmadı. Sonraki tabaklar yere düşüyor.'),
  ]),
  chapter('Wait, please', 'Biraz bekle', [
    cue('stop', 6.5,
      'Let us agree on a sign. When the table is full, the dishwasher shows: wait.',
      'Bir işaret belirleyelim. Masa dolunca bulaşıkçı şunu göstersin: bekle.'),
    cue('drain', 6,
      'The waiter stops. The dishwasher washes on, until the table is empty.',
      'Garson duruyor. Bulaşıkçı masa boşalana kadar yıkamaya devam ediyor.'),
    cue('go', 6,
      'Then the sign says: go. The plates come again, and nothing breaks.',
      'Sonra işaret “gel” diyor. Tabaklar yine geliyor ve hiçbir şey kırılmıyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6,
      'This is called backpressure: the slow side tells the fast side to wait.',
      'Bunun adı backpressure: yavaş taraf hızlı tarafa beklemesini söyler.'),
    cue('buffer', 7,
      'The small table is the buffer: a bit of memory between a fast and a slow stream.',
      'Küçük masa buffer’dır: hızlı ve yavaş iki stream arasında biraz bellek.'),
    cue('signs', 7,
      'In Node.js, write returns false when the buffer is full. Later, drain says: go on.',
      'Node.js’te buffer dolunca write, false döndürür. Sonra drain “devam et” der.'),
    cue('pipeline', 5,
      'If you join streams with pipeline, it does this for you.',
      'Stream’leri pipeline ile birleştirirsen bunu senin yerine o yapar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('ignore', 7,
      'Our table has an edge. If you ignore the sign, Node.js keeps piling up in memory.',
      'Bizim masanın bir kenarı var. İşarete uymazsan Node.js bellekte yığmaya devam eder.'),
    cue('recap', 6.5,
      'Backpressure in one line: the slow side decides when the fast side goes on.',
      'Tek cümleyle backpressure: hızlı tarafın ne zaman devam edeceğine yavaş taraf karar verir.'),
  ]),
])
