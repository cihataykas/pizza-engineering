import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `app.post('/login', async (req, res) => {
  const user = await checkPassword(req.body)
  const id = crypto.randomUUID() // impossible to guess
  await sessions.set(id, { user: user.id })

  // Scripts cannot read it, and it only travels over HTTPS.
  res.cookie('session', id, { httpOnly: true, secure: true, sameSite: 'lax' })
  res.redirect('/')
})`

export const script = buildScript([
  chapter('Who are you again?', 'Sen kimdin?', [
    cue('open', 6,
      'Mia orders a pizza. But this shop forgets every guest at once.',
      'Mia bir pizza sipariş ediyor. Ama bu dükkân her müşteriyi hemen unutuyor.'),
    cue('again', 6,
      'One minute later, Mia wants to add a drink. The shop asks: who are you?',
      'Bir dakika sonra Mia bir içecek eklemek istiyor. Dükkân soruyor: sen kimsin?'),
  ]),
  chapter('A card with a number', 'Numaralı bir kart', [
    cue('card', 7,
      'So the shop gives Mia a card with a number. In the book, it writes what belongs to it.',
      'Dükkân Mia’ya numaralı bir kart veriyor. O numaranın neye ait olduğunu da deftere yazıyor.'),
    cue('back', 7,
      'Next time, Mia shows the card. One look into the book, and the shop knows everything.',
      'Mia bir dahaki sefere kartı gösteriyor. Deftere bir bakış, dükkân her şeyi biliyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 6,
      'The card is a cookie. The browser keeps it, and shows it on every visit.',
      'Bu kartın adı cookie. Tarayıcı onu saklar ve her ziyarette gösterir.'),
    cue('session', 6,
      'The page in the book is the session. That is how you stay logged in.',
      'Defterdeki sayfanın adı session. Böylece giriş yapmış olarak kalırsın.'),
    cue('out', 6,
      'When you log out, the page is torn out. Then the card is worth nothing.',
      'Çıkış yapınca o sayfa yırtılır. Kart artık bir işe yaramaz.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('steal', 7.5,
      'Whoever has your card is you. So it must be impossible to guess, and travel only over HTTPS.',
      'Kartın kimdeyse o sensin. Bu yüzden tahmin edilememeli ve yalnızca HTTPS ile gitmeli.'),
    cue('third', 8,
      'Some cards come from advertisers in many shops. They see where you go. Many browsers block them.',
      'Bazı kartları birçok dükkândaki reklamcılar verir. Nereye gittiğini görürler. Birçok tarayıcı engeller.'),
    cue('recap', 7.5,
      'In one line: with the cookie you keep the number, with the session the shop keeps the story.',
      'Tek cümleyle: cookie ile numara sende, session ile hikâye dükkânda kalır.'),
  ]),
])
