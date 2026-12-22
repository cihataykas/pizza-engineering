import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `import express from 'express'
const app = express()

app.use((req, res, next) => {
  req.arrivedAt = Date.now() // add something
  next()                     // pass it on
})

app.use((req, res, next) => {
  if (!req.headers.authorization) return res.status(401).send('Who are you?')
  next()
})

app.get('/pizza', (req, res) => res.send('Napoli'))`

export const script = buildScript([
  chapter('Straight to the cook', 'Doğrudan aşçıya', [
    cue('open', 7,
      'Every order goes straight to the cook. It has no time on it, and it is hard to read.',
      'Her sipariş doğrudan aşçıya gidiyor. Üstünde saat yok, okuması da zor.'),
    cue('check', 6.5,
      'So the cook has to ask: did you pay? When did you come? What does this say?',
      'Aşçı sormak zorunda: Ödedin mi? Ne zaman geldin? Burada ne yazıyor?'),
    cue('burn', 5,
      'And while the cook asks, the pizza burns.',
      'Aşçı bunları sorarken pizza yanıyor.'),
  ]),
  chapter('From hand to hand', 'Elden ele', [
    cue('chain', 8,
      'Let us put three helpers in between. One stamps the time, one checks who paid, one writes neatly.',
      'Araya üç yardımcı koyalım. Biri saati basıyor, biri ödemeye bakıyor, biri temize çekiyor.'),
    cue('stop', 6.5,
      'Not paid? Then the order goes back to the guest. The cook never sees it.',
      'Ödenmemiş mi? O zaman sipariş müşteriye döner. Aşçı onu hiç görmez.'),
    cue('order', 7.5,
      'Their order matters. If the payment is checked last, the neat writing was for nothing.',
      'Sıraları önemlidir. Ödemeye en son bakılırsa temize çekmek boşa gider.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'In web frameworks like Express, these helpers are called middleware: functions in a row.',
      'Express gibi web framework’lerinde bu yardımcılara middleware denir: art arda duran fonksiyonlar.'),
    cue('next', 7,
      'Each one can add something to the request, pass it on with next, or answer and stop.',
      'Her biri isteğe bir şey ekleyebilir, next ile ilerletebilir ya da cevap verip durdurabilir.'),
    cue('forget', 6.5,
      'If one does neither, no next and no answer, the guest waits for nothing.',
      'Biri ne next der ne de cevap verirse müşteri boşuna bekler.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('same', 7,
      'Our helpers are three people. In Node.js, the same single thread does all three jobs.',
      'Bizim yardımcılarımız üç kişi. Node.js’te ise üç işi de aynı tek thread yapar.'),
    cue('recap', 7,
      'Middleware in one line: a row of small steps between the request and the answer.',
      'Tek cümleyle middleware: istek ile cevap arasında art arda küçük adımlar.'),
  ]),
])
