import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// Callback: give the next step away
bake('Napoli', (error, pizza) => serve(pizza))

// Promise: get something back at once
bake('Napoli').then(serve).catch(saySorry)

// async/await: the same Promise, read from top to bottom
async function dinner() {
  try {
    serve(await bake('Napoli'))
  } catch (error) {
    saySorry(error)
  }
}`

export const script = buildScript([
  chapter('A note on a note on a note', 'Not üstüne not', [
    cue('open', 6.5,
      'The waiter leaves a note in the kitchen: “When the pizza is ready, call me.”',
      'Garson mutfağa bir not bırakıyor: “Pizza hazır olunca beni çağır.”'),
    cue('nested', 7,
      'After the pizza comes coffee, then the bill. So we pin a note to a note to a note.',
      'Pizzadan sonra kahve, sonra hesap var. Nota bir not, ona da bir not iliştiriyoruz.'),
    cue('burnt', 5.5,
      'And if something burns? Then every note needs one more note.',
      'Peki bir şey yanarsa? O zaman her nota bir not daha gerekir.'),
  ]),
  chapter('A buzzer that lights up', 'Işığı yanan bir cihaz', [
    cue('buzzer', 6.5,
      'Let us change that. The kitchen gives us a buzzer at once: “I will call you.”',
      'Bunu değiştirelim. Mutfak bize hemen bir cihaz veriyor: “Haber veririm.”'),
    cue('lights', 6.5,
      'First it only waits. Later it shows a tick for ready, or a cross for burnt.',
      'Önce yalnızca bekliyor. Sonra hazırsa tik, yandıysa çarpı gösteriyor.'),
    cue('list', 6.5,
      'Now all the steps fit on one list. At “wait”, only this list pauses.',
      'Artık bütün adımlar tek listeye sığıyor. “Bekle” satırında yalnızca bu liste duruyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('callback', 7,
      'The note in the kitchen is a callback: a function you give away, to be called later.',
      'Mutfaktaki not bir callback’tir: sonra çağrılsın diye verdiğin bir fonksiyon.'),
    cue('promise', 6.5,
      'The buzzer is a Promise. First it is pending, then fulfilled or rejected.',
      'Cihaz bir Promise’tir. Önce pending olur, sonra fulfilled ya da rejected.'),
    cue('await', 6.5,
      'In an async function, await means: pause here until the buzzer lights up.',
      'async bir fonksiyonda await şu demektir: cihaz yanana kadar burada dur.'),
    cue('others', 5.5,
      'Only that function pauses. The thread goes on with other work.',
      'Yalnızca o fonksiyon durur. Thread başka işlere devam eder.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('once', 7.5,
      'Our buzzer is used again every evening. A Promise is settled once, and stays that way.',
      'Bizim cihaz her akşam yeniden kullanılır. Promise ise bir kez sonuçlanır ve öyle kalır.'),
    cue('recap', 6,
      'All three in one line: say what happens next, without standing still.',
      'Tek cümleyle üçü: olduğun yerde beklemeden, sonra ne olacağını söyle.'),
  ]),
])
