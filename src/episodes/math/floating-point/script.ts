import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `0.1 + 0.2 // 0.30000000000000004
0.1 + 0.2 === 0.3 // false

// Ask "nearly equal?" instead of "equal?".
const near = (a, b) => Math.abs(a - b) < 1e-9
near(0.1 + 0.2, 0.3) // true

// Money: count whole cents.
const cents = 10 + 20 // exactly 30
const price = (cents / 100).toFixed(2) // '0.30'`

export const script = buildScript([
  chapter('A small 4 at the end', 'En sondaki küçük 4', [
    cue('open', 9,
      '0.1 kilo of cheese and 0.2 kilo of ham make 0.3. But the computer shows a tiny 4 at the end!',
      '0,1 kilo peynir ile 0,2 kilo jambon 0,3 eder. Ama bilgisayar en sonda minik bir 4 gösteriyor!'),
    cue('broken', 5.5,
      'Is it broken? No. An old scale in the cellar can show us why.',
      'Bozuk mu? Hayır. Nedenini bize mahzendeki eski terazi gösterebilir.'),
  ]),
  chapter('Halves of halves', 'Yarımın yarısı', [
    cue('weights', 8,
      'This scale has special weights: a half, a quarter, an eighth. Each is half of the one before.',
      'Bu terazinin ağırlıkları özel: yarım, çeyrek, sekizde bir. Her biri öncekinin yarısı.'),
    cue('tenth', 7.5,
      'We weigh a tenth of a kilo with them. We always add the largest weight that still fits.',
      'Bunlarla bir kilonun onda birini tartıyoruz. Her seferinde sığan en büyük ağırlığı ekliyoruz.'),
    cue('never', 7.5,
      'We come closer and closer, but never quite there. Like a third: 0.333, and the 3s never end.',
      'Hep yaklaşıyoruz ama tam varamıyoruz. Üçte bir gibi: 0,333 yazarsın, 3’ler hiç bitmez.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called floating point. The computer keeps the digits, and where the point belongs.',
      'Bunun adı floating point. Bilgisayar rakamları ve noktanın yerini ayrı ayrı saklar.'),
    cue('room', 8,
      'Its digits are halves of halves too, and there is room for 53. So 0.1 is only almost 0.1.',
      'Onun rakamları da yarımın yarısıdır ve 53 tanelik yer vardır. Yani 0,1 aslında 0,1’e çok yakın bir sayıdır.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 8,
      'A game moves the ball with such numbers, many times a second. They are fast, and close enough.',
      'Oyun, topu saniyede birçok kez böyle sayılarla ilerletir. Hızlıdırlar ve yeterince yakındırlar.'),
    cue('use2', 7,
      'Money must be exact. So a shop often counts whole cents: 10 plus 20 is exactly 30.',
      'Para tam olmalı. Bu yüzden dükkânlar çoğu zaman kuruşu tam sayıyla sayar: 10 artı 20, tam 30.'),
    cue('use3', 7,
      'And a test does not ask if two such numbers are equal, but if they are nearly equal.',
      'Bir test de böyle iki sayı eşit mi diye değil, neredeyse eşit mi diye sorar.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('drift', 8,
      'The error is not chance: the same sum always gives the same one. But over thousands it can grow.',
      'Hata şans değildir: aynı toplam hep aynı hatayı verir. Ama binlerce toplamda büyüyebilir.'),
    cue('recap', 5.5,
      'Floating point in one line: fast numbers that are almost exact.',
      'Tek cümleyle floating point: çok hızlı ama yalnızca yaklaşık olan sayılar.'),
  ]),
])
