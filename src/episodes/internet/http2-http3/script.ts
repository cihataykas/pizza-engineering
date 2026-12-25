import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `server {
  listen 443 ssl;   # HTTP/1.1 and HTTP/2, over TCP
  listen 443 quic;  # HTTP/3, over UDP
  http2 on;
  http3 on;

  # Tell the browser: next time you can use HTTP/3.
  add_header Alt-Svc 'h3=":443"; ma=86400';
}`

export const script = buildScript([
  chapter('One behind the other', 'Arka arkaya', [
    cue('open', 7,
      'One table orders three things: a giant pizza, a salad and a juice. There is one road.',
      'Bir masa üç şey istiyor: dev bir pizza, bir salata ve bir meyve suyu. Tek bir yol var.'),
    cue('slow', 7,
      'The giant pizza goes first. The small things wait behind it, although they are ready.',
      'Önce dev pizza gidiyor. Küçükler hazır ama arkasında bekliyor.'),
    cue('more', 5.5,
      'We could build more roads. But every new road takes time, too.',
      'Daha çok yol yapabiliriz. Ama her yeni yol da zaman ister.'),
  ]),
  chapter('Mix the boxes', 'Kutuları karıştır', [
    cue('mix', 8,
      'Better: we cut everything into small boxes, and mix them on one road. The juice is there at once.',
      'Daha iyisi: hepsini küçük kutulara bölüp tek yolda karıştırıyoruz. Meyve suyu hemen geliyor.'),
    cue('jam', 6.5,
      'But if one pizza box gets lost, all boxes behind it stop. Even the salad.',
      'Ama bir pizza kutusu kaybolursa arkasındaki bütün kutular durur. Salata bile.'),
    cue('lanes', 7,
      'So everything gets its own lane. Now only the pizza waits for its lost box.',
      'Bu yüzden her şeye kendi şeridini veriyoruz. Artık yalnızca pizza kayıp kutusunu bekliyor.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 8,
      'Mixing on one road is HTTP/2, over TCP. A lane for each is HTTP/3, over QUIC.',
      'Tek yolda karıştırmak HTTP/2, altında TCP var. Herkese bir şerit ise HTTP/3, altında QUIC var.'),
    cue('quic', 6.5,
      'QUIC is built on UDP. And it says hello and locks the door in one single step.',
      'QUIC, UDP üstüne kuruludur. Selamlaşmayı ve kilitlemeyi tek adımda yapar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('same', 6,
      'The slips stay the same: GET, 200, 404. Only the way they travel is new.',
      'Fişler aynı kalır: GET, 200, 404. Yalnızca yolculukları yenidir.'),
    cue('train', 5.5,
      'On a good line, you hardly notice. On a phone in a train, you do.',
      'İyi bir hatta pek fark etmezsin. Trende, telefonda ise fark edersin.'),
    cue('recap', 6.5,
      'In one line: many orders at once, and none waits for the lost box of another.',
      'Tek cümleyle: aynı anda çok sipariş, kimse başkasının kayıp kutusunu beklemez.'),
  ]),
])
