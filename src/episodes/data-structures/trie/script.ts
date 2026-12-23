import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const trie = {}

function add(name) {
  let node = trie
  for (const letter of name) node = node[letter] ??= {}
  node.end = true // a whole name ends here
}

function fits(start) {
  let node = trie
  for (const letter of start) node = node?.[letter]
  return node !== undefined
}`

export const script = buildScript([
  chapter('One letter at a time', 'Harf harf', [
    cue('open', 6,
      'A guest looks for a pizza on the phone and types the first letter: M.',
      'Müşteri telefonda bir pizza arıyor ve ilk harfi yazıyor: M.'),
    cue('show', 7,
      'The phone should show at once which names fit, and again after every new letter.',
      'Telefon hangi isimlerin uyduğunu hemen göstermeli. Her yeni harften sonra yine.'),
    cue('slow', 7.5,
      'With four names, it can read the whole menu each time. With thousands, that takes too long.',
      'Dört isim varsa her seferinde bütün menüyü okuyabilir. Binlerce isimde bu çok uzun sürer.'),
  ]),
  chapter('A path of letters', 'Harflerden bir yol', [
    cue('share', 7.5,
      'Look: Margherita and Marinara both begin with M, A, R. We lay down that part only once.',
      'Bak: Margherita da Marinara da M, A, R ile başlıyor. O kısmı yalnızca bir kez diziyoruz.'),
    cue('split', 6.5,
      'So every name becomes a path. Where names differ, the path splits.',
      'Böylece her isim bir yol oluyor. İsimler nerede ayrılıyorsa yol da orada ayrılıyor.'),
    cue('type', 7,
      'Type M: one step, three names fit. Then A and R: two more steps, two names fit.',
      'M yaz: bir adım, üç isim uyuyor. Sonra A ve R: iki adım daha, iki isim uyuyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'This is called a trie: a tree in which every step is a letter. Most people say it like “try”.',
      'Bunun adı trie: her adımı bir harf olan bir ağaç. Çoğu kişi “tray” diye okur.'),
    cue('steps', 7,
      'You take one step per letter that you typed. It does not matter how long the menu is.',
      'Yazdığın her harf için bir adım atarsın. Menünün ne kadar uzun olduğu fark etmez.'),
    cue('end', 7,
      'A mark means: a name ends here. MAR has no mark. It is a beginning, not a name.',
      'İşaret, burada bir isim biter demek. MAR’da işaret yok. O bir başlangıç, isim değil.'),
    cue('use', 6.5,
      'Search boxes and keyboards can use it to finish the word you have started.',
      'Arama kutuları ve klavyeler, başladığın kelimeyi tamamlamak için onu kullanabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('typo', 7.5,
      'A waiter understands “Magherita”. Here, the path just ends. And all these boxes take memory.',
      'Garson “Magherita” deyince anlar. Burada ise yol biter. Üstelik bütün bu kutular bellekte yer kaplar.'),
    cue('recap', 6,
      'Trie in one line: words that begin the same share the same path.',
      'Tek cümleyle trie: aynı başlayan kelimeler aynı yolu paylaşır.'),
  ]),
])
