import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Array: go straight to a number
const jars = ['olive', 'corn', 'basil', 'onion', 'tuna', 'salt']
jars[4]                    // 'tuna', at once
jars.splice(2, 0, 'chili') // four jars move over

// Linked list: every box knows the next one
const corn = { jar: 'corn', next: basil }
const chili = { jar: 'chili', next: basil }
corn.next = chili          // nobody else moves`

export const script = buildScript([
  chapter('Six jars', 'Altı kavanoz', [
    cue('open', 6.5,
      'We have six jars of toppings. How do we keep them so that we find them fast?',
      'Altı kavanoz malzememiz var. Çabuk bulmak için onları nasıl dizelim?'),
    cue('shelf', 8,
      'Way one: a shelf with numbers, starting at 0. Jar number 4? We go straight to it.',
      'Birinci yol: 0’dan başlayan numaralı bir raf. 4 numara mı? Doğrudan oraya gideriz.'),
    cue('push', 8.5,
      'But a new jar has to go in place 2. Now four jars must move over to make room.',
      'Ama 2 numaraya yeni bir kavanoz girecek. Yer açmak için dört kavanoz kayıyor.'),
  ]),
  chapter('A chain of boxes', 'Zincir gibi kutular', [
    cue('chain', 8.5,
      'Way two: boxes anywhere in the room. A note on each box tells where the next one is.',
      'İkinci yol: kutular odanın her yerinde. Her kutudaki not, sıradakinin yerini söylüyor.'),
    cue('insert', 7.5,
      'Adding a box is easy. We write two notes, and no other box has to move.',
      'Yeni kutu eklemek kolay. İki not yazıyoruz, başka hiçbir kutu kımıldamıyor.'),
    cue('walk', 8,
      'But where is number 4? We start at 0 and follow the notes. We open five boxes.',
      'Peki 4 numara nerede? 0’dan başlayıp notları izliyoruz. Tam beş kutu açıyoruz.'),
  ]),
  chapter('Their real names', 'Gerçek adları', [
    cue('name', 7.5,
      'The shelf with numbers is an array. The boxes with notes are a linked list.',
      'Numaralı rafın adı array. Notlu kutuların adı linked list.'),
    cue('memory', 8,
      'In a computer, an array sits side by side in memory. So any number is one jump away.',
      'Bilgisayarda array, bellekte yan yana durur. Her numara tek bir adım uzaktadır.'),
    cue('pointer', 8,
      'A linked list is spread out. Each item keeps the address of the next one: a pointer.',
      'Linked list ise dağınıktır. Her parça sıradakinin adresini tutar. Buna pointer denir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('limits', 9,
      'A computer reads neighbors together, in one go. So in real life, an array is often faster anyway.',
      'Bilgisayar komşuları tek seferde okur. Bu yüzden gerçekte array çoğu zaman yine daha hızlıdır.'),
    cue('recap', 8,
      'In one line: an array finds by number at once, a linked list adds without moving the rest.',
      'Tek cümleyle: array numarayla hemen bulur, linked list kimseyi kaydırmadan ekler.'),
  ]),
])
