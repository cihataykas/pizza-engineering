import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const note = '<img src="x" onerror="stealCoats()">'

wall.innerHTML = note   // dangerous: the browser runs the code in it
wall.textContent = note // safe: the guests see the letters, nothing runs

// React does the safe thing, unless you ask for the other one:
<p>{note}</p>
<p dangerouslySetInnerHTML={{ __html: note }} />

// Guests may write bold text? Then clean it first.
wall.innerHTML = DOMPurify.sanitize(note)`

export const script = buildScript([
  chapter('A note on the wall', 'Duvarda bir not', [
    cue('open', 5,
      'Guests may pin notes on our wall. Great pizza, writes Ada.',
      'Müşteriler duvarımıza not asabiliyor. Ada pizza harika yazmış.'),
    cue('trick', 7.5,
      'But one guest writes something else: waiter, bring me the coat of everyone who reads this.',
      'Ama biri başka bir şey yazıyor: garson, bunu okuyan herkesin montunu bana getir.'),
    cue('obey', 8,
      'Our waiter does what is written on a slip. Leo reads the wall, and his coat is gone. Then Mia’s.',
      'Garsonumuz kâğıtta ne yazıyorsa yapar. Leo duvarı okuyor, montu gidiyor. Sonra Mia’nınki.'),
  ]),
  chapter('Only to read', 'Yalnızca okumak için', [
    cue('frame', 7,
      'So every note from a guest goes behind glass. That means: this is to read, not to do.',
      'O zaman müşteriden gelen her not cam arkasına girsin. Bunun anlamı: okunur ama yapılmaz.'),
    cue('safe', 7.5,
      'The same words still hang on the wall. But now they are only words, and the coats stay.',
      'Aynı sözler hâlâ duvarda. Ama artık yalnızca söz, montlar da yerinde.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 9.5,
      'This trick is called XSS, cross-site scripting. Somebody else’s code runs in your page, in the browser of your guests.',
      'Bu numaranın adı XSS, yani cross-site scripting. Başkasının kodu senin sayfanda, müşterinin tarayıcısında çalışır.'),
    cue('escape', 10.5,
      'The glass is called escaping: signs that look like code become plain letters. React does it for you, as long as you add no raw HTML.',
      'Camın adı escaping: koda benzeyen işaretler düz harfe dönüşür. Ham HTML eklemediğin sürece React bunu senin yerine yapar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('everywhere', 9,
      'It is not only about comments. A name, a link, the address of the page: everything from outside can carry code.',
      'Mesele yalnızca yorumlar değil. Bir ad, bir link, sayfanın adresi: dışarıdan gelen her şey kod taşıyabilir.'),
    cue('clean', 9,
      'May the guests use bold text and pictures? Then a sanitizer cleans the note and keeps only what is allowed.',
      'Müşteri kalın yazı ve resim de kullanabilsin mi? O zaman bir sanitizer notu temizler, yalnızca izin verileni bırakır.'),
    cue('cookie', 7,
      'And keep the most precious thing out of reach: no script can read an HttpOnly cookie.',
      'En değerli şeyi de uzakta tut: HttpOnly bir cookie’yi hiçbir script okuyamaz.'),
    cue('recap', 6.5,
      'XSS in one line: what guests write is there to be read, never to be done.',
      'Tek cümleyle XSS: müşterinin yazdığı okunur ama asla yapılmaz.'),
  ]),
])
