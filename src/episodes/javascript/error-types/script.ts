import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `JSON.parse('{ "pizza": ')  // SyntaxError: the text ends too early
zoe.bring('Napoli')        // ReferenceError: zoe is not defined
juice.slice()              // TypeError: juice.slice is not a function
new Array(-3)              // RangeError: Invalid array length

class OvenTooHotError extends Error {
  name = 'OvenTooHotError'
}

try {
  await bake('Napoli') // without await, catch would see nothing
} catch (error) {
  if (error instanceof OvenTooHotError) coolDown()
  else throw error // not ours: somebody else must know about it
}`

export const script = buildScript([
  chapter('Something went wrong', 'Bir şeyler ters gitti', [
    cue('open', 6.5,
      'An order comes back from the kitchen. The slip says only: something went wrong.',
      'Mutfaktan bir sipariş geri geliyor. Fişte yalnızca şu yazıyor: bir şeyler ters gitti.'),
    cue('better', 8,
      'That helps nobody. A good kitchen says what kind of mistake it was. Here are the four best known.',
      'Bu kimseye yaramaz. İyi bir mutfak hatanın türünü söyler. İşte en bilinen dördü.'),
  ]),
  chapter('Four kinds of mistakes', 'Dört çeşit hata', [
    cue('syntax', 9,
      'This slip stops in the middle of a sentence. The kitchen cannot read it and does not even start: SyntaxError.',
      'Bu fiş cümlenin ortasında bitiyor. Mutfak okuyamıyor, işe hiç başlamıyor: SyntaxError.'),
    cue('reference', 5.5,
      'Bring this to Zoe. But nobody here is called Zoe: ReferenceError.',
      'Bunu Zoe’ye götür. Ama burada Zoe diye biri yok: ReferenceError.'),
    cue('type', 7,
      'Cut the juice into slices. We do have juice, but it cannot be sliced: TypeError.',
      'Meyve suyunu dilimle. Meyve suyu var ama dilimlenmez: TypeError.'),
    cue('range', 7,
      'Minus 3 pizzas, please. That is a number, but not one that can work: RangeError.',
      'Eksi 3 pizza, lütfen. Bu bir sayı ama böyle bir sayı olmaz: RangeError.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'Each of them is an Error object. It has a name, a message, and the place where it happened.',
      'Bunların her biri bir Error nesnesidir. Adı, mesajı ve olduğu yer yazar.'),
    cue('throw', 9,
      'An error is thrown, like a ball. If a catch stands behind it, the shop goes on. If not, the work stops there.',
      'Hata, top gibi fırlatılır: throw. Arkasında bir catch varsa dükkân devam eder. Yoksa iş orada durur.'),
    cue('own', 5.5,
      'You can also make your own kinds, for example OvenTooHotError.',
      'Kendi hata türlerini de yapabilirsin. Mesela OvenTooHotError.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('salt', 10,
      'The worst mistake gives no error at all: salt instead of sugar. Everything runs, but the cake is bad. Only a test finds that.',
      'En kötü yanlış hiç hata vermez: şeker yerine tuz. Her şey çalışır ama kek kötüdür. Bunu ancak test bulur.'),
    cue('recap', 6.5,
      'Error types in one line: the name of the error tells you where to look first.',
      'Tek cümleyle error types: hatanın adı, önce nereye bakacağını söyler.'),
  ]),
])
