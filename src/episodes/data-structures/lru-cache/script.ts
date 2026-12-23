import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const jars = new Map() // a Map keeps things in the order they came in
const room = 3

function use(name) {
  const jar = jars.get(name) ?? fetchFromCellar(name)
  jars.delete(name)
  jars.set(name, jar) // now it is the newest

  if (jars.size > room) {
    const oldest = jars.keys().next().value
    jars.delete(oldest)
  }
  return jar
}`

export const script = buildScript([
  chapter('Room for three', 'Yalnızca üç yer', [
    cue('open', 7,
      'All our jars are down in the cellar. On the kitchen counter there is room for three.',
      'Bütün kavanozlar aşağıda, mahzende. Mutfak tezgâhında ise üç kavanozluk yer var.'),
    cue('stairs', 7,
      'A jar on the counter is quick. For any other jar, the waiter has to take the stairs.',
      'Tezgâhtaki kavanoz hemen elimizde. Ötekiler için garson merdivenden inmek zorunda.'),
    cue('full', 6.5,
      'Soon the cook will need tuna. But the counter is full. Which jar should go?',
      'Birazdan aşçıya ton balığı lazım olacak. Ama tezgâh dolu. Hangi kavanoz gitsin?'),
  ]),
  chapter('The longest unused one goes', 'En uzun süredir kullanılmayan gider', [
    cue('front', 7.5,
      'A jar that we use goes to the front. So the one at the back has been unused the longest.',
      'Kullandığımız kavanoz en öne geçiyor. Yani en arkadaki, en uzun süredir kullanılmayan.'),
    cue('out', 7.5,
      'Now we need tuna. The one at the back goes down to the cellar, and tuna comes to the front.',
      'Şimdi ton balığı lazım. En arkadaki mahzene iniyor, ton balığı en öne geliyor.'),
    cue('again', 5,
      'Olives again? They are still here. No stairs this time.',
      'Yine zeytin mi? Hâlâ burada. Bu sefer merdiven yok.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is an LRU cache. LRU stands for “least recently used”: not used for the longest time.',
      'Bunun adı LRU cache. LRU, “least recently used” demek: en uzun süredir kullanılmayan.'),
    cue('how', 8,
      'Two things work together. A hash map finds the jar at once. A doubly linked list keeps order.',
      'İki şey birlikte çalışır. Hash map kavanozu hemen bulur. Doubly linked list sırayı tutar.'),
    cue('links', 7,
      'In that list, each one knows its two neighbors. To move one, only a few links change.',
      'Bu listede herkes iki komşusunu bilir. Birini öne almak için yalnızca birkaç bağlantı değişir.'),
    cue('real', 7,
      'Browsers and databases use this, or something close to it, to keep things at hand.',
      'Tarayıcılar ve database’ler bir şeyleri el altında tutmak için bunu ya da benzerini kullanır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('fail', 7.5,
      'Once a month we taste every jar once. Then jars we hardly need push out the good ones.',
      'Ayda bir her kavanozun tadına bir kez bakıyoruz. O zaman pek lazım olmayanlar iyileri dışarı itiyor.'),
    cue('recap', 6.5,
      'LRU cache in one line: little room, and what was unused for longest has to go.',
      'Tek cümleyle LRU cache: yer az, en uzun süredir kullanılmayan gider.'),
  ]),
])
