import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const values = [128, 64, 32, 16, 8, 4, 2, 1]

// From a number to eight lamps, and back again.
const lamps = (n) => values.map((value) => (n & value ? 1 : 0)).join('')
const read = (row) => parseInt(row, 2)

lamps(13) // '00001101'
read('01000001') // 65
String.fromCharCode(65) // 'A'

const [READ, WRITE, DELETE] = [4, 2, 1]
const rights = READ | WRITE // 6, as lamps 110
const mayDelete = (rights & DELETE) !== 0 // false`

export const script = buildScript([
  chapter('Which table is calling?', 'Hangi masa çağırıyor?', [
    cue('open', 6.5,
      'The kitchen is loud. When a table calls, the cook cannot hear which one it is.',
      'Mutfak çok gürültülü. Bir masa çağırınca aşçı hangisi olduğunu duyamıyor.'),
    cue('many', 6.5,
      'We could hang up a lamp for each table. But 31 tables would need 31 lamps.',
      'Her masa için bir lamba asabiliriz. Ama 31 masaya 31 lamba gerekir.'),
  ]),
  chapter('Five lamps are enough', 'Beş lamba yeter', [
    cue('worth', 7,
      'There is a better way. Five lamps, and each one is worth a number: 16, 8, 4, 2 and 1.',
      'Daha iyi bir yol var. Beş lamba asalım, her birinin bir değeri olsun: 16, 8, 4, 2 ve 1.'),
    cue('thirteen', 6.5,
      'Now 8, 4 and 1 are on. The cook adds up the lamps that are on: table 13!',
      'Şimdi 8, 4 ve 1 yanıyor. Aşçı yanan lambaları topluyor: 13. masa!'),
    cue('double', 8,
      'One lamp more, and we can say twice as much. Five lamps go up to 31, eight go up to 255.',
      'Bir lamba daha eklersek iki kat çok sayı söyleriz. Beş lamba 31’e, sekiz lamba 255’e kadar sayar.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'This is called binary. On is written as 1, off as 0. So 13 becomes 01101.',
      'Bunun adı binary. Yanan lamba 1, sönük lamba 0 diye yazılır. Yani 13, 01101 olur.'),
    cue('bits', 7,
      'Inside a computer are tiny switches, only on or off. One is a bit, eight are a byte.',
      'Bilgisayarın içinde minicik anahtarlar var: ya açık ya kapalı. Birine bit, sekizine byte denir.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'Each dot on a screen is three bytes: red, green and blue. That makes over 16 million colors.',
      'Ekrandaki her nokta üç byte’tır: kırmızı, yeşil, mavi. Bundan 16 milyondan fazla renk çıkar.'),
    cue('use2', 8.5,
      'Letters are numbers too. You type a capital A, and the computer keeps 65: 01000001.',
      'Harfler de birer sayıdır. Büyük A’ya basarsın, bilgisayar 65’i saklar: 01000001.'),
    cue('use3', 7,
      'And one number can keep a row of yes and no: may read, may write, may not delete.',
      'Tek bir sayı bir sıra evet ve hayır da tutabilir: okuyabilir, yazabilir, silemez.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('full', 7.5,
      'But the lamps run out. With eight of them, 255 plus 1 does not fit, and we are back at 0.',
      'Ama lambalar tükenir. Sekiz lambada 255’e 1 eklersen sığmaz ve yeniden 0’a dönersin.'),
    cue('recap', 7.5,
      'Binary in one line: only on and off, and still every whole number, if you have enough lamps.',
      'Tek cümleyle binary: yalnızca açık ve kapalı, ama yeterince lambayla bütün tam sayılar.'),
  ]),
])
