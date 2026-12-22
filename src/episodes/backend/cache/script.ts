import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `let menu = cache.get('menu')

if (!menu) {
  menu = await database.loadMenu()
  cache.set('menu', menu, { seconds: 60 })
}

return menu`

export const script = buildScript([
  chapter('From scratch, every time', 'Her seferinde baştan', [
    cue('open', 6,
      'Today everyone wants the same thing: a slice of Napoli.',
      'Bugün herkes aynı şeyi istiyor: bir dilim Napoli.'),
    cue('slow', 8,
      'The cook makes a new pizza for each guest. Every guest waits 8 minutes.',
      'Aşçı her müşteri için yeni bir pizza yapıyor. Herkes 8 dakika bekliyor.'),
  ]),
  chapter('Keep a few ready', 'Birkaç dilimi hazır tut', [
    cue('case', 6,
      'But one pizza has many slices. Let us keep the rest warm on the counter.',
      'Oysa bir pizzadan çok dilim çıkar. Kalanları tezgâhta sıcak tutalım.'),
    cue('miss', 7,
      'The counter is empty at first, so the first guest still waits 8 minutes.',
      'Başta tezgâh boş. Bu yüzden ilk müşteri yine 8 dakika bekliyor.'),
    cue('hit', 7,
      'For the next guests a slice is ready. They take it and go.',
      'Sonrakiler için dilim hazır. Hemen alıp gidiyorlar.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is called a cache: a copy of something popular, kept close by.',
      'Bunun adı cache: çok istenen bir şeyin yakında tutulan kopyası.'),
    cue('words', 7,
      'If a slice is ready, that is a cache hit. If not, it is a cache miss.',
      'Dilim hazırsa buna cache hit denir. Hazır değilse cache miss.'),
    cue('stale', 8,
      'But slices get old. So each copy has a time limit, and then we make a new one.',
      'Ama dilimler bayatlar. Bu yüzden her kopyanın süresi vardır, sonra yenilenir.'),
    cue('code', 9,
      'In code: look in the cache first. If it is empty, do the slow work and keep a copy.',
      'Kodda önce cache’e bak. Boşsa yavaş işi yap ve bir kopyasını sakla.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('copies', 7,
      'A slice is gone once you eat it. One cached copy can serve a million people.',
      'Dilim yenince biter. Cache’teki tek kopya ise bir milyon kişiye yeter.'),
    cue('hard', 8,
      'The hard part is knowing when to refresh. If the price changes, the copy is wrong.',
      'Zor olan, ne zaman yenileyeceğini bilmektir. Fiyat değişirse kopya yanlış kalır.'),
    cue('recap', 6,
      'Cache in one line: do the slow work once, then reuse the result for a while.',
      'Tek cümleyle cache: yavaş işi bir kez yap, sonucunu bir süre kullan.'),
  ]),
])
