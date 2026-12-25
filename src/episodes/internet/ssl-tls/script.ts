import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `$ openssl s_client -connect pizza.example:443 -brief

CONNECTION ESTABLISHED
Protocol version: TLSv1.3
Ciphersuite: TLS_AES_256_GCM_SHA384
Peer certificate: CN = pizza.example
Verification: OK`

export const script = buildScript([
  chapter('Everyone can read it', 'Herkes okuyabilir', [
    cue('open', 7,
      'Leo sends an order with a secret: a card number. On the way, everybody can read it.',
      'Leo siparişinde bir sır gönderiyor: kart numarası. Yolda herkes okuyabilir.'),
    cue('box', 7.5,
      'A locked box would help. But the shop needs the key, and the key would travel the same way.',
      'Kilitli bir kutu işe yarardı. Ama dükkâna anahtar lazım, o da aynı yoldan gider.'),
  ]),
  chapter('The trick with the open lock', 'Açık kilit numarası', [
    cue('padlock', 7.5,
      'So the shop sends an open padlock. Everyone can close it, but only the shop can open it.',
      'Dükkân açık bir asma kilit yolluyor. Herkes kapatabilir ama yalnızca dükkân açabilir.'),
    cue('inside', 7.5,
      'Leo puts a new key into the box and closes the lock. Now only the shop can take it out.',
      'Leo kutuya yeni bir anahtar koyup kilidi kapatıyor. Onu artık yalnızca dükkân çıkarabilir.'),
    cue('both', 8,
      'Now both have the same key, and nobody else saw it. From here on, everything is locked with it.',
      'Artık ikisinde de aynı anahtar var. Başka kimse görmedi. Bundan sonra her şey onunla kilitli.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'This is TLS. The open padlock is the public key, and the start is the TLS handshake.',
      'Bunun adı TLS. Açık kilit public key, bu başlangıç ise TLS handshake.'),
    cue('ssl', 7,
      'Its first name was SSL. SSL is old and not safe anymore, but many people still say it.',
      'İlk adı SSL’di. SSL eskidi ve artık güvenli değil ama birçok kişi hâlâ öyle diyor.'),
    cue('why', 7,
      'Why not use the padlock all the time? It is slow. The shared key is much faster.',
      'Neden hep asma kilidi kullanmıyoruz? Çünkü yavaş. Ortak anahtar çok daha hızlı.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('mix', 7,
      'Today, with TLS 1.3, no key travels at all. Both sides work it out, each on their own.',
      'Bugün TLS 1.3 ile hiçbir anahtar yola çıkmaz. İki taraf onu kendi başına hesaplar.'),
    cue('seen', 5.5,
      'And the lock hides what is inside, not the address on the box.',
      'Kilit kutunun içini gizler, üstündeki adresi değil.'),
    cue('recap', 6.5,
      'SSL and TLS in one line: agree on a secret in public, then lock everything.',
      'Tek cümleyle SSL ve TLS: herkesin önünde bir sırda anlaş, sonra her şeyi kilitle.'),
  ]),
])
