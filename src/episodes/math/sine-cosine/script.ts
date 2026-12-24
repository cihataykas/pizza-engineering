import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `const dots = 8
const radius = 40

for (let i = 0; i < dots; i++) {
  const angle = (i / dots) * 2 * Math.PI // a full turn is 2π
  const x = Math.cos(angle) * radius
  const y = Math.sin(angle) * radius
  drawDot(x, y) // your own function
}`

export const script = buildScript([
  chapter('Follow the olive', 'Zeytini takip et', [
    cue('open', 7,
      'The pizza in our window turns. A small lamp shall always shine on this one olive.',
      'Vitrindeki pizza dönüyor. Küçük bir lamba hep şu zeytini aydınlatsın istiyoruz.'),
    cue('rails', 7.5,
      'The lamp hangs on two rails. It can only go sideways, and up and down. Where to, right now?',
      'Lamba iki rayda asılı. Yalnızca yana ve yukarı aşağı gidebilir. Peki şimdi nereye gitsin?'),
  ]),
  chapter('To the side and up', 'Yana ve yukarı', [
    cue('two', 8,
      'We know how far the pizza has turned. We need two numbers: how far to the side, and how high.',
      'Pizzanın ne kadar döndüğünü biliyoruz. Bize iki sayı lazım: ne kadar yanda, ne kadar yüksekte.'),
    cue('wave', 7,
      'We write down the height for every moment of the turn. And look: a wave appears.',
      'Dönerken her andaki yüksekliği yazalım. Bak, bir dalga ortaya çıkıyor!'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7.5,
      'The height is called the sine, the way to the side is the cosine: sin and cos for short.',
      'Yüksekliğe sine, yana olan uzaklığa cosine denir. Türkçede sinüs ve kosinüs. Kısaca sin ve cos.'),
    cue('half', 8,
      'You give an angle and get a number. At 30 degrees, the sine is one half: half as high as the edge.',
      'Bir açı verirsin, bir sayı alırsın. 30 derecede sinüs yarımdır: tepenin yarısı kadar yüksek.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 7.5,
      'The dots of a loading circle: every dot has its angle, and sine and cosine give its place.',
      'Yükleniyor çemberindeki noktalar: her noktanın bir açısı var. Yerini sinüs ve kosinüs söyler.'),
    cue('use2', 8,
      'In a game, something flies off at 40 degrees. Cosine tells how fast sideways, sine how fast up.',
      'Oyunda bir şey 40 dereceyle fırlıyor. Yana hızını kosinüs, yukarı hızını sinüs söyler.'),
    cue('use3', 7.5,
      'A clean tone is a sine wave. A program computes it, often 48,000 numbers for each second.',
      'Temiz bir ses, sinüs dalgasıdır. Program onu hesaplar, çoğu zaman saniyede 48.000 sayıyla.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('radians', 7.5,
      'Careful: for most programs, a full turn is not 360, but two times pi, about 6.28.',
      'Dikkat: çoğu programda tam tur 360 değil, iki kere pi, yani yaklaşık 6,28’dir.'),
    cue('recap', 7.5,
      'Sine and cosine in one line: they turn an angle into how high and how far to the side.',
      'Tek cümleyle sine ve cosine: açıyı, ne kadar yüksekte ve ne kadar yanda olduğuna çevirir.'),
  ]),
])
