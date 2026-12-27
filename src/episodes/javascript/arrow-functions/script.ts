import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `function Counter(owner) {
  this.owner = owner
}
const leos = new Counter('Leo') // works: \`this\` is the new counter

const Note = (owner) => {
  this.owner = owner
}
new Note('Ada') // TypeError: Note is not a constructor

const ada = {
  name: 'Ada',
  later() {
    // The arrow keeps the \`this\` of \`later\`, so it still knows Ada.
    setTimeout(() => console.log(this.name), 1000)
  },
}`

export const script = buildScript([
  chapter('Whose counter?', 'Kimin tezgâhı?', [
    cue('open', 6,
      'The note says: put the pizza on my counter. But whose counter is that?',
      'Notta şu yazıyor: pizzayı benim tezgâhıma koy. Peki kimin tezgâhı bu?'),
    cue('card', 7,
      'On this recipe card, “my” is whoever holds it. Leo has it? Then it is Leo’s counter.',
      'Bu tarif kartında “benim” demek, kartı tutan demek. Leo’daysa Leo’nun tezgâhı.'),
    cue('note', 7.5,
      'Ada also writes small sticky notes. On them, “my” is always Ada, whoever holds the note.',
      'Ada bir de küçük yapışkan notlar yazıyor. Onlarda “benim” hep Ada demek, not kimde olursa olsun.'),
  ]),
  chapter('Build something new', 'Yeni bir şey kur', [
    cue('build', 8.5,
      'Now we want a new counter. With the card, “my” is the new counter, and it gets its oven and its sign.',
      'Şimdi yeni bir tezgâh istiyoruz. Kartta “benim” artık yeni tezgâh. Fırını da tabelası da takılıyor.'),
    cue('fail', 7.5,
      'With the sticky note, it does not work. “My” is still Ada. Nobody means the new counter.',
      'Yapışkan notla olmuyor. “Benim” hâlâ Ada demek. Yeni tezgâhı kimse kastetmiyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 9.5,
      'The card is a function, and its “my” is called this. The sticky note is an arrow function: it has no this of its own.',
      'Kart bir fonksiyon, “benim” sözünün adı da this. Yapışkan not ise arrow function: kendi this’i yoktur.'),
    cue('new', 9.5,
      'The word new makes an empty object and gives it to the function as this. An arrow cannot take it, so you get an error.',
      'new sözcüğü boş bir nesne yapar ve fonksiyona this olarak verir. Arrow bunu alamaz, hata çıkar.'),
    cue('proto', 8,
      'An arrow has no prototype either: the shared drawer for everything that was built from one card.',
      'Arrow’un prototype’ı da yoktur: aynı karttan kurulan her şeyin ortak çekmecesi.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('good', 8.5,
      'That is not a mistake, it is the reason to use arrows. A small helper should often keep the this around it.',
      'Bu bir kusur değil, arrow kullanmanın sebebi. Küçük bir yardımcı çoğu zaman çevresindeki this’i korumalı.'),
    cue('class', 6,
      'And to build many things of one kind, we mostly write a class today.',
      'Aynı türden çok şey kurmak için ise bugün çoğunlukla class yazarız.'),
    cue('recap', 8.5,
      'In one line: an arrow function borrows this from the place where it was written, so new cannot use it.',
      'Tek cümleyle: arrow function this’i yazıldığı yerden ödünç alır, bu yüzden new onu kullanamaz.'),
  ]),
])
