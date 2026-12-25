import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `$ openssl s_client -connect pizza.example:443 < /dev/null |
    openssl x509 -noout -subject -issuer -dates

subject = CN = pizza.example
issuer  = O = Let's Encrypt
notBefore = Mar  1 08:00:00 2026 GMT
notAfter  = May 30 08:00:00 2026 GMT`

export const script = buildScript([
  chapter('Two shops, one name', 'İki dükkân, bir ad', [
    cue('open', 7,
      'Two shops, both called Napoli. They look the same. But one only wants your money.',
      'İki dükkân, ikisinin adı da Napoli. Aynı görünüyorlar. Ama biri yalnızca paranı istiyor.'),
    cue('box', 6,
      'A locked box does not help here, if you hand it to the wrong shop.',
      'Kutuyu yanlış dükkâna verirsen kilitli olması işe yaramaz.'),
  ]),
  chapter('Show me your card', 'Kimliğini göster', [
    cue('card', 7.5,
      'So the real shop has an ID card. The city hall checked the shop and put its seal on the card.',
      'Gerçek dükkânın bir kimliği var. Belediye dükkânı kontrol edip karta mührünü basmış.'),
    cue('check', 6.5,
      'You know this seal. The name is right, and the date is still good. Come in!',
      'Bu mührü tanıyorsun. Ad doğru, tarihi de geçmemiş. İçeri gir!'),
    cue('fake', 6,
      'The other shop can draw a card, too. But it cannot make the seal. Stop!',
      'Öteki dükkân da bir kart çizebilir. Ama mührü yapamaz. Dur!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This card is a certificate. HTTPS is HTTP through TLS, with the certificate checked first.',
      'Bu kartın adı certificate. HTTPS, TLS içinden giden HTTP’dir. Önce certificate’a bakılır.'),
    cue('ca', 7.5,
      'The city hall is a certificate authority. Your browser has a list of the ones it trusts.',
      'Belediye ise certificate authority. Tarayıcında güvendiklerinin bir listesi var.'),
    cue('days', 8,
      'Certificates run out after some weeks or months. Programs renew them, and they can be free.',
      'Certificate’ların süresi haftalar ya da aylar sonra dolar. Programlar yeniler, ücretsiz de olabilir.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('honest', 7.5,
      'But the card only proves the name. It does not prove that the people behind it are honest.',
      'Ama kart yalnızca adı kanıtlar. Arkasındakilerin dürüst olduğunu kanıtlamaz.'),
    cue('look', 7,
      'A thief can get a real one for a name that looks almost the same. So read the name.',
      'Hırsız, neredeyse aynı görünen bir ad için gerçeğini alabilir. O yüzden adı oku.'),
    cue('recap', 6,
      'HTTPS in one line: a locked box, and proof of who opens it.',
      'Tek cümleyle HTTPS: kilitli bir kutu ve onu kimin açtığının kanıtı.'),
  ]),
])
