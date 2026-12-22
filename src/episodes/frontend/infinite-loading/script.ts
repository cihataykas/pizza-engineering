import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const observer = new IntersectionObserver(
  ([end]) => {
    if (end.isIntersecting && !loading && hasMore) {
      loadNextPage()
    }
  },
  { rootMargin: '300px' },
)

observer.observe(endOfList)`

export const TOTAL = 60
export const PAGE = 10

export const script = buildScript([
  chapter('A very long menu', 'Upuzun bir menü', [
    cue('open', 6,
      'This shop has 60 pizzas. A guest wants to look through them.',
      'Bu dükkânda 60 çeşit pizza var. Müşteri hepsine bakmak istiyor.'),
    cue('all', 7,
      'Bring all 60 cards at once? The guest waits long, and reads only 10.',
      '60 kartı birden getirelim mi? Müşteri çok bekliyor, ama yalnızca 10 tanesini okuyor.'),
    cue('pages', 7,
      'Or 10 at a time, with a button: next, next, next. That breaks the reading.',
      'Ya da 10’ar 10’ar, bir düğmeyle: sonraki, sonraki… Bu da okumayı bölüyor.'),
  ]),
  chapter('Watch how far they are', 'Nereye geldiğine bak', [
    cue('near', 8,
      'So let us watch the guest. When they come near the end, we bring the next 10.',
      'O zaman müşteriyi izleyelim. Sona yaklaşınca sıradaki 10 kartı getirelim.'),
    cue('smooth', 7,
      'The guest keeps reading. New cards arrive just in time.',
      'Müşteri okumaya devam ediyor. Yeni kartlar tam zamanında geliyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6,
      'This is called infinite loading. Many people also say infinite scroll.',
      'Buna infinite loading denir. Infinite scroll diyen de çoktur.'),
    cue('once', 8,
      'Ask only once. While the next 10 are on the way, do not ask for them again.',
      'Yalnızca bir kez iste. Sıradaki 10 kart yoldayken aynı şeyi bir daha isteme.'),
    cue('late', 7,
      'And if they are late, show that something is coming.',
      'Kartlar gecikirse, bir şeyin geldiğini göster.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('footer', 8,
      'A paper menu has a bottom. Here, the shop’s address keeps running away from the guest.',
      'Kâğıt menünün bir sonu vardır. Burada ise dükkânın adresi hep aşağı kaçıyor.'),
    cue('end', 7,
      'So give the list an end, and say it clearly: that was all 60.',
      'Bu yüzden listenin bir sonu olsun ve bunu açıkça söyle: hepsi bu, 60 pizza.'),
    cue('recap', 6,
      'Infinite loading in one line: bring more just before it is needed.',
      'Tek cümleyle infinite loading: gerekmeden hemen önce devamını getir.'),
  ]),
])
