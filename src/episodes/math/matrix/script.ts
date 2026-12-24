import { buildScript, chapter, cue } from '../../../engine/timeline'

export const code = `// A quarter turn to the left
const turn = [
  [0, -1],
  [1, 0],
]

const apply = ([[a, b], [c, d]], [x, y]) =>
  [a * x + b * y, c * x + d * y]

apply(turn, [2, 1]) // [-1, 2]

const sign = [[2, 1], [3, 0], [2, -1]]
sign.map((corner) => apply(turn, corner))`

export const script = buildScript([
  chapter('Turn the sign', 'Tabelayı çevir', [
    cue('open', 7,
      'Our new sign points to the right. But the shop is up the street, straight ahead.',
      'Yeni tabelamız sağı gösteriyor. Ama dükkân sağda değil, ileride.'),
    cue('redo', 8,
      'We could measure all seven corners again and draw them new. And again for every other street.',
      'Yedi köşeyi yeniden ölçüp çizebiliriz. Sonra her sokak için bir daha.'),
  ]),
  chapter('One small table', 'Küçük bir tablo', [
    cue('rule', 7,
      'But every corner follows the same rule. This one was at (2, 1), and goes to (−1, 2).',
      'Ama her köşe aynı kurala uyar. Şu köşe (2, 1) noktasındaydı, (−1, 2) noktasına gidiyor.'),
    cue('table', 7,
      'The rule fits into a table with four numbers. We send all seven corners through it.',
      'Bu kural dört sayılık bir tabloya sığar. Yedi köşenin hepsini ondan geçirelim.'),
    cue('other', 7,
      'With other numbers, the same table makes the sign wider, or flips it like a mirror.',
      'Sayıları değiştirince aynı tablo tabelayı genişletir ya da ayna gibi ters çevirir.'),
  ]),
  chapter('Its real name', 'Gerçek adı', [
    cue('name', 7,
      'Such a table is called a matrix. Each row is multiplied with the corner and added up.',
      'Böyle bir tabloya matrix, yani matris denir. Her satır köşeyle çarpılır ve toplanır.'),
    cue('order', 8,
      'The order matters. First turn, then stretch gives another sign than first stretch, then turn.',
      'Sıra önemlidir. Önce çevirip sonra uzatmak başka, önce uzatıp sonra çevirmek başka tabela verir.'),
  ]),
  chapter('Where engineers use it', 'Mühendis bunu nerede kullanır?', [
    cue('use1', 6.5,
      'When you turn a photo on your phone, a matrix says where each pixel has to go.',
      'Telefonda bir fotoğrafı çevirince her pikselin nereye gideceğini bir matris söyler.'),
    cue('use2', 7.5,
      'A 3D game sends every point of its world through such tables, 60 times a second or more.',
      '3D oyun, dünyasındaki her noktayı böyle tablolardan geçirir. Hem de saniyede 60 kez ya da daha çok.'),
    cue('use3', 8,
      'An AI model is mostly large matrices that are multiplied. Graphics cards are very fast at that.',
      'AI modeli çoğunlukla birbiriyle çarpılan büyük matrislerdir. Ekran kartları bunda çok hızlıdır.'),
  ]),
  chapter('Where the pizza stops helping', 'Pizza örneği nerede yetmiyor?', [
    cue('shift', 8,
      'A 2 by 2 table cannot push the sign aside: zero stays zero. So programs add a row and a column.',
      '2’ye 2 tablo tabelayı kaydıramaz: sıfır hep sıfır kalır. Bunun için bir satır ve bir sütun eklenir.'),
    cue('recap', 7,
      'Matrix in one line: a small table of numbers that moves every point by the same rule.',
      'Tek cümleyle matrix: her noktayı aynı kuralla taşıyan küçük bir sayı tablosu.'),
  ]),
])
