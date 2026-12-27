import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `app.post('/login', (req, res) => {
  // The browser does not send this cookie with orders from other sites.
  res.cookie('session', newSession(), { httpOnly: true, secure: true, sameSite: 'lax' })
  res.redirect('/')
})

app.post('/orders', (req, res) => {
  // The secret word from our own form
  if (req.body.csrfToken !== req.session.csrfToken) return res.sendStatus(403)
  bake(req.body)
  res.sendStatus(201)
})`

export const script = buildScript([
  chapter('A real card, a wrong order', 'Kart gerçek, sipariş yanlış', [
    cue('open', 7.5,
      'Mia has a guest card. Her messenger shows it with every order that goes to our shop.',
      'Mia’nın bir müşteri kartı var. Kuryesi bizim dükkâna giden her siparişte bu kartı gösteriyor.'),
    cue('trap', 6,
      'In a strange street, she sees a button: win a balloon! Mia presses it.',
      'Yabancı bir sokakta bir düğme görüyor: balon kazan! Mia basıyor.'),
    cue('order', 10,
      'But behind the button, there is an order for our shop: 50 pizzas for a stranger. And the messenger shows the card, as always.',
      'Ama düğmenin arkasında bizim dükkâna bir sipariş var: bir yabancıya 50 pizza. Kurye de her zamanki gibi kartı gösteriyor.'),
    cue('believe', 5,
      'The card is real, so we bake. And Mia has to pay.',
      'Kart gerçek, biz de pişiriyoruz. Parasını Mia ödeyecek.'),
  ]),
  chapter('Where does it come from?', 'Nereden geliyor?', [
    cue('word', 7,
      'So we print a secret word on our own order forms. A stranger cannot know it.',
      'O zaman kendi sipariş formlarımıza gizli bir kelime basalım. Yabancı biri onu bilemez.'),
    cue('check', 6,
      'An order without the word? We do not take it, even with a real card.',
      'Kelimesi olmayan bir sipariş mi? Kart gerçek olsa bile almıyoruz.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This trick is called CSRF, cross-site request forgery. The secret word is a CSRF token.',
      'Bu numaranın adı CSRF, yani cross-site request forgery. Gizli kelime ise CSRF token.'),
    cue('samesite', 9.5,
      'The browser helps, too. The card is a cookie, and with SameSite it stays home when the order comes from another site.',
      'Tarayıcı da yardım eder. Kart bir cookie’dir. SameSite ile, sipariş başka siteden geliyorsa evde kalır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('links', 9.5,
      'Simple links may still take the card along. So a link must only show something, and never buy or delete.',
      'Basit linkler kartı yine de yanında götürebilir. Bu yüzden link yalnızca göstermeli, asla satın almamalı ya da silmemeli.'),
    cue('xss', 9.5,
      'CSRF uses your card without ever seeing it. XSS sits inside our page, and there it could read the secret word, too.',
      'CSRF kartını hiç görmeden kullanır. XSS ise sayfamızın içindedir, orada gizli kelimeyi de okuyabilir.'),
    cue('recap', 7.5,
      'CSRF in one line: a real card is not enough, the order must also come from our own page.',
      'Tek cümleyle CSRF: gerçek kart yetmez, sipariş de bizim sayfamızdan gelmeli.'),
  ]),
])
